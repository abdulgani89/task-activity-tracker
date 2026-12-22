import { NextResponse } from "next/server";

export function successResponse<T>(
  data: T,
  message = "Berhasil",
  status = 200,
  meta?: Record<string, unknown>
) {
  return NextResponse.json(
    {
      success: true,
      message,
      data,
      ...(meta ? { meta } : {}),
    },
    { status }
  );
}
