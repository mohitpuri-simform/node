export interface PlaybackStateRecord {
  isPlaying: boolean;
  positionMs: number;
  updatedAt: number;
  activeDeviceId: string | null;
}

export interface DeviceRecord {
  deviceId: string;
  deviceName: string;
  socketId: string;
  connectedAt: number;
}

export interface PlaybackStateDTO {
  isPlaying: boolean;
  positionMs: number;
  activeDeviceId: string | null;
}

export interface DeviceDTO {
  deviceId: string;
  deviceName: string;
  isActive: boolean;
  connectedAt: number;
}

export function userRoom(userId: number): string {
  return `playback:user:${userId}`;
}
