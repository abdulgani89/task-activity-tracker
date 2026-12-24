import { apiRequest } from "@/services/api-client";
import { Task, TaskPriority, TaskStatus } from "@/types/api";

export type TaskSortBy = "createdAt" | "dueDate" | "priority";
export type TaskSortOrder = "asc" | "desc";

export interface TaskListParams {
  search?: string;
  status?: TaskStatus | "";
  priority?: TaskPriority | "";
  categoryId?: string;
  sortBy?: TaskSortBy;
  order?: TaskSortOrder;
  page?: number;
  limit?: number;
}

export interface CreateTaskPayload {
  title: string;
  description?: string | null;
  status?: TaskStatus;
  priority?: TaskPriority;
  dueDate?: string | null;
  categoryId?: string | null;
}

export type UpdateTaskPayload = Partial<CreateTaskPayload>;

function buildQueryString(params: TaskListParams): string {
  const searchParams = new URLSearchParams();

  if (params.search && params.search.trim() !== "") {
    searchParams.set("search", params.search.trim());
  }
  if (params.status) {
    searchParams.set("status", params.status);
  }
  if (params.priority) {
    searchParams.set("priority", params.priority);
  }
  if (params.categoryId) {
    searchParams.set("categoryId", params.categoryId);
  }
  if (params.sortBy) {
    searchParams.set("sortBy", params.sortBy);
  }
  if (params.order) {
    searchParams.set("order", params.order);
  }
  if (params.page) {
    searchParams.set("page", String(params.page));
  }
  if (params.limit) {
    searchParams.set("limit", String(params.limit));
  }

  const query = searchParams.toString();
  return query ? `?${query}` : "";
}

export const taskApi = {
  list(params: TaskListParams = {}) {
    const query = buildQueryString(params);
    return apiRequest<Task[]>(`/api/tasks${query}`, {
      method: "GET",
    });
  },

  detail(id: string) {
    return apiRequest<Task>(`/api/tasks/${id}`, {
      method: "GET",
    });
  },

  create(payload: CreateTaskPayload) {
    return apiRequest<Task>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  },

  update(id: string, payload: UpdateTaskPayload) {
    return apiRequest<Task>(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    });
  },

  remove(id: string) {
    return apiRequest<null>(`/api/tasks/${id}`, {
      method: "DELETE",
    });
  },
};
