import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IChat extends Document {
  _id: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  title: string;
  subject: string;
  mode: "openai" | "demo";
  messageCount: number;
  lastMessageAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ChatSchema = new Schema<IChat>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      trim: true,
      maxlength: [120, "Chat title cannot exceed 120 characters"],
      default: "New Academic Doubt",
    },
    subject: {
      type: String,
      trim: true,
      default: "General",
    },
    mode: {
      type: String,
      enum: ["openai", "demo"],
      default: "openai",
    },
    messageCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    lastMessageAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

ChatSchema.index({ user: 1, lastMessageAt: -1 });

const Chat: Model<IChat> =
  mongoose.models.Chat || mongoose.model<IChat>("Chat", ChatSchema);

export default Chat;
