import { UAParser } from "ua-parser-js";
import type { Request } from "express";

export function getDeviceNameFromUserAgent(userAgent?: string): string {
  const parser = new UAParser(userAgent);
  const result = parser.getResult();

  const browser = result.browser.name ?? "Unknown browser";
  const os = result.os.name ?? "Unknown OS";
  const device = result.device.model;

  return device ? `${browser} on ${device}` : `${browser} on ${os}`;
}

export function getDeviceName(req: Request): string {
  return getDeviceNameFromUserAgent(req.headers["user-agent"]);
}

export function getClientIp(req: Request): string | null {
  return req.ip ?? req.socket.remoteAddress ?? null;
}
