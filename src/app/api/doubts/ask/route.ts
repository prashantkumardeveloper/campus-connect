import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { aiQuestionSchema } from "@/lib/validations";
import { generateDoubtAnswer, isOpenAIConfigured } from "@/lib/ai";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { serializeChat, serializeChatMessage } from "@/lib/serializers";
import Chat from "@/models/Chat";
import ChatMessage from "@/models/ChatMessage";

export async function POST(request: Request) {
  try {
    const user = await requireUser();
    const ip = getClientIp(request);
    const rate = checkRateLimit(`ai:${user.id}:${ip}`, 25, 10 * 60 * 1000);
    if (!rate.allowed) {
      return jsonError(
        "AI request rate limit reached. Please wait a few minutes.",
        429,
        "RATE_LIMITED"
      );
    }

    const body = await request.json();
    const parsed = aiQuestionSchema.parse(body);

    await connectDB();

    let chat = parsed.chatId ? await Chat.findById(parsed.chatId) : null;
    if (parsed.chatId && !chat) {
      return jsonError("Chat conversation not found", 404);
    }
    if (chat && chat.user.toString() !== user.id) {
      return jsonError("Forbidden", 403);
    }

    if (!chat) {
      const autoTitle =
        parsed.question.length > 60
          ? `${parsed.question.slice(0, 57)}...`
          : parsed.question;
      chat = await Chat.create({
        user: user.id,
        title: autoTitle,
        subject: parsed.subject,
        mode: isOpenAIConfigured() ? "openai" : "demo",
        messageCount: 0,
        lastMessageAt: new Date(),
      });
    }

    const priorMessages = await ChatMessage.find({ chat: chat._id })
      .sort({ createdAt: 1 })
      .limit(12);

    const aiResult = await generateDoubtAnswer({
      question: parsed.question,
      subject: parsed.subject || chat.subject,
      history: priorMessages.map((m) => ({
        role: m.role,
        content: m.content,
      })),
      allowDemoFallback: parsed.allowDemoFallback,
    });

    const userMsg = await ChatMessage.create({
      chat: chat._id,
      user: user.id,
      role: "user",
      content: parsed.question,
      isDemo: false,
    });

    const assistantMsg = await ChatMessage.create({
      chat: chat._id,
      user: user.id,
      role: "assistant",
      content: aiResult.answer,
      isDemo: aiResult.isDemo,
      aiModel: aiResult.model,
    });

    chat.messageCount = (chat.messageCount ?? 0) + 2;
    chat.lastMessageAt = new Date();
    chat.mode = aiResult.isDemo ? "demo" : "openai";
    if (chat.title === "New Academic Doubt") {
      chat.title =
        parsed.question.length > 60
          ? `${parsed.question.slice(0, 57)}...`
          : parsed.question;
    }
    await chat.save();

    return NextResponse.json({
      chat: serializeChat(chat),
      userMessage: serializeChatMessage(userMsg),
      assistantMessage: serializeChatMessage(assistantMsg),
      configured: aiResult.configured,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
