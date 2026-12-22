import { NextRequest } from "next/server";
import { AppError } from "@/server/lib/errors";
import {
  ACCESS_COOKIE_NAME,
  AuthTokenPayload,
  verifyAccessToken,
} from "@/server/lib/jwt";

export async function requireAuth(request: NextRequest): Promise<AuthTokenPayload> {
  const cookieToken = request.cookies.get(ACCESS_COOKIE_NAME)?.value;
  const authHeader = request.headers.get("authorization");
  const bearerToken = authHeader?.startsWith("Bearer ")
    ? authHeader.slice(7).trim()
    : undefined;

  const token = cookieToken || bearerToken;

  if (!token) {
    throw new AppError("Akses ditolak. Silakan login terlebih dahulu.", 401);
  }

  const payload = await verifyAccessToken(token);
  if (!payload) {
    throw new AppError("Token tidak valid atau sudah kedaluwarsa.", 401);
  }

  return payload;
}
