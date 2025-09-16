import http from "http";
import { createExpressApp } from "./app.js";
import { createSocketServer } from "./ws/index.js";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { typeDefs } from "./graphql/schema.js";
import { resolvers } from "./graphql/resolvers.js";
import { buildContext } from "./graphql/context.js";

export async function createHttpServer() {
  const app = createExpressApp();
  const httpServer = http.createServer(app);

  // GraphQL attach
  const apollo = new ApolloServer({ typeDefs, resolvers });
  await apollo.start();
  app.use("/graphql", expressMiddleware(apollo, { context: buildContext }));

  // Sockets
  const io = createSocketServer(httpServer);
  return { app, httpServer, io, apollo };
}
