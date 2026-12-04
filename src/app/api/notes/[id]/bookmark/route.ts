import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import Bookmark from "@/models/Bookmark";
import Note from "@/models/Note";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    await connectDB();
    const noteExists = await Note.exists({ _id: id });
    if (!noteExists) {
      return jsonError("Note not found", 404);
    }

    const existing = await Bookmark.findOne({ user: user.id, note: id });
    if (existing) {
      await Bookmark.deleteOne({ _id: existing._id });
      return NextResponse.json({ bookmarked: false });
    }

    await Bookmark.create({ user: user.id, note: id });
    return NextResponse.json({ bookmarked: true });
  } catch (error) {
    return handleApiError(error);
  }
}
