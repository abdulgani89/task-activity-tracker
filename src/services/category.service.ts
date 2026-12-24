import { apiRequest } from "@/services/api-client";
import { Category } from "@/types/api";

export const categoryApi = {
  list() {
    return apiRequest<Category[]>("/api/categories", {
      method: "GET",
    });
  },

  create(payload: { name: string }) {
    return apiRequest<Category>("/api/categories", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: { name: string }) {
    return apiRequest<Category>(`/api/categories/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  remove(id: string) {
    return apiRequest<null>(`/api/categories/${id}`, {
      method: "DELETE",
    });
  },
};
