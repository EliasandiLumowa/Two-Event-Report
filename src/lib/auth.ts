import crypto from "crypto";
import { NextRequest } from "next/server";

export function isPinRequired(): boolean {
  return Boolean(process.env.APP_ACCESS_PIN && process.env.APP_ACCESS_PIN.trim().length > 0);
}

export function verifyPinString(candidate: string | null | undefined): boolean {
  const expected = process.env.APP_ACCESS_PIN?.trim();
  if (!expected) return true;
  if (!candidate) return false;
  const a = Buffer.from(candidate.trim(), "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function verifyRequestPin(req: NextRequest): boolean {
  if (!isPinRequired()) return true;
  const headerPin = req.headers.get("x-app-pin");
  return verifyPinString(headerPin);
}
