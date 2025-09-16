import request from "supertest";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { startTestServer, stopTestServer } from "./utils/test-server.js";
import { Currency } from "../src/models/model.currency.js";
import { BankAccount } from "../src/models/model.bankAccount.js";
import { User } from "../src/models/model.user.js";

let baseURL: string;
let adminToken: string;
let a1: string;
let a2: string;

async function regLogin(email: string) {
  await request(baseURL)
    .post("/api/auth/register")
    .send({ email, name: "X", password: "Password@123" })
    .expect(201);
  const login = await request(baseURL)
    .post("/api/auth/login")
    .send({ email, password: "Password@123" })
    .expect(200);
  return { token: login.body.token, id: login.body.user.id };
}

describe("Bank account lock", () => {
  beforeAll(async () => {
    await startTestDB();
    const srv = await startTestServer();
    baseURL = srv.baseURL;
    await Currency.create({ code: "VIBE", name: "VibeCoin", precision: 2 });

    const admin = await regLogin("admin@ex.com");
    await User.findByIdAndUpdate(admin.id, { role: "admin" });
    adminToken = (
      await request(baseURL)
        .post("/api/auth/login")
        .send({ email: "admin@ex.com", password: "Password@123" })
    ).body.token;

    const u1 = await regLogin("u1@ex.com");
    const u2 = await regLogin("u2@ex.com");

    await request(baseURL)
      .post("/api/bank/accounts/ensure")
      .set("Authorization", `Bearer ${u1.token}`)
      .send({ currencyCode: "VIBE" })
      .expect(201);
    await request(baseURL)
      .post("/api/bank/accounts/ensure")
      .set("Authorization", `Bearer ${u2.token}`)
      .send({ currencyCode: "VIBE" })
      .expect(201);

    const A1 = await BankAccount.findOne({ owner: u1.id });
    const A2 = await BankAccount.findOne({ owner: u2.id });

    A1!.balance = 100;
    A2!.balance = 0;
    await A1!.save();
    await A2!.save();

    a1 = String(A1!._id);
    a2 = String(A2!._id);

    // Lock receiver account
    await request(baseURL)
      .post("/api/admin/account/lock")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ accountId: a2, locked: true })
      .expect(200);
  });

  afterAll(async () => {
    await stopTestServer();
    await stopTestDB();
  });

  it("transfer to locked account is blocked", async () => {
    const res = await request(baseURL)
      .post("/api/bank/transfer")
      .set(
        "Authorization",
        `Bearer ${
          (
            await request(baseURL)
              .post("/api/auth/login")
              .send({ email: "u1@ex.com", password: "Password@123" })
          ).body.token
        }`
      )
      .send({ fromAccountId: a1, toAccountId: a2, amount: 50 })
      .expect(423);

    expect(res.body.ok).toBe(false);
    expect(res.body.error.message).toMatch(/locked/i);
  });
});
