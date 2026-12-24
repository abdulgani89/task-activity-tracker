import { SignJWT, jwtVerify } from "jose";
import { NextResponse } from "next/server";

export interface AuthTokenPayload {
  userId: string;
  email: string;
  type: "access" | "refresh";
}

export const ACCESS_COOKIE_NAME = "access_token";
export const REFRESH_COOKIE_NAME = "refresh_token";

function getSecretKey(envVar: string): Uint8Array {
  const secret = process.env[envVar];
  if (!secret || secret.length < 16) {
    throw new Error(`Environment variable ${envVar} belum dikonfigurasi dengan benar`);
  }
  return new TextEncoder().encode(secret);
}

function shouldUseSecureCookie(): boolean {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "";
  const isLocalHttp =
    appUrl.startsWith("http://localhost") ||
    appUrl.startsWith("http://127.0.0.1");
  return process.env.NODE_ENV === "production" && !isLocalHttp;
}

export async function signAccessToken(payload: { userId: string; email: string }) {
  const secret = getSecretKey("JWT_ACCESS_SECRET");
  const expiresIn = process.env.JWT_ACCESS_EXPIRES_IN || "15m";

  return new SignJWT({ ...payload, type: "access" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

export async function signRefreshToken(payload: { userId: string; email: string }) {
  const secret = getSecretKey("JWT_REFRESH_SECRET");
  const expiresIn = process.env.JWT_REFRESH_EXPIRES_IN || "7d";

  return new SignJWT({ ...payload, type: "refresh" })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiresIn)
    .sign(secret);
}

export async function verifyAccessToken(token: string): Promise<AuthTokenPayload | null> {
  try {
    const secret = getSecretKey("JWT_ACCESS_SECRET");
    const { payload } = await jwtVerify(token, secret);
    if (payload.type !== "access" || typeof payload.userId !== "string") {
      return null;
    }
    return {
      userId: payload.userId,
      email: String(payload.email),
      type: "access",
    };
  } catch {
    return null;
  }
}

export async function verifyRefreshToken(token: string): Promise<AuthTokenPayload | null> {
  try {
    const secret = getSecretKey("JWT_REFRESH_SECRET");
    const { payload } = await jwtVerify(token, secret);
    if (payload.type !== "refresh" || typeof payload.userId !== "string") {
      return null;
    }
    return {
      userId: payload.userId,
      email: String(payload.email),
      type: "refresh",
    };
  } catch {
    return null;
  }
}

export function setAuthCookies(
  response: NextResponse,
  accessToken: string,
  refreshToken: string
) {
  const isSecure = shouldUseSecureCookie();

  response.cookies.set(ACCESS_COOKIE_NAME, accessToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15, // 15 menit
  });

  response.cookies.set(REFRESH_COOKIE_NAME, refreshToken, {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/api/auth", // Refresh token hanya dikirim ke endpoint /api/auth/*
    maxAge: 60 * 60 * 24 * 7, // 7 hari
  });
}

export function clearAuthCookies(response: NextResponse) {
  const isSecure = shouldUseSecureCookie();

  response.cookies.set(ACCESS_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });

  response.cookies.set(REFRESH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: isSecure,
    sameSite: "lax",
    path: "/api/auth",
    maxAge: 0,
  });
}
