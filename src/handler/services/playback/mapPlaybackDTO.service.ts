import { computeLivePosition } from "@/handler/services/playback/computeLivePosition.service.js";
import type {
  DeviceDTO,
  DeviceRecord,
  PlaybackStateDTO,
  PlaybackStateRecord,
} from "@/types/playback/playback.types.js";

export function toStateDTO(state: PlaybackStateRecord): PlaybackStateDTO {
  return {
    isPlaying: state.isPlaying,
    positionMs: computeLivePosition(state),
    activeDeviceId: state.activeDeviceId,
  };
}

export function toDeviceDTOs(
  devices: DeviceRecord[],
  activeDeviceId: string | null,
): DeviceDTO[] {
  return devices
    .map((device) => ({
      deviceId: device.deviceId,
      deviceName: device.deviceName,
      isActive: device.deviceId === activeDeviceId,
      connectedAt: device.connectedAt,
    }))
    .sort((a, b) => a.connectedAt - b.connectedAt);
}
