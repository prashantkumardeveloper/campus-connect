import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { noteMetadataSchema, validatePdfUpload } from "@/lib/validations";
import { isCloudinaryConfigured, uploadPdfBuffer } from "@/lib/cloudinary";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializeNote } from "@/lib/serializers";
import Bookmark from "@/models/Bookmark";
import Note from "@/models/Note";

export async function GET(request: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const subject = searchParams.get("subject")?.trim() || "";
    const semester = searchParams.get("semester")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const department = searchParams.get("department")?.trim() || "";
    const bookmarkedOnly = searchParams.get("bookmarked") === "true";
    const mine = searchParams.get("mine") === "true";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(24, Math.max(1, Number(searchParams.get("limit") || 12)));

    const filter: Record<string, unknown> = { isApproved: true };

    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { subject: { $regex: q, $options: "i" } },
      ];
    }
    if (subject && subject !== "All") {
      filter.subject = { $regex: `^${subject}$`, $options: "i" };
    }
    if (semester && semester !== "All") {
      filter.semester = Number(semester);
    }
    if (category && category !== "All") {
      filter.category = category;
    }
    if (department && department !== "All") {
      filter.department = department;
    }
    if (mine && user) {
      filter.uploader = user.id;
      delete filter.isApproved;
    }

    let bookmarkedIds: string[] = [];
    if (user) {
      const bookmarks = await Bookmark.find({ user: user.id }).select("note");
      bookmarkedIds = bookmarks.map((b) => b.note.toString());
    }

    if (bookmarkedOnly) {
      if (!user) {
        return jsonError("Sign in to view bookmarked notes.", 401);
      }
      filter._id = { $in: bookmarkedIds };
    }

    const bookmarkedSet = new Set(bookmarkedIds);

    const [notes, total] = await Promise.all([
      Note.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .populate("uploader", "name department college avatar"),
      Note.countDocuments(filter),
    ]);

    return NextResponse.json({
      notes: notes.map((n) => serializeNote(n, user?.id, bookmarkedSet)),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
      cloudinaryConfigured: isCloudinaryConfigured(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const ip = getClientIp(request);
    const rate = checkRateLimit(`upload:${user.id}:${ip}`, 10, 60 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        "Upload rate limit reached. Please try again later.",
        429,
        "RATE_LIMITED"
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");

    const metadata = noteMetadataSchema.parse({
      title: formData.get("title"),
      description: formData.get("description"),
      subject: formData.get("subject"),
      semester: formData.get("semester"),
      department: formData.get("department"),
      category: formData.get("category"),
    });

    const validation = await validatePdfUpload(
      file instanceof File ? file : null
    );
    if (!validation.valid || !validation.buffer || !(file instanceof File)) {
      return jsonError(
        validation.error || "Invalid PDF upload.",
        400,
        "INVALID_FILE"
      );
    }

    const uploaded = await uploadPdfBuffer(validation.buffer, file.name);

    await connectDB();
    const note = await Note.create({
      ...metadata,
      fileUrl: uploaded.url,
      filePublicId: uploaded.publicId,
      fileName: file.name,
      fileSize: uploaded.bytes || file.size,
      mimeType: "application/pdf",
      uploader: user.id,
      isApproved: true,
    });

    await note.populate("uploader", "name department college avatar");

    return NextResponse.json(
      { note: serializeNote(note, user.id) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
