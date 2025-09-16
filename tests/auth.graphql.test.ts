import request from "supertest";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { startTestServer, stopTestServer } from "./utils/test-server.js";
import { Currency } from "../src/models/model.currency.js";

let baseURL: string;

const REGISTER = `
mutation($input: RegisterInput!) {
  register(input: $input) { token user { id email name role } }
}
`;

const LOGIN = `
mutation($input: LoginInput!) {
  login(input: $input) { token user { id email name role } }
}
`;

const ME = `
query { meAuth { id email name role } }
`;

describe("Auth GraphQL", () => {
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

  it("register + meAuth works", async () => {
    const reg = await request(baseURL)
      .post("/graphql")
      .send({
        query: REGISTER,
        variables: {
          input: { email: "g@h.com", name: "Gamma", password: "Password@123" },
        },
      })
      .expect(200);

    const token = reg.body.data.register.token as string;
    expect(token).toBeDefined();

    const me = await request(baseURL)
      .post("/graphql")
      .set("Authorization", `Bearer ${token}`)
      .send({ query: ME })
      .expect(200);

    expect(me.body.data.meAuth.email).toBe("g@h.com");
  });

  it("login works", async () => {
    const res = await request(baseURL)
      .post("/graphql")
      .send({
        query: LOGIN,
        variables: { input: { email: "g@h.com", password: "Password@123" } },
      })
      .expect(200);

    expect(res.body.data.login.token).toBeDefined();
  });
});
