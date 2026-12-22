import { NextRequest } from "next/server";
import { authController } from "@/server/controllers/auth.controller";

export async function GET(request: NextRequest) {
  return authController.me(request);
}
