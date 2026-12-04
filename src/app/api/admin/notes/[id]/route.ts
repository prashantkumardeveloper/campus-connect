import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { serializeNote } from "@/lib/serializers";
import Note from "@/models/Note";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();

    const update: Record<string, boolean> = {};
    if (typeof body.isApproved === "boolean") update.isApproved = body.isApproved;
    if (typeof body.isFlagged === "boolean") update.isFlagged = body.isFlagged;

    await connectDB();
    const updated = await Note.findByIdAndUpdate(id, update, {
      new: true,
    }).populate("uploader", "name department college avatar");

    if (!updated) {
      return jsonError("Note not found", 404);
    }

    return NextResponse.json({ note: serializeNote(updated, admin.id) });
  } catch (error) {
    return handleApiError(error);
  }
}
