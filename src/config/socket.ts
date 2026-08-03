import type { Server as HttpServer } from "http";
import { Server } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import redis from "@/config/redis-client.js";
import { env } from "@/config/env.js";
import { checkSocketToken } from "@/middleware/Auth/checkSocketToken.js";
import { registerPlaybackSocketHandlers } from "@/handler/sockets/playback/playback.socket.js";
import type { AppServer } from "@/types/playback/socket.types.js";

export async function createSocketServer(
  httpServer: HttpServer,
): Promise<AppServer> {
  const io: AppServer = new Server(httpServer, {
    cors: { origin: env.SOCKET_CORS_ORIGIN },
  });

  const pubClient = redis.duplicate();
  const subClient = redis.duplicate();
  await Promise.all([pubClient.connect(), subClient.connect()]);
  io.adapter(createAdapter(pubClient, subClient));

  io.use(checkSocketToken);
  registerPlaybackSocketHandlers(io);

  return io;
}
