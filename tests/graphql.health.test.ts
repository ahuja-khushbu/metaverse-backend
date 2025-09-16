import request from "supertest";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { startTestServer, stopTestServer } from "./utils/test-server.js";

let baseURL: string;

describe("GraphQL health query", () => {
  beforeAll(async () => {
    await startTestDB();
    const srv = await startTestServer();
    baseURL = srv.baseURL;
  });

  afterAll(async () => {
    await stopTestServer();
    await stopTestDB();
  });

  it("returns health payload", async () => {
    const res = await request(baseURL)
      .post("/graphql")
      .send({ query: "{ health { ok version ready } }" })
      .expect(200);

    expect(res.body.data.health.ok).toBe(true);
    expect(res.body.data.health.ready).toBe(true);
    expect(typeof res.body.data.health.version).toBe("string");
  });
});
