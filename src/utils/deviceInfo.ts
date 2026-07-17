import { UAParser } from "ua-parser-js";
import type { Request } from "express";

export function getDeviceName(req: Request): string {
  const parser = new UAParser(req.headers["user-agent"]);
  const result = parser.getResult();

  const browser = result.browser.name ?? "Unknown browser";
  const os = result.os.name ?? "Unknown OS";
  const device = result.device.model;

  return device ? `${browser} on ${device}` : `${browser} on ${os}`;
}

export function getClientIp(req: Request): string | null {
  return req.ip ?? req.socket.remoteAddress ?? null;
}
