import { prisma } from "@/server/lib/prisma";

export const categoryRepository = {
  findAllByUserId(userId: string) {
    return prisma.category.findMany({
      where: { userId },
      orderBy: { name: "asc" },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    });
  },

  findById(id: string) {
    return prisma.category.findUnique({
      where: { id },
    });
  },

  findByUserIdAndName(userId: string, name: string) {
    return prisma.category.findFirst({
      where: {
        userId,
        name: {
          equals: name,
          mode: "insensitive",
        },
      },
    });
  },

  create(data: { name: string; userId: string }) {
    return prisma.category.create({
      data,
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    });
  },

  update(id: string, data: { name: string }) {
    return prisma.category.update({
      where: { id },
      data,
      include: {
        _count: {
          select: { tasks: true },
        },
      },
    });
  },

  delete(id: string) {
    return prisma.category.delete({
      where: { id },
    });
  },
};
