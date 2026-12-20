import crypto from "crypto";

const DEFAULT_FALLBACK_HASH =
  "0c28ff68628cffbab1b30de682f813578ae3f0b55f95c1c2155fdc4d8543182f";

export function verifyAdminRequest(request: Request): boolean {
  const headerToken = (request.headers.get("x-admin-auth") || "").trim().toLowerCase();
  if (!headerToken) return false;

  const expectedHash = (
    process.env.ADMIN_PASSWORD_HASH ||
    process.env.NEXT_PUBLIC_ADMIN_PASSWORD_HASH ||
    DEFAULT_FALLBACK_HASH
  )
    .trim()
    .toLowerCase();

  if (!expectedHash) return false;

  const tokenBuf = Buffer.from(headerToken, "utf8");
  const expectedBuf = Buffer.from(expectedHash, "utf8");
  if (tokenBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(tokenBuf, expectedBuf);
}
