import { describe, expect, it } from "vitest";
import {
  hashPassword,
  serializeUser,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";
import { checkRateLimit } from "@/lib/rate-limit";
import type { IUser } from "@/models/User";

describe("Authentication & Security Utilities", () => {
  it("hashes and verifies passwords with bcrypt", async () => {
    const plain = "CampusTest@2026";
    const hashed = await hashPassword(plain);

    expect(hashed).not.toBe(plain);
    expect(hashed.startsWith("$2")).toBe(true);
    expect(await verifyPassword(plain, hashed)).toBe(true);
    expect(await verifyPassword("WrongPassword1", hashed)).toBe(false);
  });

  it("signs and verifies JWT session tokens and rejects tampered tokens", async () => {
    const token = await signSessionToken({
      userId: "65f1a2b3c4d5e6f7a8b9c0d1",
      email: "student@campusconnect.edu",
      role: "student",
      name: "Test Student",
    });

    const verified = await verifySessionToken(token);
    expect(verified).not.toBeNull();
    expect(verified?.email).toBe("student@campusconnect.edu");
    expect(verified?.role).toBe("student");

    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it("serializes user without exposing passwordHash", () => {
    const mockDoc = {
      _id: { toString: () => "507f1f77bcf86cd799439011" },
      name: "Maya Lin",
      email: "maya@campusconnect.edu",
      passwordHash: "$2b$12$secretHashValue",
      role: "student",
      avatar: "",
      bio: "AI researcher",
      college: "NIT",
      department: "Data Science & AI",
      course: "B.Tech",
      semester: 5,
      enrollmentId: "AI-019",
      isSuspended: false,
      preferences: {
        emailNotifications: true,
        eventReminders: true,
        communityMentions: true,
      },
      createdAt: new Date("2026-01-01T00:00:00Z"),
    } as unknown as IUser;

    const safe = serializeUser(mockDoc);
    expect(safe.id).toBe("507f1f77bcf86cd799439011");
    expect(safe.email).toBe("maya@campusconnect.edu");
    expect("passwordHash" in safe).toBe(false);
  });

  it("enforces sliding window rate limits", () => {
    const key = `test-rate-${Date.now()}`;
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 10000).allowed).toBe(true);
    const blocked = checkRateLimit(key, 2, 10000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });
});
