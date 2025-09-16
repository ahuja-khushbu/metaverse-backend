import request from "supertest";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { startTestServer, stopTestServer } from "./utils/test-server.js";
import { Currency } from "../src/models/model.currency.js";

let baseURL: string;

describe("Flags public list", () => {
  beforeAll(async () => {
    await startTestDB();
    const srv = await startTestServer();
    baseURL = srv.baseURL;
    await Currency.create({ code: "VIBE", name: "VibeCoin", precision: 2 });
  });

  afterAll(async () => {
    await stopTestServer();
    await stopTestDB();
  });

  it("GET /api/flags returns array", async () => {
    const res = await request(baseURL).get("/api/flags").expect(200);
    expect(res.body.ok).toBe(true);
    expect(Array.isArray(res.body.flags)).toBe(true);
  });
});
