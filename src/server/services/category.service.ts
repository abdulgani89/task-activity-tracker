import { AppError } from "@/server/lib/errors";
import { categoryRepository } from "@/server/repositories/category.repository";
import {
  CreateCategoryInput,
  UpdateCategoryInput,
} from "@/server/validators/category.validator";

async function getOwnedCategoryOrThrow(userId: string, categoryId: string) {
  const category = await categoryRepository.findById(categoryId);
  if (!category) {
    throw new AppError("Kategori tidak ditemukan", 404);
  }
  if (category.userId !== userId) {
    throw new AppError(
      "Akses ditolak. Anda tidak memiliki izin terhadap kategori ini",
      403
    );
  }
  return category;
}

export const categoryService = {
  async listCategories(userId: string) {
    return categoryRepository.findAllByUserId(userId);
  },

  async createCategory(userId: string, input: CreateCategoryInput) {
    const duplicate = await categoryRepository.findByUserIdAndName(
      userId,
      input.name
    );
    if (duplicate) {
      throw new AppError("Nama kategori sudah digunakan", 409, {
        name: "Anda sudah memiliki kategori dengan nama ini",
      });
    }

    return categoryRepository.create({
      name: input.name,
      userId,
    });
  },

  async updateCategory(
    userId: string,
    categoryId: string,
    input: UpdateCategoryInput
  ) {
    await getOwnedCategoryOrThrow(userId, categoryId);

    const duplicate = await categoryRepository.findByUserIdAndName(
      userId,
      input.name
    );
    if (duplicate && duplicate.id !== categoryId) {
      throw new AppError("Nama kategori sudah digunakan", 409, {
        name: "Anda sudah memiliki kategori lain dengan nama ini",
      });
    }

    return categoryRepository.update(categoryId, { name: input.name });
  },

  async deleteCategory(userId: string, categoryId: string) {
    await getOwnedCategoryOrThrow(userId, categoryId);
    // Relasi onDelete: SetNull di schema otomatis mengubah category_id pada tugas menjadi NULL
    await categoryRepository.delete(categoryId);
  },
};
