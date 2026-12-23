import { NextRequest } from "next/server";
import { AppError } from "@/server/lib/errors";

export async function parseJsonBody(request: NextRequest) {
  try {
    return await request.json();
  } catch {
    throw new AppError("Format body harus berupa JSON yang valid", 400);
  }
}
