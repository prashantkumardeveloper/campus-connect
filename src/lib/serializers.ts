import type {
  ChatDTO,
  ChatMessageDTO,
  CommentDTO,
  EventDTO,
  NoteDTO,
  PostDTO,
  ReportDTO,
} from "@/types";

interface PopulatedUserLike {
  _id: { toString(): string };
  name: string;
  email?: string;
  department?: string;
  college?: string;
  course?: string;
  semester?: number;
  avatar?: string;
  role?: "student" | "admin";
}

export function serializeNote(
  note: {
    _id: { toString(): string };
    title: string;
    description: string;
    subject: string;
    semester: number;
    department: string;
    category: string;
    fileUrl: string;
    fileName: string;
    fileSize: number;
    likesCount: number;
    downloads: number;
    likes?: Array<{ toString(): string }>;
    isApproved: boolean;
    uploader: PopulatedUserLike | { toString(): string };
    createdAt: Date;
  },
  currentUserId?: string,
  bookmarkedSet?: Set<string>
): NoteDTO {
  const uploaderObj =
    typeof note.uploader === "object" && "name" in note.uploader
      ? note.uploader
      : null;

  const id = note._id.toString();
  const isLiked = currentUserId
    ? Boolean(note.likes?.some((uid) => uid.toString() === currentUserId))
    : false;

  return {
    id,
    title: note.title,
    description: note.description,
    subject: note.subject,
    semester: note.semester,
    department: note.department,
    category: note.category,
    fileUrl: note.fileUrl,
    fileName: note.fileName,
    fileSize: note.fileSize,
    likesCount: note.likesCount ?? 0,
    downloads: note.downloads ?? 0,
    isLiked,
    isBookmarked: bookmarkedSet ? bookmarkedSet.has(id) : false,
    isApproved: Boolean(note.isApproved),
    uploader: uploaderObj
      ? {
          id: uploaderObj._id.toString(),
          name: uploaderObj.name,
          department: uploaderObj.department || "General",
          college: uploaderObj.college || "CampusConnect University",
          avatar: uploaderObj.avatar || "",
        }
      : {
          id: note.uploader.toString(),
          name: "Campus Student",
          department: "General",
          college: "CampusConnect University",
          avatar: "",
        },
    createdAt: note.createdAt.toISOString(),
  };
}

export function serializeEvent(
  event: {
    _id: { toString(): string };
    title: string;
    description: string;
    category: string;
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
    createdAt: Date;
  },
  registeredSet?: Set<string>
): EventDTO {
  const id = event._id.toString();
  return {
    id,
    title: event.title,
    description: event.description,
    category: event.category,
    date: event.date.toISOString(),
    endDate: event.endDate ? event.endDate.toISOString() : undefined,
    time: event.time,
    venue: event.venue,
    imageUrl: event.imageUrl || "",
    organizerName: event.organizerName,
    organizerEmail: event.organizerEmail || "",
    maxParticipants: event.maxParticipants,
    registrationsCount: event.registrationsCount ?? 0,
    isFeatured: Boolean(event.isFeatured),
    isRegistered: registeredSet ? registeredSet.has(id) : false,
    createdAt: event.createdAt.toISOString(),
  };
}

