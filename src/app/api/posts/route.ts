import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { postCreateSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializePost } from "@/lib/serializers";
import Post from "@/models/Post";

export async function GET(request: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const subject = searchParams.get("subject")?.trim() || "";
    const authorId = searchParams.get("authorId")?.trim() || "";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(25, Math.max(1, Number(searchParams.get("limit") || 12)));

    const filter: Record<string, unknown> = { isHidden: false };
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { content: { $regex: q, $options: "i" } },
        { subject: { $regex: q, $options: "i" } },
        { tags: { $regex: q, $options: "i" } },
      ];
    }
    if (subject && subject !== "All") {
      filter.subject = subject;
    }
    if (authorId) {
      filter.author = authorId;
    }

    const [posts, total] = await Promise.all([
      Post.find(filter)
        .sort({ isPinned: -1, createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("author", "name department course semester avatar role"),
      Post.countDocuments(filter),
    ]);

    return NextResponse.json({
      posts: posts.map((p) => serializePost(p, user?.id)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const ip = getClientIp(request);
    const rate = checkRateLimit(`post:${user.id}:${ip}`, 15, 15 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        "You are posting too quickly. Please wait a few minutes.",
        429,
        "RATE_LIMITED"
      );
    }

    const body = await request.json();
    const parsed = postCreateSchema.parse(body);

    await connectDB();

    const post = await Post.create({
      author: user.id,
      title: parsed.title,
      content: parsed.content,
      subject: parsed.subject,
      tags: parsed.tags.map((t) => t.toLowerCase()).filter(Boolean),
    });

    await post.populate("author", "name department course semester avatar role");

    return NextResponse.json(
      { post: serializePost(post, user.id) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
