import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  hashPassword,
  serializeUser,
  setSessionCookie,
  signSessionToken,
} from "@/lib/auth";
import { registerSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import User from "@/models/User";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!limit.allowed) {
      return jsonError(
        "Too many registration attempts. Please try again later.",
        429,
        "RATE_LIMITED"
      );
    }

    const body = await request.json();
    const parsed = registerSchema.parse(body);

    await connectDB();

    const existing = await User.findOne({ email: parsed.email });
    if (existing) {
      return jsonError(
        "An account with this email already exists.",
        409,
        "EMAIL_EXISTS"
      );
    }

    const passwordHash = await hashPassword(parsed.password);
    const user = await User.create({
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      role: "student",
      college: parsed.college,
      department: parsed.department,
      course: parsed.course,
      semester: parsed.semester,
      enrollmentId: parsed.enrollmentId,
    });

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });
    await setSessionCookie(token);

    return NextResponse.json(
      { user: serializeUser(user) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
