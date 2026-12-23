import { NextRequest } from "next/server";
import { handleApiError } from "@/server/lib/errors";
import { parseJsonBody } from "@/server/lib/request";
import { successResponse } from "@/server/lib/response";
import { requireAuth } from "@/server/middlewares/auth";
import { taskService } from "@/server/services/task.service";
import {
  createTaskSchema,
  listTasksQuerySchema,
  updateTaskSchema,
} from "@/server/validators/task.validator";

export const taskController = {
  async list(request: NextRequest) {
    try {
      const auth = await requireAuth(request);
      const rawQuery = Object.fromEntries(
        request.nextUrl.searchParams.entries()
      );
      const validatedQuery = listTasksQuerySchema.parse(rawQuery);

      const { items, meta } = await taskService.listTasks(
        auth.userId,
        validatedQuery
      );

      return successResponse(
        items,
        "Daftar tugas berhasil diambil",
        200,
        meta
      );
    } catch (error) {
      return handleApiError(error);
    }
  },

  async detail(request: NextRequest, taskId: string) {
    try {
      const auth = await requireAuth(request);
      const task = await taskService.getTaskDetail(auth.userId, taskId);
      return successResponse(task, "Detail tugas berhasil diambil", 200);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async create(request: NextRequest) {
    try {
      const auth = await requireAuth(request);
      const body = await parseJsonBody(request);
      const validated = createTaskSchema.parse(body);

      const task = await taskService.createTask(auth.userId, validated);
      return successResponse(task, "Tugas berhasil dibuat", 201);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async update(request: NextRequest, taskId: string) {
    try {
      const auth = await requireAuth(request);
      const body = await parseJsonBody(request);
      const validated = updateTaskSchema.parse(body);

      const task = await taskService.updateTask(auth.userId, taskId, validated);
      return successResponse(task, "Tugas berhasil diperbarui", 200);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async remove(request: NextRequest, taskId: string) {
    try {
      const auth = await requireAuth(request);
      await taskService.deleteTask(auth.userId, taskId);
      return successResponse(null, "Tugas berhasil dihapus", 200);
    } catch (error) {
      return handleApiError(error);
    }
  },
};
