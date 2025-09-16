import request from "supertest";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { startTestServer, stopTestServer } from "./utils/test-server.js";
import { Currency } from "../src/models/model.currency.js";
import { BankAccount } from "../src/models/model.bankAccount.js";
import { AuditLog } from "../src/models/model.auditLog.js";

let baseURL: string;

describe("Auth REST", () => {
  beforeAll(async () => {
    await startTestDB();
    const { baseURL: url } = await startTestServer();
    baseURL = url;
    await Currency.create({ code: "VIBE", name: "VibeCoin", precision: 2 });
  });

  afterAll(async () => {
    await stopTestServer();
    await stopTestDB();
  });

  it("register -> creates user, bank account, returns token", async () => {
    const res = await request(baseURL)
      .post("/api/auth/register")
      .send({ email: "A@B.Com", name: "Alpha", password: "Password@123" })
      .expect(201);

    expect(res.body.ok).toBe(true);
    expect(res.body.token).toBeDefined();
    expect(res.body.user.email).toBe("a@b.com");
    const accounts = await BankAccount.find();
    expect(accounts.length).toBe(1);

    const logs = await AuditLog.find({ action: "user.register" });
    expect(logs.length).toBe(1);
  });

  it("duplicate register -> 409", async () => {
    const res = await request(baseURL)
      .post("/api/auth/register")
      .send({ email: "a@b.com", name: "Alpha2", password: "Password@123" })
      .expect(409);

    expect(res.body.ok).toBe(false);
  });

  it("login -> ok, returns token", async () => {
    const res = await request(baseURL)
      .post("/api/auth/login")
      .send({ email: "a@b.com", password: "Password@123" })
      .expect(200);

    expect(res.body.ok).toBe(true);
    expect(res.body.token).toBeDefined();

    const logs = await AuditLog.find({ action: "user.login" });
    expect(logs.length).toBe(1);
  });

  it("login invalid -> 401", async () => {
    const res = await request(baseURL)
      .post("/api/auth/login")
      .send({ email: "a@b.com", password: "Wrong" })
      .expect(401);

    expect(res.body.ok).toBe(false);
  });

  it("me -> requires token", async () => {
    const login = await request(baseURL)
      .post("/api/auth/login")
      .send({ email: "a@b.com", password: "Password@123" });

    const token = login.body.token as string;

    const res = await request(baseURL)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`)
      .expect(200);

    expect(res.body.ok).toBe(true);
    expect(res.body.user.email).toBe("a@b.com");

    await request(baseURL).get("/api/auth/me").expect(401);
  });

  it("validation -> 422 on bad payload", async () => {
    const res = await request(baseURL)
      .post("/api/auth/register")
      .send({ email: "notemail", name: "", password: "123" })
      .expect(422);

    expect(res.body.ok).toBe(false);
  });
});
