import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import Event from "@/models/Event";
import EventRegistration from "@/models/EventRegistration";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;

    await connectDB();
    const event = await Event.findById(id);
    if (!event) {
      return jsonError("Event not found", 404);
    }

    const existing = await EventRegistration.findOne({
      event: event._id,
      user: user.id,
    });

    if (existing && existing.status === "registered") {
      return jsonError(
        "You are already registered for this event.",
        409,
        "ALREADY_REGISTERED"
      );
    }

    if (event.registrationsCount >= event.maxParticipants) {
      return jsonError(
        "This event has reached its maximum participant capacity.",
        400,
        "EVENT_FULL"
      );
    }

    if (existing) {
      existing.status = "registered";
      existing.registeredAt = new Date();
      await existing.save();
    } else {
      await EventRegistration.create({
        event: event._id,
        user: user.id,
        status: "registered",
      });
    }

    const updatedEvent = await Event.findByIdAndUpdate(
      event._id,
      { $inc: { registrationsCount: 1 } },
      { new: true }
    );

    return NextResponse.json(
      {
        registered: true,
        registrationsCount:
          updatedEvent?.registrationsCount ?? event.registrationsCount + 1,
      },
      { status: 201 }
    );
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
    const existing = await EventRegistration.findOne({
      event: id,
      user: user.id,
      status: "registered",
    });

    if (!existing) {
      return jsonError("Active registration not found for this event.", 404);
    }

    existing.status = "cancelled";
    await existing.save();

    const updatedEvent = await Event.findOneAndUpdate(
      { _id: id, registrationsCount: { $gt: 0 } },
      { $inc: { registrationsCount: -1 } },
      { new: true }
    );

    return NextResponse.json({
      registered: false,
      registrationsCount: updatedEvent?.registrationsCount ?? 0,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
