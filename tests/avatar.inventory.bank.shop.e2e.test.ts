import request from "supertest";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { startTestServer, stopTestServer } from "./utils/test-server.js";
import { Currency } from "../src/models/model.currency.js";
import { BankAccount } from "../src/models/model.bankAccount.js";
import { io as Client, Socket } from "socket.io-client";

let baseURL: string;
let tokenUser: string;
let tokenVendor: string;
let userId: string;

// helper
async function registerAndLogin(email: string, name = "X") {
  await request(baseURL)
    .post("/api/auth/register")
    .send({ email, name, password: "Password@123" })
    .expect(201);
  const login = await request(baseURL)
    .post("/api/auth/login")
    .send({ email, password: "Password@123" })
    .expect(200);
  return { token: login.body.token, id: login.body.user.id };
}

describe("Avatars/Inventory/Bank/Shop E2E", () => {
  beforeAll(async () => {
    await startTestDB();
    const srv = await startTestServer();
    baseURL = srv.baseURL;
    await Currency.create({ code: "VIBE", name: "VibeCoin", precision: 2 });

    const u = await registerAndLogin("player@ex.com", "Player");
    tokenUser = u.token;
    userId = u.id;

    const v = await registerAndLogin("seller@ex.com", "Seller");
    tokenVendor = v.token;

    // Give both VIBE accounts
    await request(baseURL)
      .post("/api/bank/accounts/ensure")
      .set("Authorization", `Bearer ${tokenUser}`)
      .send({ currencyCode: "VIBE" });
    await request(baseURL)
      .post("/api/bank/accounts/ensure")
      .set("Authorization", `Bearer ${tokenVendor}`)
      .send({ currencyCode: "VIBE" });

    // Top-up user account directly (simulate faucet)
    const acct = await BankAccount.findOne({ owner: userId });
    if (acct) {
      acct.balance = 500;
      await acct.save();
    }
  });

  afterAll(async () => {
    await stopTestServer();
    await stopTestDB();
  });

  it("create avatar, add inventory item, equip → WS event fires", async () => {
    // Add an inventory item
    const add = await request(baseURL)
      .post("/api/inventory")
      .set("Authorization", `Bearer ${tokenUser}`)
      .send({ name: "Hat", category: "cosmetic", quantity: 1 })
      .expect(201);

    const itemId = add.body.item._id ?? add.body.item.id;

    // Create avatar
    const av = await request(baseURL)
      .post("/api/avatars")
      .set("Authorization", `Bearer ${tokenUser}`)
      .send({ heroName: "Ranger", traits: { hair: "blue" } })
      .expect(201);

    const avatarId = av.body.avatar._id ?? av.body.avatar.id;

    // Connect WS client
    const c: Socket = Client(`${baseURL}/live`, { transports: ["websocket"] });
    await new Promise((r) => c.on("connect", r));

    const wsPromise = new Promise((resolve) => c.once("avatar.equip", resolve));

    // Equip
    await request(baseURL)
      .post("/api/avatars/equip")
      .set("Authorization", `Bearer ${tokenUser}`)
      .send({ avatarId, itemId })
      .expect(200);

    const evt: any = await wsPromise;
    expect(evt.userId).toBe(userId);
    expect(evt.avatarId).toBe(String(avatarId));
    expect(evt.itemId).toBe(String(itemId));

    c.disconnect();
  });

  it("vendor creates vendor+shop, adds listing, user purchases and balances/stock update", async () => {
    // Create vendor profile
    await request(baseURL)
      .post("/api/vendors")
      .set("Authorization", `Bearer ${tokenVendor}`)
      .send({ displayName: "SellerZ" })
      .expect(201);

    // Create shop
    const shopRes = await request(baseURL)
      .post("/api/shops")
      .set("Authorization", `Bearer ${tokenVendor}`)
      .send({ name: "Z-Shop", location: { lat: 0, lng: 0 } })
      .expect(201);
    const shopId = shopRes.body.shop._id ?? shopRes.body.shop.id;

    // Add listing (price 50 VIBE, stock 10)
    await request(baseURL)
      .post("/api/shops/listing")
      .set("Authorization", `Bearer ${tokenVendor}`)
      .send({
        shopId,
        itemName: "Potion",
        itemCategory: "consumable",
        price: 50,
        currencyCode: "VIBE",
        stock: 10,
      })
      .expect(200);

    // Collect vendor account id
    const vendorAccounts = await request(baseURL)
      .get("/api/bank/accounts")
      .set("Authorization", `Bearer ${tokenVendor}`)
      .expect(200);

    // Buyer buy 2 → 100 total
    await request(baseURL)
      .post("/api/shops/purchase")
      .set("Authorization", `Bearer ${tokenUser}`)
      .send({ shopId, listingIndex: 0, quantity: 2 })
      .expect(201);

    // Check stock reduced
    const shops = await request(baseURL).get("/api/shops").expect(200);
    expect(shops.body.shops[0].items[0].stock).toBe(8);

    // Check balances updated
    const buyerAccounts = await request(baseURL)
      .get("/api/bank/accounts")
      .set("Authorization", `Bearer ${tokenUser}`)
      .expect(200);

    const buyerBal = buyerAccounts.body.accounts[0].balance;
    expect(buyerBal).toBe(400); // 500 - 100

    // WS purchase event fires
    const c: Socket = Client(`${baseURL}/live`, { transports: ["websocket"] });
    await new Promise((r) => c.on("connect", r));
    const wsPromise = new Promise((r) => c.once("shop.purchase", r));

    // Trigger another small purchase to catch event
    await request(baseURL)
      .post("/api/shops/purchase")
      .set("Authorization", `Bearer ${tokenUser}`)
      .send({ shopId, listingIndex: 0, quantity: 1 })
      .expect(201);

    const evt: any = await wsPromise;
    expect(evt.shopId).toBe(String(shopId));
    expect(evt.quantity).toBe(1);

    c.disconnect();
  });
});
