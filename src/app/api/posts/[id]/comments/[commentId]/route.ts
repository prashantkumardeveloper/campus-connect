import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import Comment from "@/models/Comment";
import Post from "@/models/Post";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; commentId: string }> }
) {
  try {
    const user = await requireUser();
    const { id, commentId } = await context.params;

    await connectDB();
    const [post, comment] = await Promise.all([
      Post.findById(id),
      Comment.findById(commentId),
    ]);

    if (!post || !comment || comment.post.toString() !== post._id.toString()) {
      return jsonError("Comment not found", 404);
    }

    const canDelete =
      comment.author.toString() === user.id ||
      post.author.toString() === user.id ||
      user.role === "admin";

    if (!canDelete) {
      return jsonError("Forbidden", 403);
    }

    await Comment.deleteOne({ _id: comment._id });
    await Post.updateOne(
      { _id: post._id, commentsCount: { $gt: 0 } },
      { $inc: { commentsCount: -1 } }
    );

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
