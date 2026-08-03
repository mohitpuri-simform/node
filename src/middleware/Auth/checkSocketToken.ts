import { env } from "@/config/env.js";
import { prisma } from "@/config/prisma.js";
import { getDeviceNameFromUserAgent } from "@/utils/deviceInfo.js";
import type { AppSocket, HandshakeAuth } from "@/types/playback/socket.types.js";
import type { ExtendedError } from "socket.io";
import jwt from "jsonwebtoken";

type AccessTokenPayload = {
  id: number;
  email: string;
  tokenVersion: number;
  exp: number;
};

export async function checkSocketToken(
  socket: AppSocket,
  next: (err?: ExtendedError) => void,
): Promise<void> {
  const { accessToken, deviceId, deviceName } =
    (socket.handshake.auth as Partial<HandshakeAuth>) ?? {};

  if (!accessToken || !deviceId) {
    next(new Error("Unauthorized"));
    return;
  }

  let payload: AccessTokenPayload;
  try {
    payload = jwt.verify(
      accessToken,
      env.ACCESS_TOKEN_SECRET,
    ) as AccessTokenPayload;
  } catch {
    next(new Error("Unauthorized"));
    return;
  }

  const user = await prisma.users.findUnique({
    where: { id: payload.id },
    select: { token_version: true },
  });

  if (!user || user.token_version !== payload.tokenVersion) {
    next(new Error("Unauthorized"));
    return;
  }

  socket.data.user = { id: payload.id, email: payload.email };
  socket.data.deviceId = deviceId;
  socket.data.deviceName =
    deviceName ??
    getDeviceNameFromUserAgent(socket.handshake.headers["user-agent"]);
  socket.data.tokenVersion = payload.tokenVersion;
  socket.data.tokenExpiresAt = payload.exp * 1000;

  next();
}
