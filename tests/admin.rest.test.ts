import request from "supertest";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { startTestServer, stopTestServer } from "./utils/test-server.js";
import { Currency } from "../src/models/model.currency.js";
import { User } from "../src/models/model.user.js";

let baseURL: string;
let adminToken: string;
let userToken: string;
let userId: string;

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

describe("Admin REST", () => {
  beforeAll(async () => {
    await startTestDB();
    const srv = await startTestServer();
    baseURL = srv.baseURL;
    await Currency.create({ code: "VIBE", name: "VibeCoin", precision: 2 });

    const admin = await registerAndLogin("admin@ex.com", "Admin");
    // elevate to admin in DB then re-login to get admin role in JWT
    await User.findByIdAndUpdate(admin.id, { role: "admin" });
    const login2 = await request(baseURL)
      .post("/api/auth/login")
      .send({ email: "admin@ex.com", password: "Password@123" });
    adminToken = login2.body.token;

    const user = await registerAndLogin("user@ex.com", "User");
    userToken = user.token;
    userId = user.id;
  });

  afterAll(async () => {
    await stopTestServer();
    await stopTestDB();
  });

  it("non-admin cannot create currency", async () => {
    await request(baseURL)
      .post("/api/admin/currency")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ code: "GEM", name: "GemCoin", precision: 2 })
      .expect(403);
  });

  it("admin creates currency", async () => {
    const res = await request(baseURL)
      .post("/api/admin/currency")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ code: "GEM", name: "GemCoin", precision: 0 })
      .expect(201);

    expect(res.body.currency.code).toBe("GEM");
  });

  it("admin toggles feature flag and public flags list shows it", async () => {
    const res1 = await request(baseURL)
      .post("/api/admin/flags/game.doubleXp/toggle")
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);

    const flags = await request(baseURL).get("/api/flags").expect(200);
    const found = flags.body.flags.find((f: any) => f.key === "game.doubleXp");
    expect(found).toBeTruthy();
    expect(typeof found.enabled).toBe("boolean");
  });

  it("admin sets user role", async () => {
    const res = await request(baseURL)
      .post("/api/admin/role")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ userId, role: "vendor" })
      .expect(200);

    expect(res.body.user.role).toBe("vendor");
  });
});
