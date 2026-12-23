import { AppError } from "@/server/lib/errors";
import { categoryRepository } from "@/server/repositories/category.repository";
import { taskRepository } from "@/server/repositories/task.repository";
import {
  CreateTaskInput,
  ListTasksQuery,
  UpdateTaskInput,
} from "@/server/validators/task.validator";

async function verifyCategoryOwnershipIfProvided(
  userId: string,
  categoryId: string | null | undefined
) {
  if (!categoryId) return;

  const category = await categoryRepository.findById(categoryId);
  if (!category) {
    throw new AppError("Kategori tidak ditemukan", 404, {
      categoryId: "Kategori yang dipilih tidak ditemukan",
    });
  }
  if (category.userId !== userId) {
    throw new AppError(
      "Akses ditolak. Anda tidak memiliki izin menggunakan kategori ini",
      403,
      {
        categoryId: "Kategori ini bukan milik akun Anda",
      }
    );
  }
}

async function getOwnedTaskOrThrow(userId: string, taskId: string) {
  const task = await taskRepository.findByIdRaw(taskId);
  if (!task) {
    throw new AppError("Tugas tidak ditemukan", 404);
  }
  if (task.userId !== userId) {
    throw new AppError(
      "Akses ditolak. Anda tidak memiliki izin terhadap tugas ini",
      403
    );
  }
  return task;
}

export const taskService = {
  async listTasks(userId: string, query: ListTasksQuery) {
    const { items, totalItems } = await taskRepository.findManyPaginated({
      userId,
      search: query.search,
      status: query.status,
      priority: query.priority,
      categoryId: query.categoryId,
      sortBy: query.sortBy,
      order: query.order,
      page: query.page,
      limit: query.limit,
    });

    const totalPages = totalItems === 0 ? 0 : Math.ceil(totalItems / query.limit);

    return {
      items,
      meta: {
        page: query.page,
        limit: query.limit,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPrevPage: query.page > 1 && totalPages > 0,
      },
    };
  },

  async getTaskDetail(userId: string, taskId: string) {
    const task = await taskRepository.findByIdWithDetails(taskId);
    if (!task) {
      throw new AppError("Tugas tidak ditemukan", 404);
    }
    if (task.userId !== userId) {
      throw new AppError(
        "Akses ditolak. Anda tidak memiliki izin melihat tugas ini",
        403
      );
    }
    return task;
  },

  async createTask(userId: string, input: CreateTaskInput) {
    await verifyCategoryOwnershipIfProvided(userId, input.categoryId);

    return taskRepository.createWithInitialLog({
      title: input.title,
      description: input.description ?? null,
      status: input.status,
      priority: input.priority,
      dueDate: input.dueDate ?? null,
      userId,
      categoryId: input.categoryId ?? null,
    });
  },

  async updateTask(userId: string, taskId: string, input: UpdateTaskInput) {
    const existingTask = await getOwnedTaskOrThrow(userId, taskId);

    if (input.categoryId !== undefined) {
      await verifyCategoryOwnershipIfProvided(userId, input.categoryId);
    }

    const updateData: {
      title?: string;
      description?: string | null;
      status?: typeof input.status;
      priority?: typeof input.priority;
      dueDate?: Date | null;
      categoryId?: string | null;
    } = {};

    if (input.title !== undefined) updateData.title = input.title;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.status !== undefined) updateData.status = input.status;
    if (input.priority !== undefined) updateData.priority = input.priority;
    if (input.dueDate !== undefined) updateData.dueDate = input.dueDate;
    if (input.categoryId !== undefined) updateData.categoryId = input.categoryId;

    // Hanya catat ke task_logs jika status benar-benar berubah
    const statusChange =
      input.status !== undefined && input.status !== existingTask.status
        ? {
            fromStatus: existingTask.status,
            toStatus: input.status,
          }
        : undefined;

    return taskRepository.updateWithStatusLog({
      taskId,
      userId,
      data: updateData,
      statusChange,
    });
  },

  async deleteTask(userId: string, taskId: string) {
    await getOwnedTaskOrThrow(userId, taskId);
    await taskRepository.delete(taskId);
  },
};
