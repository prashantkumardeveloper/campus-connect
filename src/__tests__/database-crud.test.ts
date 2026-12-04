import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { seedDatabase } from "@/lib/seed-data";
import {
  Bookmark,
  Comment,
  Event,
  EventRegistration,
  Note,
  Post,
  Report,
  User,
} from "@/models";

let mongoServer: MongoMemoryServer;

describe("MongoDB Models, Seed Data & Business Rules", () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongoServer.getUri();
    await seedDatabase({ reset: true });
  });

  afterAll(async () => {
    await mongoose.disconnect();
    if (mongoServer) {
      await mongoServer.stop();
    }
  });

  it("seeds realistic users, notes, events, posts, comments, and reports", async () => {
    expect(await User.countDocuments()).toBe(4);
    expect(await Note.countDocuments()).toBe(5);
    expect(await Event.countDocuments()).toBe(4);
    expect(await Post.countDocuments()).toBe(3);
    expect(await Comment.countDocuments()).toBe(3);
    expect(await Report.countDocuments({ status: "pending" })).toBe(1);
  });

  it("prevents duplicate user emails at the database index level", async () => {
    await expect(
      User.create({
        name: "Duplicate Student",
        email: "aarav.sharma@campusconnect.edu",
        passwordHash: "hash123",
        college: "NIT",
        department: "CSE",
        course: "B.Tech",
        semester: 4,
      })
    ).rejects.toThrow();
  });

  it("prevents duplicate event registrations for the same user and event", async () => {
    const student = await User.findOne({ email: "aarav.sharma@campusconnect.edu" });
    const event = await Event.findOne({});
    expect(student).not.toBeNull();
    expect(event).not.toBeNull();

    await expect(
      EventRegistration.create({
        event: event!._id,
        user: student!._id,
        status: "registered",
      })
    ).rejects.toThrow();
  });

  it("supports bookmarks, post creation, and comment persistence", async () => {
    const student = await User.findOne({ email: "rohan.verma@campusconnect.edu" });
    const note = await Note.findOne({});
    expect(student).not.toBeNull();
    expect(note).not.toBeNull();

    const bm = await Bookmark.create({ user: student!._id, note: note!._id });
    expect(bm.note.toString()).toBe(note!._id.toString());

    const post = await Post.create({
      author: student!._id,
      title: "Automated Integration Test Thread",
      content: "Testing full Mongoose persistence for community posts.",
      subject: "Web Development",
      tags: ["nextjs", "mongodb"],
    });

    const comment = await Comment.create({
      post: post._id,
      author: student!._id,
      content: "Verified comment persistence!",
    });

    expect(comment.post.toString()).toBe(post._id.toString());
  });
});
