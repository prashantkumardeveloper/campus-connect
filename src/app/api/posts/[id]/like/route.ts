import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import Post from "@/models/Post";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    await connectDB();
    const post = await Post.findById(id);
    if (!post || post.isHidden) {
      return jsonError("Post not found", 404);
    }

    const userObjId = new mongoose.Types.ObjectId(user.id);
    const alreadyLiked = post.likes.some((uid) => uid.toString() === user.id);

    if (alreadyLiked) {
      post.likes = post.likes.filter((uid) => uid.toString() !== user.id);
    } else {
      post.likes.push(userObjId);
    }
    post.likesCount = post.likes.length;
    await post.save();

    return NextResponse.json({
      liked: !alreadyLiked,
      likesCount: post.likesCount,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
