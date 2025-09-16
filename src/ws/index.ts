import { Server } from "socket.io";
import type { Server as HttpServer } from "http";
import { logger } from "../utils/logger.js";
import { Session } from "../models/model.session.js";
import { Location } from "../models/model.location.js";
import { clampCoords } from "./utils.js";
import { wsBus } from "./bus.js";
import { zonesContaining, diffZones } from "../live/geofence.js";

export function createSocketServer(httpServer: HttpServer) {
  const io = new Server(httpServer, {
    cors: { origin: true, credentials: true },
  });

  // Presence
  const presence = io.of("/presence");
  presence.on("connection", (socket) => {
    logger.info("[presence] connected", socket.id);
    socket.on("hello", async ({ userId }: { userId: string }) => {
      await Session.findOneAndUpdate(
        { user: userId },
        { socketId: socket.id, active: true, lastSeenAt: new Date() },
        { upsert: true }
      );
      socket.emit("ack", { ok: true });
      socket.broadcast.emit("user.online", { userId });
    });
    socket.on("disconnect", async () => {
      const sess = await Session.findOneAndUpdate(
        { socketId: socket.id },
        { active: false, lastSeenAt: new Date() }
      );
      if (sess) presence.emit("user.offline", { userId: String(sess.user) });
      logger.info("[presence] disconnected", socket.id);
    });
  });

  // Live
  const live = io.of("/live");
  const userZoneCache = new Map<string, Set<string>>(); // userId -> zones set

  live.on("connection", (socket) => {
    logger.info("[live] connected", socket.id);

    socket.on(
      "loc.update",
      async (p: { userId: string; lat: number; lng: number }) => {
        const coords = clampCoords(p.lat, p.lng);
        await Location.findOneAndUpdate(
          { user: p.userId },
          { coords },
          { upsert: true }
        );

        // Broadcast position
        socket.broadcast.emit("loc.user", { userId: p.userId, coords });

        // Geofence transitions
        const prev = userZoneCache.get(p.userId) ?? new Set<string>();
        const nowSet = new Set(zonesContaining(coords));
        const { entered, exited } = diffZones(prev, nowSet);
        if (entered.length || exited.length) {
          userZoneCache.set(p.userId, nowSet);
          for (const key of entered)
            live.emit("geo.enter", { userId: p.userId, zone: key });
          for (const key of exited)
            live.emit("geo.exit", { userId: p.userId, zone: key });
        }
      }
    );

    socket.on("ping", () => socket.emit("pong", { t: Date.now() }));
    socket.on("disconnect", () =>
      logger.info("[live] disconnected", socket.id)
    );
  });

  // Forward domain events → sockets
  wsBus.on("avatar.equip", (payload) => live.emit("avatar.equip", payload));
  wsBus.on("shop.purchase", (payload) => live.emit("shop.purchase", payload));
  wsBus.on("bank.transfer", (payload) => live.emit("bank.transfer", payload));

  return io;
}
