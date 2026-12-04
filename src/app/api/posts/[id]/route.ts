import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { postUpdateSchema } from "@/lib/validations";
import { serializeComment, serializePost } from "@/lib/serializers";
import Comment from "@/models/Comment";
import Post from "@/models/Post";
import Report from "@/models/Report";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();
    const user = await getCurrentUser();

    const post = await Post.findById(id).populate(
      "author",
      "name department course semester avatar role"
    );
    if (!post || (post.isHidden && user?.role !== "admin")) {
      return jsonError("Post not found", 404);
    }

    const comments = await Comment.find({ post: post._id, isHidden: false })
      .sort({ createdAt: 1 })
      .populate("author", "name department avatar role");

    return NextResponse.json({
      post: serializePost(post, user?.id),
      comments: comments.map(serializeComment),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const body = await request.json();

    await connectDB();
    const post = await Post.findById(id);
    if (!post) {
      return jsonError("Post not found", 404);
    }

    const isOwner = post.author.toString() === user.id;
    if (!isOwner && user.role !== "admin") {
      return jsonError("You can only edit your own posts.", 403);
    }

    const parsed = postUpdateSchema.parse(body);
    if (parsed.title !== undefined) post.title = parsed.title;
    if (parsed.content !== undefined) post.content = parsed.content;
    if (parsed.subject !== undefined) post.subject = parsed.subject;
    if (parsed.tags !== undefined) {
      post.tags = parsed.tags.map((t) => t.toLowerCase()).filter(Boolean);
    }
    if (user.role === "admin" && typeof body.isPinned === "boolean") {
      post.isPinned = body.isPinned;
    }

    await post.save();
    await post.populate("author", "name department course semester avatar role");

    return NextResponse.json({ post: serializePost(post, user.id) });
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
    const post = await Post.findById(id);
    if (!post) {
      return jsonError("Post not found", 404);
    }

    const isOwner = post.author.toString() === user.id;
    if (!isOwner && user.role !== "admin") {
      return jsonError("You can only delete your own posts.", 403);
    }

    await Promise.all([
      Post.deleteOne({ _id: post._id }),
      Comment.deleteMany({ post: post._id }),
      Report.deleteMany({ targetType: "post", targetId: post._id }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
