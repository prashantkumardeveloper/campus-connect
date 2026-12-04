import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { commentCreateSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializeComment } from "@/lib/serializers";
import Comment from "@/models/Comment";
import Post from "@/models/Post";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const ip = getClientIp(request);
    const rate = checkRateLimit(`comment:${user.id}:${ip}`, 30, 10 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        "Comment rate limit reached. Please wait a moment.",
        429,
        "RATE_LIMITED"
      );
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = commentCreateSchema.parse(body);

    await connectDB();
    const post = await Post.findById(id);
    if (!post || post.isHidden) {
      return jsonError("Post not found", 404);
    }

    const comment = await Comment.create({
      post: post._id,
      author: user.id,
      content: parsed.content,
    });

    await Post.updateOne({ _id: post._id }, { $inc: { commentsCount: 1 } });
    await comment.populate("author", "name department avatar role");

    return NextResponse.json(
      { comment: serializeComment(comment) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
