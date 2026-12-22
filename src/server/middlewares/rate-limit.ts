import { NextRequest } from "next/server";
import { AppError } from "@/server/lib/errors";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

// Disimpan di globalThis agar tidak reset saat hot-reload development
const globalForRateLimit = globalThis as unknown as {
  rateLimitStore: Map<string, RateLimitEntry> | undefined;
};

const store = globalForRateLimit.rateLimitStore ?? new Map<string, RateLimitEntry>();
if (process.env.NODE_ENV !== "production") {
  globalForRateLimit.rateLimitStore = store;
}

export function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return request.headers.get("x-real-ip") || "127.0.0.1";
}

export function checkRateLimit(
  request: NextRequest,
  keyPrefix: string,
  maxRequests = 5,
  windowMs = 60_000
): void {
  const ip = getClientIp(request);
  const key = `${keyPrefix}:${ip}`;
  const now = Date.now();

  const existing = store.get(key);

  if (!existing || now > existing.resetAt) {
    store.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }

  if (existing.count >= maxRequests) {
    const retryAfterSec = Math.ceil((existing.resetAt - now) / 1000);
    throw new AppError(
      `Terlalu banyak percobaan. Silakan coba lagi dalam ${retryAfterSec} detik.`,
      429
    );
  }

  existing.count += 1;
  store.set(key, existing);
}
