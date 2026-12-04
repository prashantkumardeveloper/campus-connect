import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { serializeNote } from "@/lib/serializers";
import Bookmark from "@/models/Bookmark";
import Note from "@/models/Note";
import Report from "@/models/Report";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();
    const user = await getCurrentUser();

    const note = await Note.findById(id).populate(
      "uploader",
      "name department college avatar"
    );
    if (!note) {
      return jsonError("Note not found", 404);
    }

    if (
      !note.isApproved &&
      user?.role !== "admin" &&
      note.uploader._id.toString() !== user?.id
    ) {
      return jsonError("Note is currently unavailable", 404);
    }

    const isBookmarked = user
      ? Boolean(await Bookmark.exists({ user: user.id, note: note._id }))
      : false;

    const bookmarkedSet = isBookmarked ? new Set([note._id.toString()]) : undefined;

    return NextResponse.json({
      note: serializeNote(note, user?.id, bookmarkedSet),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    await connectDB();
    const note = await Note.findById(id);
    if (!note) {
      return jsonError("Note not found", 404);
    }

    const isOwner = note.uploader.toString() === user.id;
    if (!isOwner && user.role !== "admin") {
      return jsonError(
        "You do not have permission to delete this note.",
        403
      );
    }

    await deleteCloudinaryAsset(note.filePublicId, "raw").catch((err) => {
      console.warn("Cloudinary cleanup warning:", err);
    });

    await Promise.all([
      Note.deleteOne({ _id: note._id }),
      Bookmark.deleteMany({ note: note._id }),
      Report.deleteMany({ targetType: "note", targetId: note._id }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
