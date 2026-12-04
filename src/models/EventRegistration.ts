import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IEventRegistration extends Document {
  _id: mongoose.Types.ObjectId;
  event: mongoose.Types.ObjectId;
  user: mongoose.Types.ObjectId;
  status: "registered" | "cancelled";
  registeredAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

const EventRegistrationSchema = new Schema<IEventRegistration>(
  {
    event: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["registered", "cancelled"],
      default: "registered",
    },
    registeredAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

EventRegistrationSchema.index({ event: 1, user: 1 }, { unique: true });
EventRegistrationSchema.index({ user: 1, status: 1 });

const EventRegistration: Model<IEventRegistration> =
  mongoose.models.EventRegistration ||
  mongoose.model<IEventRegistration>(
    "EventRegistration",
    EventRegistrationSchema
  );

export default EventRegistration;
