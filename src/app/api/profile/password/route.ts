import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { hashPassword, requireUser, verifyPassword } from "@/lib/auth";
import { changePasswordSchema } from "@/lib/validations";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import User from "@/models/User";

export async function PATCH(request: Request) {
  try {
    const current = await requireUser();
    const body = await request.json();
    const parsed = changePasswordSchema.parse(body);

    await connectDB();

    const user = await User.findById(current.id).select("+passwordHash");
    if (!user) {
      return jsonError("User not found", 404);
    }

    const matches = await verifyPassword(
      parsed.currentPassword,
      user.passwordHash
    );
    if (!matches) {
      return jsonError("Current password is incorrect.", 400);
    }

    user.passwordHash = await hashPassword(parsed.newPassword);
    await user.save();

    return NextResponse.json({ success: true });
  } catch (error) {
    return handleApiError(error);
  }
}
