import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { eventCreateSchema } from "@/lib/validations";
import { serializeEvent } from "@/lib/serializers";
import Event from "@/models/Event";
import EventRegistration from "@/models/EventRegistration";

export async function GET(request: Request) {
  try {
    await connectDB();
    const user = await getCurrentUser();

    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.trim() || "";
    const category = searchParams.get("category")?.trim() || "";
    const upcomingOnly = searchParams.get("upcoming") === "true";
    const registeredOnly = searchParams.get("registered") === "true";
    const page = Math.max(1, Number(searchParams.get("page") || 1));
    const limit = Math.min(24, Math.max(1, Number(searchParams.get("limit") || 12)));

    const filter: Record<string, unknown> = {};
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { description: { $regex: q, $options: "i" } },
        { venue: { $regex: q, $options: "i" } },
        { organizerName: { $regex: q, $options: "i" } },
      ];
    }
    if (category && category !== "All") {
      filter.category = category;
    }
    if (upcomingOnly) {
      filter.date = { $gte: new Date(Date.now() - 24 * 60 * 60 * 1000) };
    }

    let registeredIds: string[] = [];
    if (user) {
      const regs = await EventRegistration.find({
        user: user.id,
        status: "registered",
      }).select("event");
      registeredIds = regs.map((r) => r.event.toString());
    }

    if (registeredOnly) {
      if (!user) {
        return jsonError("Sign in to view your registered events.", 401);
      }
      filter._id = { $in: registeredIds };
    }

    const registeredSet = new Set(registeredIds);

    const [events, total] = await Promise.all([
      Event.find(filter)
        .sort({ isFeatured: -1, date: 1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Event.countDocuments(filter),
    ]);

    return NextResponse.json({
      events: events.map((e) => serializeEvent(e, registeredSet)),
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
    const admin = await requireAdmin();
    const body = await request.json();
    const parsed = eventCreateSchema.parse(body);

    await connectDB();

    const event = await Event.create({
      ...parsed,
      date: new Date(parsed.date),
      endDate: parsed.endDate ? new Date(parsed.endDate) : undefined,
      createdBy: admin.id,
    });

    return NextResponse.json(
      { event: serializeEvent(event) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
