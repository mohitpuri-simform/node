import crypto from "crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "@/config/env.js";

const REALM = 'Basic realm="Queue Dashboard"';

function safeEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  return (
    bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)
  );
}

export function checkBasicAuth(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  const [user, pass] = authHeader?.startsWith("Basic ")
    ? Buffer.from(authHeader.slice("Basic ".length), "base64")
        .toString("utf-8")
        .split(":")
    : [];

  if (
    !user ||
    !pass ||
    !safeEqual(user, env.BULLBOARD_USER) ||
    !safeEqual(pass, env.BULLBOARD_PASSWORD)
  ) {
    res.setHeader("WWW-Authenticate", REALM);
    res.status(401).send("Authentication required");
    return;
  }

  next();
}
