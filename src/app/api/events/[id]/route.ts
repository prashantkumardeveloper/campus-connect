import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { getCurrentUser, requireAdmin } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { eventUpdateSchema } from "@/lib/validations";
import { serializeEvent } from "@/lib/serializers";
import Event from "@/models/Event";
import EventRegistration from "@/models/EventRegistration";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    await connectDB();
    const user = await getCurrentUser();

    const event = await Event.findById(id);
    if (!event) {
      return jsonError("Event not found", 404);
    }

    const isRegistered = user
      ? Boolean(
          await EventRegistration.exists({
            event: event._id,
            user: user.id,
            status: "registered",
          })
        )
      : false;

    const registeredSet = isRegistered
      ? new Set([event._id.toString()])
      : undefined;

    return NextResponse.json({ event: serializeEvent(event, registeredSet) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = eventUpdateSchema.parse(body);

    await connectDB();

    const updatePayload: Record<string, unknown> = { ...parsed };
    if (parsed.date) updatePayload.date = new Date(parsed.date);
    if (parsed.endDate) updatePayload.endDate = new Date(parsed.endDate);

    const updated = await Event.findByIdAndUpdate(id, updatePayload, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return jsonError("Event not found", 404);
    }

    return NextResponse.json({ event: serializeEvent(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await context.params;

    await connectDB();
    const event = await Event.findById(id);
    if (!event) {
      return jsonError("Event not found", 404);
    }

    await Promise.all([
      Event.deleteOne({ _id: event._id }),
      EventRegistration.deleteMany({ event: event._id }),
    ]);

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
