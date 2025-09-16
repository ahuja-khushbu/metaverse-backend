import { createHttpServer } from "../../src/bootstrap.js";
import { Server } from "http";

let server: Server;

export async function startTestServer() {
  const { httpServer } = await createHttpServer();
  await new Promise<void>((resolve) => {
    server = httpServer.listen(0, () => resolve());
  });
  const addr = server.address();
  const port = typeof addr === "object" && addr ? addr.port : 0;
  return { baseURL: `http://127.0.0.1:${port}` };
}

export async function stopTestServer() {
  if (!server) return;
  await new Promise<void>((resolve, reject) =>
    server.close((err) => (err ? reject(err) : resolve()))
  );
}
