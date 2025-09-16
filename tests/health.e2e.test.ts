import request from "supertest";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { startTestServer, stopTestServer } from "./utils/test-server.js";

let baseURL: string;

describe("Health endpoint", () => {
  beforeAll(async () => {
    await startTestDB();
    const srv = await startTestServer();
    baseURL = srv.baseURL;
  });

  afterAll(async () => {
    await stopTestServer();
    await stopTestDB();
  });

  it("GET /api/health should report ok and db readiness", async () => {
    const res = await request(baseURL).get("/api/health").expect(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.readiness).toBeDefined();
    expect(res.body.readiness.db).toBe(true);
    expect(res.headers["x-request-id"]).toBeDefined();
  });
});
