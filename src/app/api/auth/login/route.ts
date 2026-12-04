import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  serializeUser,
  setSessionCookie,
  signSessionToken,
  verifyPassword,
} from "@/lib/auth";
import { loginSchema } from "@/lib/validations";
import { checkRateLimit, getClientIp } from "@/lib/rate-limit";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import User from "@/models/User";

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const limit = checkRateLimit(`login:${ip}`, 15, 15 * 60 * 1000);
    if (!limit.allowed) {
      return jsonError(
        "Too many login attempts. Please wait a few minutes.",
        429,
        "RATE_LIMITED"
      );
    }

    const body = await request.json();
    const parsed = loginSchema.parse(body);

    await connectDB();

    const user = await User.findOne({ email: parsed.email }).select(
      "+passwordHash"
    );
    if (!user) {
      return jsonError(
        "Invalid email or password.",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    if (user.isSuspended) {
      return jsonError(
        "Your account has been suspended by an administrator.",
        403,
        "ACCOUNT_SUSPENDED"
      );
    }

    const valid = await verifyPassword(parsed.password, user.passwordHash);
    if (!valid) {
      return jsonError(
        "Invalid email or password.",
        401,
        "INVALID_CREDENTIALS"
      );
    }

    const token = await signSessionToken({
      userId: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user: serializeUser(user) });
  } catch (error) {
    return handleApiError(error);
  }
}
