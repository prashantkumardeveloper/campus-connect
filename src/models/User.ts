import mongoose, { Schema, type Document, type Model } from "mongoose";

export interface IUser extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: "student" | "admin";
  avatar?: string;
  bio?: string;
  college: string;
  department: string;
  course: string;
  semester: number;
  enrollmentId?: string;
  isSuspended: boolean;
  preferences: {
    emailNotifications: boolean;
    eventReminders: boolean;
    communityMentions: boolean;
  };
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [80, "Name cannot exceed 80 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["student", "admin"],
      default: "student",
    },
    avatar: {
      type: String,
      default: "",
    },
    bio: {
      type: String,
      maxlength: [300, "Bio cannot exceed 300 characters"],
      default: "",
    },
    college: {
      type: String,
      required: [true, "College name is required"],
      trim: true,
      maxlength: [120, "College name cannot exceed 120 characters"],
    },
    department: {
      type: String,
      required: [true, "Department is required"],
      trim: true,
    },
    course: {
      type: String,
      required: [true, "Course is required"],
      trim: true,
    },
    semester: {
      type: Number,
      required: [true, "Semester is required"],
      min: [1, "Semester must be between 1 and 8"],
      max: [8, "Semester must be between 1 and 8"],
    },
    enrollmentId: {
      type: String,
      trim: true,
      maxlength: [40, "Enrollment ID cannot exceed 40 characters"],
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
    preferences: {
      emailNotifications: { type: Boolean, default: true },
      eventReminders: { type: Boolean, default: true },
      communityMentions: { type: Boolean, default: true },
    },
  },
  {
    timestamps: true,
  }
);

UserSchema.index({ department: 1, semester: 1 });
UserSchema.index({ name: "text", department: "text", college: "text" });

const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);

export default User;
