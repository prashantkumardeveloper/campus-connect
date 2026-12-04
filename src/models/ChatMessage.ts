import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IChatMessage extends Document {
  _id: mongoose.Types.ObjectId;
  chat: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  role: "user" | "assistant";
  content: string;
  isDemo: boolean;
  aiModel?: string;
  createdAt: Date;
  updatedAt: Date;
}

const ChatMessageSchema = new Schema<IChatMessage>(
  {
    chat: {
      type: Schema.Types.ObjectId,
      ref: "Chat",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    role: {
      type: String,
      enum: ["user", "assistant"],
      required: true,
    },
    content: {
      type: String,
      required: [true, "Message content is required"],
      maxlength: [12000, "Message cannot exceed 12000 characters"],
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
    aiModel: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

ChatMessageSchema.index({ chat: 1, createdAt: 1 });

const ChatMessage: Model<IChatMessage> =
  mongoose.models.ChatMessage ||
  mongoose.model<IChatMessage>("ChatMessage", ChatMessageSchema);

export default ChatMessage;
