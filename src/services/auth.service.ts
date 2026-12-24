import { apiRequest } from "@/services/api-client";
import { User } from "@/types/api";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export const authApi = {
  register(payload: RegisterPayload) {
    return apiRequest<{ user: User }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  login(payload: LoginPayload) {
    return apiRequest<{ user: User }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  logout() {
    return apiRequest<null>("/api/auth/logout", {
      method: "POST",
    });
  },

  me() {
    return apiRequest<{ user: User }>("/api/auth/me", {
      method: "GET",
    });
  },
};
