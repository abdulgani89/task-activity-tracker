import { NextRequest } from "next/server";
import { AppError, handleApiError } from "@/server/lib/errors";
import {
  clearAuthCookies,
  REFRESH_COOKIE_NAME,
  setAuthCookies,
} from "@/server/lib/jwt";
import { successResponse } from "@/server/lib/response";
import { requireAuth } from "@/server/middlewares/auth";
import { checkRateLimit } from "@/server/middlewares/rate-limit";
import { authService } from "@/server/services/auth.service";
import { loginSchema, registerSchema } from "@/server/validators/auth.validator";

async function parseJsonBody(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    throw new AppError("Format body harus berupa JSON yang valid", 400);
  }
}

export const authController = {
  async register(request: NextRequest) {
    try {
      checkRateLimit(request, "auth:register", 5, 60_000);
      const body = await parseJsonBody(request);
      const validated = registerSchema.parse(body);

      const { user, accessToken, refreshToken } =
        await authService.register(validated);

      const response = successResponse({ user }, "Registrasi berhasil", 201);
      setAuthCookies(response, accessToken, refreshToken);
      return response;
    } catch (error) {
      return handleApiError(error);
    }
  },

  async login(request: NextRequest) {
    try {
      checkRateLimit(request, "auth:login", 5, 60_000);
      const body = await parseJsonBody(request);
      const validated = loginSchema.parse(body);

      const { user, accessToken, refreshToken } =
        await authService.login(validated);

      const response = successResponse({ user }, "Login berhasil", 200);
      setAuthCookies(response, accessToken, refreshToken);
      return response;
    } catch (error) {
      return handleApiError(error);
    }
  },

  async refresh(request: NextRequest) {
    try {
      checkRateLimit(request, "auth:refresh", 15, 60_000);
      const refreshToken = request.cookies.get(REFRESH_COOKIE_NAME)?.value;

      const { user, accessToken, refreshToken: newRefreshToken } =
        await authService.refresh(refreshToken);

      const response = successResponse({ user }, "Token berhasil diperbarui", 200);
      setAuthCookies(response, accessToken, newRefreshToken);
      return response;
    } catch (error) {
      return handleApiError(error);
    }
  },

  async logout() {
    const response = successResponse(null, "Logout berhasil", 200);
    clearAuthCookies(response);
    return response;
  },

  async me(request: NextRequest) {
    try {
      const auth = await requireAuth(request);
      const user = await authService.getCurrentUser(auth.userId);
      return successResponse({ user }, "Berhasil mengambil profil pengguna", 200);
    } catch (error) {
      return handleApiError(error);
    }
  },
};
