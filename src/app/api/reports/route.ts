import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { reportCreateSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import Comment from "@/models/Comment";
import Note from "@/models/Note";
import Post from "@/models/Post";
import Report from "@/models/Report";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const ip = getClientIp(request);
    const rate = checkRateLimit(`report:${user.id}:${ip}`, 15, 60 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        "Report rate limit reached. Please try again later.",
        429,
        "RATE_LIMITED"
      );
    }

    const body = await request.json();
    const parsed = reportCreateSchema.parse(body);

    await connectDB();

    let targetExists = false;
    if (parsed.targetType === "post") {
      targetExists = Boolean(await Post.exists({ _id: parsed.targetId }));
    } else if (parsed.targetType === "comment") {
      targetExists = Boolean(await Comment.exists({ _id: parsed.targetId }));
    } else if (parsed.targetType === "note") {
      targetExists = Boolean(await Note.exists({ _id: parsed.targetId }));
    }

    if (!targetExists) {
      return jsonError("Reported content could not be found.", 404);
    }

    const existing = await Report.findOne({
      reporter: user.id,
      targetType: parsed.targetType,
      targetId: parsed.targetId,
      status: "pending",
    });

    if (existing) {
      return jsonError(
        "You already have a pending report for this item.",
        409,
        "ALREADY_REPORTED"
      );
    }

    const report = await Report.create({
      reporter: user.id,
      targetType: parsed.targetType,
      targetId: parsed.targetId,
      reason: parsed.reason,
      details: parsed.details,
    });

    return NextResponse.json(
      { id: report._id.toString(), status: report.status },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
