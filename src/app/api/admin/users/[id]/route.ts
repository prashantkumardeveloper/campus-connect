import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import { requireAdmin, serializeUser } from "@/lib/auth";
import { handleApiError, jsonError } from "@/lib/api-helpers";
import { adminUserUpdateSchema } from "@/lib/validations";
import User from "@/models/User";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const admin = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();
    const parsed = adminUserUpdateSchema.parse(body);

    if (id === admin.id) {
      return jsonError(
        "You cannot suspend or change the role of your own admin account.",
        400
      );
    }

    await connectDB();
    const updated = await User.findByIdAndUpdate(id, parsed, {
      new: true,
      runValidators: true,
    });

    if (!updated) {
      return jsonError("User not found", 404);
    }

    return NextResponse.json({ user: serializeUser(updated) });
  } catch (error) {
    return handleApiError(error);
  }
}
