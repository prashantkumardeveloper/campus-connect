import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import {
  requireUser,
  serializeUser,
  setSessionCookie,
  signSessionToken,
} from "@/lib/auth";
import { profileUpdateSchema } from "@/lib/validations";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import User from "@/models/User";

export async function PATCH(request: Request) {
  try {
    const current = await requireUser();
    const body = await request.json();
    const parsed = profileUpdateSchema.parse(body);

    await connectDB();

    const updated = await User.findByIdAndUpdate(
      current.id,
      {
        name: parsed.name,
        bio: parsed.bio,
        avatar: parsed.avatar,
        college: parsed.college,
        department: parsed.department,
        course: parsed.course,
        semester: parsed.semester,
        enrollmentId: parsed.enrollmentId,
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return jsonError("User not found", 404);
    }

    const token = await signSessionToken({
      userId: updated._id.toString(),
      email: updated.email,
      role: updated.role,
      name: updated.name,
    });
    await setSessionCookie(token);

    return NextResponse.json({ user: serializeUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}
