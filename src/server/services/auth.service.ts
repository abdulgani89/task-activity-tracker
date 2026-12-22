import { AppError } from "@/server/lib/errors";
import { hashPassword, verifyPassword } from "@/server/lib/password";
import {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from "@/server/lib/jwt";
import { userRepository } from "@/server/repositories/user.repository";
import { LoginInput, RegisterInput } from "@/server/validators/auth.validator";

export const authService = {
  async register(input: RegisterInput) {
    const existingUser = await userRepository.findByEmail(input.email);
    if (existingUser) {
      throw new AppError("Email sudah terdaftar", 409, {
        email: "Email ini sudah digunakan oleh akun lain",
      });
    }

    const passwordHash = await hashPassword(input.password);
    const user = await userRepository.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });

    const tokenPayload = { userId: user.id, email: user.email };
    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(tokenPayload),
      signRefreshToken(tokenPayload),
    ]);

    return { user, accessToken, refreshToken };
  },

  async login(input: LoginInput) {
    const user = await userRepository.findByEmail(input.email);
    if (!user) {
      // Pesan generik untuk mencegah user enumeration attack
      throw new AppError("Email atau password salah", 401);
    }

    const isPasswordValid = await verifyPassword(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new AppError("Email atau password salah", 401);
    }

    const tokenPayload = { userId: user.id, email: user.email };
    const [accessToken, refreshToken] = await Promise.all([
      signAccessToken(tokenPayload),
      signRefreshToken(tokenPayload),
    ]);

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
      accessToken,
      refreshToken,
    };
  },

  async refresh(refreshToken: string | undefined) {
    if (!refreshToken) {
      throw new AppError("Refresh token tidak ditemukan", 401);
    }

    const payload = await verifyRefreshToken(refreshToken);
    if (!payload) {
      throw new AppError("Refresh token tidak valid atau sudah kedaluwarsa", 401);
    }

    const user = await userRepository.findByIdSafe(payload.userId);
    if (!user) {
      throw new AppError("Pengguna tidak ditemukan", 401);
    }

    const tokenPayload = { userId: user.id, email: user.email };
    const [newAccessToken, newRefreshToken] = await Promise.all([
      signAccessToken(tokenPayload),
      signRefreshToken(tokenPayload),
    ]);

    return { user, accessToken: newAccessToken, refreshToken: newRefreshToken };
  },

  async getCurrentUser(userId: string) {
    const user = await userRepository.findByIdSafe(userId);
    if (!user) {
      throw new AppError("Pengguna tidak ditemukan", 404);
    }
    return user;
  },
};
