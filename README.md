# Metaverse Backend

A TypeScript Node.js backend providing REST, GraphQL, and realtime Socket.IO APIs for a metaverse-style domain (users, avatars, inventory, banking, shops, vendors, feature flags, geofencing).

## Tech Stack

- Node.js + TypeScript (ESM, `nodenext`)
- Express 5 (REST)
- Apollo Server v5 + GraphQL 16
- MongoDB via Mongoose 8
- Socket.IO (realtime) with namespaces `/presence` and `/live`
- Auth: JWT, bcrypt hashing
- Validation: Joi
- Security: Helmet, CORS, rate limiting, ETag, cookies
- Testing: Jest + ts-jest, Supertest, mongodb-memory-server

## Project Structure

```
src/
  app.ts                # Express app wiring (middlewares, /api router)
  bootstrap.ts          # HTTP + Apollo + Socket.IO bootstrapper
  server.ts             # Entry; connects DB and starts HTTP server
  config/               # env + db connection
  controllers/          # REST controllers
  graphql/              # schema + resolvers + context
  live/                 # geofence utilities
  middleware/           # auth, cors, etag, rateLimit, requestId, role, validate
  models/               # Mongoose models
  routes/               # REST route modules mounted under /api
  seed/                 # seed scripts
  services/             # business logic
  utils/                # logger, jwt, crypto, permissions, errors, pagination
  validators/           # Joi validators
  ws/                   # Socket.IO server and helpers
```

## Prerequisites

- Node.js 18+
- MongoDB 6+ (local or remote)

## Environment Variables

Create a `.env` file in the project root:

```
# Server
PORT=4000
NODE_ENV=development

# Database
MONGO_URI=mongodb://localhost:27017/metaverse_backend

# Auth
JWT_SECRET=replace-with-a-strong-secret
JWT_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=*
```

Values map to `src/config/env.ts`.

## Install

```bash
npm install
```

## Run (development)

Use ts-node directly (ESM) to start from source:

```bash
node --loader ts-node/esm src/server.ts
```

Or with reloads using `ts-node-dev`:

```bash
node --loader ts-node/esm --watch src/server.ts
```

On start, you should see logs for HTTP, GraphQL, and Socket namespaces.

## Build

If you want JS artifacts, set `rootDir`/`outDir` in `tsconfig.json` and add build scripts. The repo currently runs TypeScript directly via ts-node.

## REST API

Base path: `/api`
Mounted routes (see `src/routes/index.ts`):

- `/` health
- `/auth`
- `/avatars`
- `/inventory`
- `/currency`
- `/bank`
- `/vendors`
- `/shops`
- `/flags`
- `/admin`

Middlewares in `src/app.ts`: Helmet, CORS, morgan, requestId, compression, JSON/urlencoded parsers, cookieParser, rate limiting, ETag, error handler.

## GraphQL

- Endpoint: `/graphql`
- Schema/resolvers: `src/graphql/schema.*`, `src/graphql/resolvers.*`
- Context: `src/graphql/context.ts`
- Bootstrapped in `src/bootstrap.ts`

Example query:

```graphql
query {
  health
}
```

## Realtime (Socket.IO)

- Namespaces: `/presence` and `/live`
- Server: `src/ws/index.ts`
- Domain events forwarded to `/live`: `avatar.equip`, `shop.purchase`, `bank.transfer`

Presence example (client):

```js
import { io } from "socket.io-client";
const sock = io("http://localhost:4000/presence", { withCredentials: true });
sock.on("connect", () => {
  sock.emit("hello", { userId: "<userId>" });
});
sock.on("user.online", console.log);
sock.on("user.offline", console.log);
```

Live example (client):

```js
import { io } from "socket.io-client";
const live = io("http://localhost:4000/live", { withCredentials: true });
live.emit("loc.update", { userId: "<userId>", lat: 0, lng: 0 });
live.on("geo.enter", console.log);
live.on("geo.exit", console.log);
```

## Seeding

Seed scripts in `src/seed/`:

- `seed.ts`: ensures base currency and a feature flag exist
- `scenario.seed.ts`: creates admin/seller/player users, bank accounts, vendor, and a shop

Run with ts-node:

```bash
node --loader ts-node/esm src/seed/seed.ts
node --loader ts-node/esm src/seed/scenario.seed.ts
```

## Testing

Jest is configured for ESM TypeScript via `ts-jest` (`jest.config.cjs`).

```bash
npx jest
```

Tests use `mongodb-memory-server` and `supertest`.

## Suggested npm scripts

You can add helpful scripts in `package.json`:

```json
{
  "scripts": {
    "dev": "node --loader ts-node/esm src/server.ts",
    "seed": "node --loader ts-node/esm src/seed/seed.ts",
    "seed:scenario": "node --loader ts-node/esm src/seed/scenario.seed.ts",
    "test": "jest"
  }
}
```

## Troubleshooting

- Ensure MongoDB is running and `MONGO_URI` is reachable
- Use a strong `JWT_SECRET`
- For CORS issues, set `CORS_ORIGIN` appropriately
- If ESM import errors occur, ensure Node 18+ and compatible `typescript`, `ts-node`, and `ts-jest` versions

## License

MIT
