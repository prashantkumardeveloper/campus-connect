export type UserRole = "student" | "admin";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  bio?: string;
  college: string;
  department: string;
  course: string;
  semester: number;
  enrollmentId?: string;
  isSuspended?: boolean;
  preferences?: {
    emailNotifications: boolean;
    eventReminders: boolean;
    communityMentions: boolean;
  };
  createdAt?: string;
}

export interface NoteDTO {
  id: string;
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
  isLiked?: boolean;
  isBookmarked?: boolean;
  isApproved: boolean;
  uploader: {
    id: string;
    name: string;
    department: string;
    college: string;
    avatar?: string;
  };
  createdAt: string;
}

export interface EventDTO {
  id: string;
  title: string;
  description: string;
  category: string;
  date: string;
  endDate?: string;
  time: string;
  venue: string;
  imageUrl?: string;
  organizerName: string;
  organizerEmail?: string;
  maxParticipants: number;
  registrationsCount: number;
  isFeatured: boolean;
  isRegistered?: boolean;
  createdAt: string;
}

export interface PostDTO {
  id: string;
  title: string;
  content: string;
  subject: string;
  tags: string[];
  likesCount: number;
  commentsCount: number;
  isLiked?: boolean;
  isPinned: boolean;
  author: {
    id: string;
    name: string;
    department: string;
    course: string;
    semester: number;
    avatar?: string;
    role: UserRole;
  };
  createdAt: string;
  updatedAt: string;
}

export interface CommentDTO {
  id: string;
  postId: string;
  content: string;
  author: {
    id: string;
    name: string;
    department: string;
    avatar?: string;
    role: UserRole;
  };
  createdAt: string;
}

export interface ChatDTO {
  id: string;
  title: string;
  subject: string;
  mode: "openai" | "demo";
  messageCount: number;
  lastMessageAt: string;
  createdAt: string;
}

export interface ChatMessageDTO {
  id: string;
  chatId: string;
  role: "user" | "assistant";
  content: string;
  isDemo: boolean;
  model?: string;
  createdAt: string;
}

export interface ReportDTO {
  id: string;
  targetType: "post" | "comment" | "note";
  targetId: string;
  targetPreview?: string;
  reason: string;
  details?: string;
  status: "pending" | "reviewed" | "resolved" | "dismissed";
  resolutionNote?: string;
  reporter: {
    id: string;
    name: string;
    email: string;
  };
  createdAt: string;
}
