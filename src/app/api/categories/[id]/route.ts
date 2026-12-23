import { NextRequest } from "next/server";
import { categoryController } from "@/server/controllers/category.controller";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return categoryController.update(request, id);
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { id } = await context.params;
  return categoryController.remove(request, id);
}
