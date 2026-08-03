import { prisma } from "@/config/prisma.js";
import { getPlaybackState } from "@/handler/services/playback/getPlaybackState.service.js";
import { listDevices } from "@/handler/services/playback/listDevices.service.js";
import {
  toDeviceDTOs,
  toStateDTO,
} from "@/handler/services/playback/mapPlaybackDTO.service.js";
import { registerDevice } from "@/handler/services/playback/registerDevice.service.js";
import { broadcastDeviceList } from "@/handler/sockets/playback/broadcastPlayback.socket.js";
import { handleDisconnect } from "@/handler/sockets/playback/handleDisconnect.socket.js";
import { handleHeartbeat } from "@/handler/sockets/playback/handleHeartbeat.socket.js";
import { handlePause } from "@/handler/sockets/playback/handlePause.socket.js";
import { handlePlay } from "@/handler/sockets/playback/handlePlay.socket.js";
import { handleTransfer } from "@/handler/sockets/playback/handleTransfer.socket.js";
import { userRoom } from "@/types/playback/playback.types.js";
import type { AppServer, AppSocket } from "@/types/playback/socket.types.js";

const TOKEN_RECHECK_INTERVAL_MS = 5 * 60 * 1000;

export async function handleConnection(
  io: AppServer,
  socket: AppSocket,
): Promise<void> {
  const { user, deviceId, deviceName, tokenVersion, tokenExpiresAt } =
    socket.data;

  await socket.join(userRoom(user.id));
  await registerDevice(user.id, {
    deviceId,
    deviceName,
    socketId: socket.id,
    connectedAt: Date.now(),
  });

  const [devices, state] = await Promise.all([
    listDevices(user.id),
    getPlaybackState(user.id),
  ]);
  socket.emit("playback:hydrate", {
    state: toStateDTO(state),
    devices: toDeviceDTOs(devices, state.activeDeviceId),
  });

  await broadcastDeviceList(io, user.id);

  socket.on("playback:play", (payload, ack) =>
    handlePlay(io, socket, payload, ack),
  );
  socket.on("playback:pause", (payload, ack) =>
    handlePause(io, socket, payload, ack),
  );
  socket.on("playback:transfer", (payload, ack) =>
    handleTransfer(io, socket, payload, ack),
  );
  socket.on("playback:heartbeat", (payload) =>
    handleHeartbeat(socket, payload),
  );

  const tokenRecheckInterval = setInterval(() => {
    if (Date.now() >= tokenExpiresAt) {
      socket.disconnect(true);
      return;
    }

    prisma.users
      .findUnique({ where: { id: user.id }, select: { token_version: true } })
      .then((dbUser) => {
        if (!dbUser || dbUser.token_version !== tokenVersion) {
          socket.disconnect(true);
        }
      })
      .catch((err) => console.error("Token re-check failed:", err));
  }, TOKEN_RECHECK_INTERVAL_MS);

  socket.on("disconnect", () => {
    clearInterval(tokenRecheckInterval);
    void handleDisconnect(io, socket);
  });
}
