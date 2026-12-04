import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { serializeChat, serializeChatMessage } from "@/lib/serializers";
import Chat from "@/models/Chat";
import ChatMessage from "@/models/ChatMessage";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    await connectDB();

    const chat = await Chat.findById(id);
    if (!chat) {
      return jsonError("Conversation not found", 404);
    }
    if (chat.user.toString() !== user.id) {
      return jsonError("Forbidden", 403);
    }

    const messages = await ChatMessage.find({ chat: chat._id }).sort({
      createdAt: 1,
    });

    return NextResponse.json({
      chat: serializeChat(chat),
      messages: messages.map(serializeChatMessage),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await requireUser();
    const { id } = await context.params;
    const { searchParams } = new URL(request.url);
    const clearOnly = searchParams.get("clearOnly") === "true";

    await connectDB();
    const chat = await Chat.findById(id);
    if (!chat) {
      return jsonError("Conversation not found", 404);
    }
    if (chat.user.toString() !== user.id) {
      return jsonError("Forbidden", 403);
    }

    await ChatMessage.deleteMany({ chat: chat._id });

    if (clearOnly) {
      chat.messageCount = 0;
      await chat.save();
      return NextResponse.json({ cleared: true, chat: serializeChat(chat) });
    }

    await Chat.deleteOne({ _id: chat._id });
    return NextResponse.json({ deleted: true });
  } catch (error) {
    return handleApiError(error);
  }
}
