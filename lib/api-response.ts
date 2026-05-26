import { NextResponse } from "next/server";
import { ZodError } from "zod";

export type ApiResponse<T> = {
  success: boolean;
  data: T | null;
  message: string;
  errors?: Record<string, string[]>;
};

export function ok<T>(data: T, message = "Success", status = 200) {
  return NextResponse.json<ApiResponse<T>>({ success: true, data, message }, { status });
}

export function fail(message: string, status = 400, errors?: Record<string, string[]>) {
  return NextResponse.json<ApiResponse<null>>({ success: false, data: null, message, errors }, { status });
}

export function validationError(error: ZodError) {
  const fieldErrors = Object.fromEntries(
    Object.entries(error.flatten().fieldErrors).filter((entry): entry is [string, string[]] => Boolean(entry[1]))
  );
  return fail("Validation failed", 422, fieldErrors);
}

export function safeMessage(error: unknown) {
  if (error instanceof ZodError) return error.message;
  if (error instanceof Error && process.env.NODE_ENV === "development") return error.message;
  return "Something went wrong. Please try again.";
}
