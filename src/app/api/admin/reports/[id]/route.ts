import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { reportUpdateSchema } from "@/lib/validations";
import { deleteCloudinaryAsset } from "@/lib/cloudinary";
import { serializeReport } from "@/lib/serializers";
import Bookmark from "@/models/Bookmark";
import Comment from "@/models/Comment";
import Note from "@/models/Note";
import Post from "@/models/Post";
import Report from "@/models/Report";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = reportUpdateSchema.parse(body);

    await connectDB();
    const report = await Report.findById(id).populate("reporter", "name email");
    if (!report) {
      return jsonError("Report not found", 404);
    }

    if (parsed.removeTarget) {
      if (report.targetType === "post") {
        await Promise.all([
          Post.deleteOne({ _id: report.targetId }),
          Comment.deleteMany({ post: report.targetId }),
        ]);
      } else if (report.targetType === "comment") {
        const comment = await Comment.findById(report.targetId);
        if (comment) {
          await Comment.deleteOne({ _id: comment._id });
          await Post.updateOne(
            { _id: comment.post, commentsCount: { $gt: 0 } },
            { $inc: { commentsCount: -1 } }
          );
        }
      } else if (report.targetType === "note") {
        const note = await Note.findById(report.targetId);
        if (note) {
          await deleteCloudinaryAsset(note.filePublicId, "raw").catch(() => {});
          await Promise.all([
            Note.deleteOne({ _id: note._id }),
            Bookmark.deleteMany({ note: note._id }),
          ]);
        }
      }
    }

    report.status = parsed.status;
    report.reviewedBy = admin.id as unknown as typeof report.reviewedBy;
    report.resolutionNote = parsed.resolutionNote;
    await report.save();

    return NextResponse.json({ report: serializeReport(report) });
  } catch (error) {
    return handleApiError(error);
  }
}
