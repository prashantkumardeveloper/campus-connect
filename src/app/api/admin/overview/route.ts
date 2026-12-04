import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin, serializeUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import {
  serializeEvent,
  serializeNote,
  serializePost,
  serializeReport,
} from "@/lib/serializers";
import Event from "@/models/Event";
import EventRegistration from "@/models/EventRegistration";
import Note from "@/models/Note";
import Post from "@/models/Post";
import Report from "@/models/Report";
import User from "@/models/User";

export async function GET() {
  try {
    const admin = await requireAdmin();
    await connectDB();

    const [
      totalStudents,
      totalAdmins,
      totalNotes,
      totalEvents,
      totalEventRegistrations,
      totalPosts,
      pendingReports,
      users,
      notes,
      events,
      posts,
      reports,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "admin" }),
      Note.countDocuments(),
      Event.countDocuments(),
      EventRegistration.countDocuments({ status: "registered" }),
      Post.countDocuments(),
      Report.countDocuments({ status: "pending" }),
      User.find().sort({ createdAt: -1 }).limit(50),
      Note.find()
        .sort({ createdAt: -1 })
        .limit(50)
        .populate("uploader", "name department college avatar"),
      Event.find().sort({ date: 1 }).limit(50),
      Post.find()
        .sort({ createdAt: -1 })
        .limit(50)
        .populate("author", "name department course semester avatar role"),
      Report.find()
        .sort({ status: 1, createdAt: -1 })
        .limit(50)
        .populate("reporter", "name email"),
    ]);

    const postMap = new Map(posts.map((p) => [p._id.toString(), p.title]));
    const noteMap = new Map(notes.map((n) => [n._id.toString(), n.title]));

    return NextResponse.json({
      metrics: {
        totalStudents,
        totalAdmins,
        totalNotes,
        totalEvents,
        totalEventRegistrations,
        totalPosts,
        pendingReports,
      },
      users: users.map(serializeUser),
      notes: notes.map((n) => serializeNote(n, admin.id)),
      events: events.map((e) => serializeEvent(e)),
      posts: posts.map((p) => serializePost(p, admin.id)),
      reports: reports.map((r) => {
        const tid = r.targetId.toString();
        const preview =
          r.targetType === "post"
            ? postMap.get(tid)
            : r.targetType === "note"
            ? noteMap.get(tid)
            : "Comment";
        return serializeReport(r, preview);
      }),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
