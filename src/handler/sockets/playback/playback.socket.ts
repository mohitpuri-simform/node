import { handleConnection } from "@/handler/sockets/playback/handleConnection.socket.js";
import type { AppServer } from "@/types/playback/socket.types.js";

export function registerPlaybackSocketHandlers(io: AppServer): void {
  io.on("connection", (socket) => {
    void handleConnection(io, socket);
  });
}
