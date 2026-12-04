import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import Note from "@/models/Note";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();

    const updated = await Note.findByIdAndUpdate(
      id,
      { $inc: { downloads: 1 } },
      { new: true }
    );

    if (!updated) {
      return jsonError("Note not found", 404);
    }

    return NextResponse.json({
      downloads: updated.downloads,
      fileUrl: updated.fileUrl,
      fileName: updated.fileName,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
