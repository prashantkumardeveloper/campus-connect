import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { serializeEvent, serializeNote, serializePost } from "@/lib/serializers";
import { isOpenAIConfigured } from "@/lib/ai";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import Bookmark from "@/models/Bookmark";
import Chat from "@/models/Chat";
import Event from "@/models/Event";
import EventRegistration from "@/models/EventRegistration";
import Note from "@/models/Note";
import Post from "@/models/Post";

export async function GET() {
  try {
    const user = await requireUser();
    await connectDB();

    const [
      uploadedNotesCount,
      bookmarkedCount,
      registeredEventsCount,
      aiChatsCount,
      communityPostsCount,
      recentNotes,
      upcomingEvents,
      recentPosts,
      userBookmarks,
      userRegs,
    ] = await Promise.all([
      Note.countDocuments({ uploader: user.id }),
      Bookmark.countDocuments({ user: user.id }),
      EventRegistration.countDocuments({ user: user.id, status: "registered" }),
      Chat.countDocuments({ user: user.id }),
      Post.countDocuments({ author: user.id }),
      Note.find({ isApproved: true })
        .sort({ createdAt: -1 })
        .limit(4)
        .populate("uploader", "name department college avatar"),
      Event.find({ date: { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) } })
        .sort({ date: 1 })
        .limit(4),
      Post.find({ isHidden: false })
        .sort({ isPinned: -1, createdAt: -1 })
        .limit(4)
        .populate("author", "name department course semester avatar role"),
      Bookmark.find({ user: user.id }).select("note"),
      EventRegistration.find({ user: user.id, status: "registered" }).select(
        "event"
      ),
    ]);

    const bookmarkedSet = new Set(userBookmarks.map((b) => b.note.toString()));
    const registeredSet = new Set(userRegs.map((r) => r.event.toString()));

    return NextResponse.json({
      stats: {
        uploadedNotesCount,
        bookmarkedCount,
        registeredEventsCount,
        aiChatsCount,
        communityPostsCount,
      },
      recentNotes: recentNotes.map((n) =>
        serializeNote(n, user.id, bookmarkedSet)
      ),
      upcomingEvents: upcomingEvents.map((e) =>
        serializeEvent(e, registeredSet)
      ),
      recentPosts: recentPosts.map((p) => serializePost(p, user.id)),
      integrations: {
        openaiConfigured: isOpenAIConfigured(),
        cloudinaryConfigured: isCloudinaryConfigured(),
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
