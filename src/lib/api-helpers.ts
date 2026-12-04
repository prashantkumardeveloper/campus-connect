import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { AuthError } from "@/lib/auth";
import { DatabaseConfigError } from "@/lib/mongodb";
import { CloudinaryConfigError } from "@/lib/cloudinary";
import { AIConfigError } from "@/lib/ai";

export function jsonError(
  message: string,
  status = 400,
  code?: string,
  details?: unknown
) {
  return NextResponse.json(
    {
      error: message,
      ...(code ? { code } : {}),
      ...(details ? { details } : {}),
    },
    { status }
  );
}

export function handleApiError(error: unknown) {
  if (error instanceof AuthError) {
    return jsonError(error.message, error.status, "AUTH_ERROR");
  }
  if (error instanceof DatabaseConfigError) {
    return jsonError(error.message, 503, "DB_NOT_CONFIGURED");
  }
  if (error instanceof CloudinaryConfigError) {
    return jsonError(error.message, 503, "CLOUDINARY_NOT_CONFIGURED");
  }
  if (error instanceof AIConfigError) {
    return jsonError(error.message, 503, "AI_NOT_CONFIGURED");
  }
  if (error instanceof ZodError) {
    const firstIssue = error.issues[0];
    return jsonError(
      firstIssue?.message || "Validation failed",
      400,
      "VALIDATION_ERROR",
      error.issues.map((i) => ({ path: i.path.join("."), message: i.message }))
    );
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: number }).code === 11000
  ) {
    return jsonError(
      "A record with this unique value already exists.",
      409,
      "DUPLICATE_KEY"
    );
  }
  if (error instanceof Error && error.name === "CastError") {
    return jsonError("Invalid resource identifier.", 400, "INVALID_ID");
  }

  console.error("[CampusConnect API Error]", error);
  return jsonError(
    "An unexpected server error occurred. Please try again later.",
    500,
    "INTERNAL_ERROR"
  );
}
