import type { DeviceDTO, PlaybackStateDTO } from "@/types/playback/playback.types.js";
import type { Server, Socket } from "socket.io";

export interface HandshakeAuth {
  accessToken: string;
  deviceId: string;
  deviceName?: string;
}

export interface SocketData {
  user: { id: number; email?: string };
  deviceId: string;
  deviceName: string;
  tokenVersion: number;
  tokenExpiresAt: number;
}

export interface AckResponse {
  success: boolean;
  message: string;
  error?: unknown;
}

export interface ClientToServerEvents {
  "playback:play": (
    payload: { positionMs?: number },
    ack: (res: AckResponse) => void,
  ) => void;
  "playback:pause": (
    payload: { positionMs?: number },
    ack: (res: AckResponse) => void,
  ) => void;
  "playback:transfer": (
    payload: { targetDeviceId?: string },
    ack: (res: AckResponse) => void,
  ) => void;
  "playback:heartbeat": (payload: { positionMs: number }) => void;
}

export interface ServerToClientEvents {
  "playback:hydrate": (payload: {
    state: PlaybackStateDTO;
    devices: DeviceDTO[];
  }) => void;
  "playback:state-changed": (payload: PlaybackStateDTO) => void;
  "device:list-changed": (payload: DeviceDTO[]) => void;
}

export type InterServerEvents = Record<string, never>;

export type AppServer = Server<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;

export type AppSocket = Socket<
  ClientToServerEvents,
  ServerToClientEvents,
  InterServerEvents,
  SocketData
>;
