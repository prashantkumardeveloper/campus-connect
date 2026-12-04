import mongoose, { Schema, type Document, type Model } from "mongoose";
import { NOTE_CATEGORIES } from "@/utils/constants";

export interface INote extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  subject: string;
  semester: number;
  department: string;
  category: (typeof NOTE_CATEGORIES)[number];
  fileUrl: string;
  filePublicId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploader: mongoose.Types.ObjectId;
  likes: mongoose.Types.ObjectId[];
  likesCount: number;
  downloads: number;
  isApproved: boolean;
  isFlagged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const NoteSchema = new Schema<INote>(
  {
    title: {
      type: String,
      required: [true, "Note title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot exceed 1000 characters"],
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      maxlength: [100, "Subject cannot exceed 100 characters"],
    },
    semester: {
      type: Number,
      required: [true, "Semester is required"],
      min: 1,
      max: 8,
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: NOTE_CATEGORIES,
      required: [true, "Category is required"],
    },
    fileUrl: {
      type: String,
      required: [true, "File URL is required"],
    },
    filePublicId: {
      type: String,
      required: [true, "File storage public ID is required"],
    },
    fileName: {
      type: String,
      required: [true, "File name is required"],
    },
    fileSize: {
      type: Number,
      required: [true, "File size is required"],
      min: 1,
    },
    mimeType: {
      type: String,
      default: "application/pdf",
    },
    uploader: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    likes: [
      {
        type: Schema.Types.ObjectId,
        ref: "User",
      },
    ],
    likesCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    downloads: {
      type: Number,
      default: 0,
      min: 0,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

NoteSchema.index({ title: "text", description: "text", subject: "text" });
NoteSchema.index({ subject: 1, semester: 1, category: 1, isApproved: 1 });
NoteSchema.index({ uploader: 1, createdAt: -1 });
NoteSchema.index({ createdAt: -1 });

const Note: Model<INote> =
  mongoose.models.Note || mongoose.model<INote>("Note", NoteSchema);

export default Note;
