import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import Note from "@/models/Note";

export async function POST(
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

    const userObjectId = new mongoose.Types.ObjectId(user.id);
    const alreadyLiked = note.likes.some((uid) => uid.toString() === user.id);

    if (alreadyLiked) {
      note.likes = note.likes.filter((uid) => uid.toString() !== user.id);
    } else {
      note.likes.push(userObjectId);
    }
    note.likesCount = note.likes.length;
    await note.save();

    return NextResponse.json({
      liked: !alreadyLiked,
      likesCount: note.likesCount,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
