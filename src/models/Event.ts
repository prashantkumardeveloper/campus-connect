import mongoose, { Schema, type Document, type Model } from "mongoose";
import { EVENT_CATEGORIES } from "@/utils/constants";

export interface IEvent extends Document {
  _id: mongoose.Types.ObjectId;
  title: string;
  description: string;
  category: (typeof EVENT_CATEGORIES)[number];
  date: Date;
  endDate?: Date;
  time: string;
  venue: string;
  imageUrl?: string;
  organizerName: string;
  organizerEmail?: string;
  maxParticipants: number;
  registrationsCount: number;
  isFeatured: boolean;
  createdBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EventSchema = new Schema<IEvent>(
  {
    title: {
      type: String,
      required: [true, "Event title is required"],
      trim: true,
      minlength: [3, "Title must be at least 3 characters"],
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    description: {
      type: String,
      required: [true, "Event description is required"],
      trim: true,
      maxlength: [2500, "Description cannot exceed 2500 characters"],
    },
    category: {
      type: String,
      enum: EVENT_CATEGORIES,
      required: [true, "Event category is required"],
    },
    date: {
      type: Date,
      required: [true, "Event date is required"],
    },
    endDate: {
      type: Date,
    },
    time: {
      type: String,
      required: [true, "Event time is required"],
      trim: true,
    },
    venue: {
      type: String,
      required: [true, "Event venue is required"],
      trim: true,
      maxlength: [150, "Venue cannot exceed 150 characters"],
    },
    imageUrl: {
      type: String,
      default: "",
    },
    organizerName: {
      type: String,
      required: [true, "Organizer name is required"],
      trim: true,
      maxlength: [120, "Organizer name cannot exceed 120 characters"],
    },
    organizerEmail: {
      type: String,
      trim: true,
      lowercase: true,
    },
    maxParticipants: {
      type: Number,
      default: 200,
      min: [1, "Capacity must be at least 1"],
    },
    registrationsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

EventSchema.index({ date: 1 });
EventSchema.index({ category: 1, date: 1 });
EventSchema.index({ title: "text", description: "text", venue: "text" });

const Event: Model<IEvent> =
  mongoose.models.Event || mongoose.model<IEvent>("Event", EventSchema);

export default Event;
