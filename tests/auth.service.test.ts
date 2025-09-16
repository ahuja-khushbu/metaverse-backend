import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { registerUser, loginUser } from "../src/services/service.auth.js";
import { Currency } from "../src/models/model.currency.js";
import { User } from "../src/models/model.user.js";

describe("Auth Service Unit", () => {
  beforeAll(async () => {
    await startTestDB();
    await Currency.create({ code: "VIBE", name: "VibeCoin", precision: 2 });
  });
  afterAll(async () => {
    await stopTestDB();
  });

  it("registerUser creates user and returns token", async () => {
    const out = await registerUser({
      email: "x@y.com",
      name: "X",
      password: "Password@123",
    });
    expect(out.user.email).toBe("x@y.com");
    expect(out.token).toBeDefined();

    const dbUser = await User.findOne({ email: "x@y.com" });
    expect(dbUser).toBeTruthy();
    expect(dbUser!.passwordHash).not.toBe("Password@123");
  });

  it("loginUser returns token and user", async () => {
    const out = await loginUser({ email: "x@y.com", password: "Password@123" });
    expect(out.user.email).toBe("x@y.com");
    expect(out.token).toBeDefined();
  });
});
