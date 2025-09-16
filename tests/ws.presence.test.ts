import { Server } from "http";
import { createHttpServer } from "../..//src/bootstrap.js";
import { startTestDB, stopTestDB } from "./utils/test-db.js";
import { io as Client, Socket } from "socket.io-client";

let httpServer: Server;
let baseURL: string;

describe("WS presence namespace", () => {
  beforeAll(async () => {
    await startTestDB();
    const srv = await createHttpServer();
    httpServer = srv.httpServer;
    await new Promise<void>((resolve) => httpServer.listen(0, resolve));
    const addr = httpServer.address();
    const port = typeof addr === "object" && addr ? addr.port : 0;
    baseURL = `http://127.0.0.1:${port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve, reject) =>
      httpServer.close((err) => (err ? reject(err) : resolve()))
    );
    await stopTestDB();
  });

  it("acknowledges hello and emits online/offline", async () => {
    const events: any[] = [];
    const c1: Socket = Client(`${baseURL}/presence`, {
      transports: ["websocket"],
    });
    const c2: Socket = Client(`${baseURL}/presence`, {
      transports: ["websocket"],
    });

    await new Promise((r) => c1.on("connect", r));
    await new Promise((r) => c2.on("connect", r));

    c2.on("user.online", (p) => events.push({ evt: "online", p }));
    c2.on("user.offline", (p) => events.push({ evt: "offline", p }));

    c1.emit("hello", { userId: "U1" });
    const ack = await new Promise<any>((resolve) => c1.once("ack", resolve));
    expect(ack.ok).toBe(true);

    // allow event propagation
    await new Promise((r) => setTimeout(r, 100));
    c1.disconnect();

    // allow offline propagate
    await new Promise((r) => setTimeout(r, 100));

    c2.disconnect();

    // Validate we saw at least online then offline for U1
    const seenOnline = events.some(
      (e) => e.evt === "online" && e.p.userId === "U1"
    );
    const seenOffline = events.some((e) => e.evt === "offline" && e.p.userId);
    expect(seenOnline).toBe(true);
    expect(seenOffline).toBe(true);
  });
});
