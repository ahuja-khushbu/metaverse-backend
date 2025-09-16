import { env } from "./config/env.js";
import { connectDB } from "./config/db.js";
import { createHttpServer } from "./bootstrap.js";
import { logger } from "./utils/logger.js";

async function main() {
  await connectDB();
  const { httpServer } = await createHttpServer();
  httpServer.listen(env.port, () => {
    logger.info(`HTTP: http://localhost:${env.port}`);
    logger.info(`GraphQL: http://localhost:${env.port}/graphql`);
    logger.info(`Socket.IO namespaces: /presence, /live`);
  });
}
main().catch((e) => {
  console.error("Fatal bootstrap error:", e);
  process.exit(1);
});
