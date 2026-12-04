import { z } from "zod";
import {
  ALLOWED_PDF_MIME_TYPES,
  EVENT_CATEGORIES,
  MAX_PDF_SIZE_BYTES,
  NOTE_CATEGORIES,
  REPORT_REASONS,
} from "@/utils/constants";

export const registerSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters")
    .max(80, "Full name cannot exceed 80 characters"),
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100, "Password cannot exceed 100 characters")
    .regex(
      /^(?=.*[A-Za-z])(?=.*\d).+$/,
      "Password must contain at least one letter and one number"
    ),
  college: z
    .string()
    .trim()
    .min(2, "College name is required")
    .max(120, "College name cannot exceed 120 characters"),
  department: z.string().trim().min(2, "Department is required"),
  course: z.string().trim().min(2, "Course is required"),
  semester: z.coerce
    .number()
    .int()
    .min(1, "Semester must be between 1 and 8")
    .max(8, "Semester must be between 1 and 8"),
  enrollmentId: z.string().trim().max(40).optional().default(""),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80),
  bio: z.string().trim().max(300).optional().default(""),
  avatar: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => !val || val.startsWith("https://") || val.startsWith("/"),
      "Avatar must be a valid HTTPS URL or local asset path"
    )
    .optional()
    .default(""),
  college: z.string().trim().min(2).max(120),
  department: z.string().trim().min(2),
  course: z.string().trim().min(2),
  semester: z.coerce.number().int().min(1).max(8),
  enrollmentId: z.string().trim().max(40).optional().default(""),
});

export const preferencesUpdateSchema = z.object({
  emailNotifications: z.boolean(),
  eventReminders: z.boolean(),
  communityMentions: z.boolean(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(100)
    .regex(
      /^(?=.*[A-Za-z])(?=.*\d).+$/,
      "New password must include a letter and a number"
    ),
});

export const noteMetadataSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(150),
  description: z
    .string()
    .trim()
    .min(10, "Description must be at least 10 characters")
    .max(1000),
  subject: z.string().trim().min(2, "Subject is required").max(100),
  semester: z.coerce.number().int().min(1).max(8),
  department: z.string().trim().min(2, "Department is required"),
  category: z.enum(NOTE_CATEGORIES),
});

export interface FileValidationResult {
  valid: boolean;
  error?: string;
  buffer?: Buffer;
}

/**
 * Server-side PDF validation: checks presence, filename extension, MIME type,
 * file size limit (10MB), and PDF magic bytes (`%PDF-`).
 */
export async function validatePdfUpload(
  file: File | null
): Promise<FileValidationResult> {
  if (!file) {
    return { valid: false, error: "PDF file is required." };
  }

  if (file.size <= 0) {
    return { valid: false, error: "Uploaded file is empty." };
  }

  if (file.size > MAX_PDF_SIZE_BYTES) {
    return {
      valid: false,
      error: "File exceeds the 10 MB maximum upload limit.",
    };
  }

  const lowerName = file.name.toLowerCase();
  if (!lowerName.endsWith(".pdf")) {
    return { valid: false, error: "Only .pdf files are permitted." };
  }

  if (
    file.type &&
    !ALLOWED_PDF_MIME_TYPES.includes(
      file.type as (typeof ALLOWED_PDF_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      error: "Invalid MIME type. Only application/pdf is allowed.",
    };
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (buffer.length < 5 || buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    return {
      valid: false,
      error: "File content is not a valid PDF document.",
    };
  }

  return { valid: true, buffer };
}

export const aiQuestionSchema = z.object({
  chatId: z.string().trim().optional(),
  subject: z.string().trim().max(100).optional().default("General"),
  question: z
    .string()
    .trim()
    .min(2, "Please enter a question")
    .max(4000, "Question cannot exceed 4000 characters"),
  allowDemoFallback: z.boolean().optional().default(true),
});

export const eventCreateSchema = z.object({
  title: z.string().trim().min(3).max(150),
  description: z.string().trim().min(10).max(2500),
  category: z.enum(EVENT_CATEGORIES),
  date: z.string().refine((val) => !Number.isNaN(Date.parse(val)), {
    message: "Valid event date is required",
  }),
  endDate: z.string().optional(),
  time: z.string().trim().min(2).max(60),
  venue: z.string().trim().min(2).max(150),
  imageUrl: z
    .string()
    .trim()
    .max(500)
    .refine(
      (val) => !val || val.startsWith("https://") || val.startsWith("/"),
      "Image URL must be an HTTPS URL or local path"
    )
    .optional()
    .default(""),
  organizerName: z.string().trim().min(2).max(120),
  organizerEmail: z.string().trim().email().optional().or(z.literal("")),
  maxParticipants: z.coerce.number().int().min(1).max(10000).default(200),
  isFeatured: z.boolean().optional().default(false),
});

export const eventUpdateSchema = eventCreateSchema.partial();

export const postCreateSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters").max(180),
  content: z
    .string()
    .trim()
    .min(5, "Post content must be at least 5 characters")
    .max(4000),
  subject: z.string().trim().min(2).max(100).default("General"),
  tags: z
    .array(z.string().trim().max(30))
    .max(6, "At most 6 tags allowed")
    .optional()
    .default([]),
});

export const postUpdateSchema = postCreateSchema.partial();

export const commentCreateSchema = z.object({
  content: z.string().trim().min(1, "Comment cannot be empty").max(1500),
});

export const reportCreateSchema = z.object({
  targetType: z.enum(["post", "comment", "note"]),
  targetId: z.string().trim().min(12),
  reason: z.enum(REPORT_REASONS),
  details: z.string().trim().max(1000).optional().default(""),
});

export const reportUpdateSchema = z.object({
  status: z.enum(["pending", "reviewed", "resolved", "dismissed"]),
  resolutionNote: z.string().trim().max(500).optional().default(""),
  removeTarget: z.boolean().optional().default(false),
});

export const adminUserUpdateSchema = z.object({
  role: z.enum(["student", "admin"]).optional(),
  isSuspended: z.boolean().optional(),
});