export function serializePost(
  post: {
    _id: { toString(): string };
    title: string;
    content: string;
    subject: string;
    tags: string[];
    likesCount: number;
    commentsCount: number;
    likes?: Array<{ toString(): string }>;
    isPinned: boolean;
    author: PopulatedUserLike | { toString(): string };
    createdAt: Date;
    updatedAt: Date;
  },
  currentUserId?: string
): PostDTO {
  const authorObj =
    typeof post.author === "object" && "name" in post.author
      ? post.author
      : null;

  return {
    id: post._id.toString(),
    title: post.title,
    content: post.content,
    subject: post.subject,
    tags: post.tags ?? [],
    likesCount: post.likesCount ?? 0,
    commentsCount: post.commentsCount ?? 0,
    isLiked: currentUserId
      ? Boolean(post.likes?.some((uid) => uid.toString() === currentUserId))
      : false,
    isPinned: Boolean(post.isPinned),
    author: authorObj
      ? {
          id: authorObj._id.toString(),
          name: authorObj.name,
          department: authorObj.department || "General",
          course: authorObj.course || "B.Tech",
          semester: authorObj.semester ?? 1,
          avatar: authorObj.avatar || "",
          role: authorObj.role ?? "student",
        }
      : {
          id: post.author.toString(),
          name: "Campus Student",
          department: "General",
          course: "B.Tech",
          semester: 1,
          avatar: "",
          role: "student",
        },
    createdAt: post.createdAt.toISOString(),
    updatedAt: post.updatedAt.toISOString(),
  };
}

export function serializeComment(comment: {
  _id: { toString(): string };
  post: { toString(): string };
  content: string;
  author: PopulatedUserLike | { toString(): string };
  createdAt: Date;
}): CommentDTO {
  const authorObj =
    typeof comment.author === "object" && "name" in comment.author
      ? comment.author
      : null;

  return {
    id: comment._id.toString(),
    postId: comment.post.toString(),
    content: comment.content,
    author: authorObj
      ? {
          id: authorObj._id.toString(),
          name: authorObj.name,
          department: authorObj.department || "General",
          avatar: authorObj.avatar || "",
          role: authorObj.role ?? "student",
        }
      : {
          id: comment.author.toString(),
          name: "Campus Student",
          department: "General",
          avatar: "",
          role: "student",
        },
    createdAt: comment.createdAt.toISOString(),
  };
}

export function serializeChat(chat: {
  _id: { toString(): string };
  title: string;
  subject: string;
  mode: "openai" | "demo";
  messageCount: number;
  lastMessageAt: Date;
  createdAt: Date;
}): ChatDTO {
  return {
    id: chat._id.toString(),
    title: chat.title,
    subject: chat.subject,
    mode: chat.mode,
    messageCount: chat.messageCount,
    lastMessageAt: chat.lastMessageAt.toISOString(),
    createdAt: chat.createdAt.toISOString(),
  };
}

export function serializeChatMessage(msg: {
  _id: { toString(): string };
  chat: { toString(): string };
  role: "user" | "assistant";
  content: string;
  isDemo: boolean;
  aiModel?: string;
  createdAt: Date;
}): ChatMessageDTO {
  return {
    id: msg._id.toString(),
    chatId: msg.chat.toString(),
    role: msg.role,
    content: msg.content,
    isDemo: Boolean(msg.isDemo),
    model: msg.aiModel || undefined,
    createdAt: msg.createdAt.toISOString(),
  };
}

export function serializeReport(
  report: {
    _id: { toString(): string };
    targetType: "post" | "comment" | "note";
    targetId: { toString(): string };
    reason: string;
    details?: string;
    status: "pending" | "reviewed" | "resolved" | "dismissed";
    resolutionNote?: string;
    reporter: PopulatedUserLike | { toString(): string };
    createdAt: Date;
  },
  targetPreview?: string
): ReportDTO {
  const reporterObj =
    typeof report.reporter === "object" && "name" in report.reporter
      ? report.reporter
      : null;

  return {
    id: report._id.toString(),
    targetType: report.targetType,
    targetId: report.targetId.toString(),
    targetPreview,
    reason: report.reason,
    details: report.details || "",
    status: report.status,
    resolutionNote: report.resolutionNote || "",
    reporter: reporterObj
      ? {
          id: reporterObj._id.toString(),
          name: reporterObj.name,
          email: reporterObj.email || "",
        }
      : {
          id: report.reporter.toString(),
          name: "Student",
          email: "",
        },
    createdAt: report.createdAt.toISOString(),
  };
}
