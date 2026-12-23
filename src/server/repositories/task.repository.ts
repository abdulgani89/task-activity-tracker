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

export interface FindTasksPaginatedParams {
  userId: string;
  search?: string;
  status?: TaskStatus;
  priority?: TaskPriority;
  categoryId?: string;
  sortBy: "dueDate" | "priority" | "createdAt";
  order: "asc" | "desc";
  page: number;
  limit: number;
}

export const taskRepository = {
  async findManyPaginated(params: FindTasksPaginatedParams) {
    // 1. Selalu kunci where dengan userId dari JWT (isolasi data / Anti-IDOR)
    const where: Prisma.TaskWhereInput = {
      userId: params.userId,
    };

    if (params.status) {
      where.status = params.status;
    }

    if (params.priority) {
      where.priority = params.priority;
    }

    if (params.categoryId === "uncategorized") {
      where.categoryId = null;
    } else if (params.categoryId) {
      where.categoryId = params.categoryId;
    }

    if (params.search) {
      where.title = {
        contains: params.search,
        mode: "insensitive",
      };
    }

    // 2. Susun klausa orderBy yang aman terhadap NULL dan deterministik
    let orderBy: Prisma.TaskOrderByWithRelationInput[];

    if (params.sortBy === "dueDate") {
      orderBy = [
        { dueDate: { sort: params.order, nulls: "last" } },
        { createdAt: "desc" },
      ];
    } else if (params.sortBy === "priority") {
      orderBy = [
        { priority: params.order },
        { createdAt: "desc" },
      ];
    } else {
      orderBy = [{ createdAt: params.order }];
    }

    // 3. Hitung offset pagination dan jalankan findMany + count secara paralel
    const skip = (params.page - 1) * params.limit;

    const [items, totalItems] = await Promise.all([
      prisma.task.findMany({
        where,
        orderBy,
        skip,
        take: params.limit,
        include: taskSummaryInclude,
      }),
      prisma.task.count({ where }),
    ]);

    return { items, totalItems };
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
