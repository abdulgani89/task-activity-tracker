import { Prisma, TaskPriority, TaskStatus } from "@prisma/client";
import { prisma } from "@/server/lib/prisma";

const taskSummaryInclude = {
  category: {
    select: {
      id: true,
      name: true,
    },
  },
} satisfies Prisma.TaskInclude;

const taskDetailInclude = {
  category: {
    select: {
      id: true,
      name: true,
    },
  },
  logs: {
    orderBy: { createdAt: "desc" as const },
    select: {
      id: true,
      action: true,
      fromStatus: true,
      toStatus: true,
      createdAt: true,
    },
  },
} satisfies Prisma.TaskInclude;

export const taskRepository = {
  // Baseline list untuk Hari 3 (di Hari 4 akan ditingkatkan dengan filter, search, sort, pagination)
  findAllByUserId(userId: string) {
    return prisma.task.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      include: taskSummaryInclude,
    });
  },

  findByIdRaw(id: string) {
    return prisma.task.findUnique({
      where: { id },
    });
  },

  findByIdWithDetails(id: string) {
    return prisma.task.findUnique({
      where: { id },
      include: taskDetailInclude,
    });
  },

  createWithInitialLog(data: {
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    dueDate: Date | null;
    userId: string;
    categoryId: string | null;
  }) {
    return prisma.$transaction(async (tx) => {
      const createdTask = await tx.task.create({
        data,
      });

      await tx.taskLog.create({
        data: {
          taskId: createdTask.id,
          userId: data.userId,
          action: "CREATED",
          fromStatus: null,
          toStatus: createdTask.status,
        },
      });

      return tx.task.findUniqueOrThrow({
        where: { id: createdTask.id },
        include: taskDetailInclude,
      });
    });
  },

  updateWithStatusLog(params: {
    taskId: string;
    userId: string;
    data: {
      title?: string;
      description?: string | null;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: Date | null;
      categoryId?: string | null;
    };
    statusChange?: {
      fromStatus: TaskStatus;
      toStatus: TaskStatus;
    };
  }) {
    return prisma.$transaction(async (tx) => {
      await tx.task.update({
        where: { id: params.taskId },
        data: params.data,
      });

      if (params.statusChange) {
        await tx.taskLog.create({
          data: {
            taskId: params.taskId,
            userId: params.userId,
            action: "STATUS_CHANGED",
            fromStatus: params.statusChange.fromStatus,
            toStatus: params.statusChange.toStatus,
          },
        });
      }

      return tx.task.findUniqueOrThrow({
        where: { id: params.taskId },
        include: taskDetailInclude,
      });
    });
  },

  delete(id: string) {
    // Relasi onDelete: Cascade di schema otomatis menghapus semua task_logs milik tugas ini
    return prisma.task.delete({
      where: { id },
    });
  },
};
