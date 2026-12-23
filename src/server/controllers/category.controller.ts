import { NextRequest } from "next/server";
import { handleApiError } from "@/server/lib/errors";
import { parseJsonBody } from "@/server/lib/request";
import { successResponse } from "@/server/lib/response";
import { requireAuth } from "@/server/middlewares/auth";
import { categoryService } from "@/server/services/category.service";
import {
  createCategorySchema,
  updateCategorySchema,
} from "@/server/validators/category.validator";

export const categoryController = {
  async list(request: NextRequest) {
    try {
      const auth = await requireAuth(request);
      const categories = await categoryService.listCategories(auth.userId);
      return successResponse(categories, "Daftar kategori berhasil diambil", 200);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async create(request: NextRequest) {
    try {
      const auth = await requireAuth(request);
      const body = await parseJsonBody(request);
      const validated = createCategorySchema.parse(body);

      const category = await categoryService.createCategory(
        auth.userId,
        validated
      );
      return successResponse(category, "Kategori berhasil dibuat", 201);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async update(request: NextRequest, categoryId: string) {
    try {
      const auth = await requireAuth(request);
      const body = await parseJsonBody(request);
      const validated = updateCategorySchema.parse(body);

      const category = await categoryService.updateCategory(
        auth.userId,
        categoryId,
        validated
      );
      return successResponse(category, "Kategori berhasil diperbarui", 200);
    } catch (error) {
      return handleApiError(error);
    }
  },

  async remove(request: NextRequest, categoryId: string) {
    try {
      const auth = await requireAuth(request);
      await categoryService.deleteCategory(auth.userId, categoryId);
      return successResponse(null, "Kategori berhasil dihapus", 200);
    } catch (error) {
      return handleApiError(error);
    }
  },
};
