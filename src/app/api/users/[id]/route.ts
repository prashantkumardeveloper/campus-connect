import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { serializeNote, serializePost } from "@/lib/serializers";
import Note from "@/models/Note";
import Post from "@/models/Post";
import User from "@/models/User";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();

    const user = await User.findById(id).select(
      "name avatar bio college department course semester role createdAt"
    );
    if (!user) {
      return jsonError("Student profile not found", 404);
    }

    const [notes, posts] = await Promise.all([
      Note.find({ uploader: id, isApproved: true })
        .sort({ createdAt: -1 })
        .limit(6)
        .populate("uploader", "name department college avatar"),
      Post.find({ author: id, isHidden: false })
        .sort({ createdAt: -1 })
        .limit(6)
        .populate("author", "name department course semester avatar role"),
    ]);

    return NextResponse.json({
      profile: {
        id: user._id.toString(),
        name: user.name,
        avatar: user.avatar || "",
        bio: user.bio || "",
        college: user.college,
        department: user.department,
        course: user.course,
        semester: user.semester,
        role: user.role,
        createdAt: user.createdAt.toISOString(),
      },
      notes: notes.map((n) => serializeNote(n)),
      posts: posts.map((p) => serializePost(p)),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
