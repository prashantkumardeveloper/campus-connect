import { NextResponse } from "next/server";
import { getDatabaseStatus } from "@/lib/mongodb";
import { isOpenAIConfigured } from "@/lib/ai";
import { isCloudinaryConfigured } from "@/lib/cloudinary";

export async function GET() {
  const db = await getDatabaseStatus();
  return NextResponse.json({
    status: db.connected ? "ok" : "degraded",
    timestamp: new Date().toISOString(),
    services: {
      database: {
        configured: db.configured,
        connected: db.connected,
      },
      openai: {
        configured: isOpenAIConfigured(),
        model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
      },
      cloudinary: {
        configured: isCloudinaryConfigured(),
      },
    },
  });
}
