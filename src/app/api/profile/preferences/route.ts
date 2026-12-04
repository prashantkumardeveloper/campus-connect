import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireUser, serializeUser } from "@/lib/auth";
import { preferencesUpdateSchema } from "@/lib/validations";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import User from "@/models/User";

export async function PATCH(request: Request) {
  try {
    const current = await requireUser();
    const body = await request.json();
    const parsed = preferencesUpdateSchema.parse(body);

    await connectDB();

    const updated = await User.findByIdAndUpdate(
      current.id,
      { preferences: parsed },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return jsonError("User not found", 404);
    }

    return NextResponse.json({ user: serializeUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}
