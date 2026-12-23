import { NextRequest } from "next/server";
import { categoryController } from "@/server/controllers/category.controller";

export async function GET(request: NextRequest) {
  return categoryController.list(request);
}

export async function POST(request: NextRequest) {
  return categoryController.create(request);
}
