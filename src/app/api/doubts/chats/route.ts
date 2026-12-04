import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError } from "@/lib/api-helpers";
import { serializeChat } from "@/lib/serializers";
import { isOpenAIConfigured } from "@/lib/ai";
import Chat from "@/models/Chat";

export async function GET() {
  try {
    const user = await requireUser();
    await connectDB();

    const chats = await Chat.find({ user: user.id })
      .sort({ lastMessageAt: -1 })
      .limit(30);

    return NextResponse.json({
      chats: chats.map(serializeChat),
      configured: isOpenAIConfigured(),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const body = await request.json().catch(() => ({}));
    const subject =
      typeof body?.subject === "string" && body.subject.trim()
        ? body.subject.trim().slice(0, 100)
        : "General";
    const title =
      typeof body?.title === "string" && body.title.trim()
        ? body.title.trim().slice(0, 120)
        : "New Academic Doubt";

    await connectDB();
    const chat = await Chat.create({
      user: user.id,
      title,
      subject,
      mode: isOpenAIConfigured() ? "openai" : "demo",
      messageCount: 0,
      lastMessageAt: new Date(),
    });

    return NextResponse.json({ chat: serializeChat(chat) }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
