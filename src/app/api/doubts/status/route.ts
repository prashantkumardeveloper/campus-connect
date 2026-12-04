import { NextResponse } from "next/server";
import { isOpenAIConfigured } from "@/lib/ai";

export async function GET() {
  return NextResponse.json({
    configured: isOpenAIConfigured(),
    model: process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini",
  });
}
