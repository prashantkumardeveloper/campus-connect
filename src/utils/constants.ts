export const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication",
  "Mechanical Engineering",
  "Civil Engineering",
  "Electrical Engineering",
  "Data Science & AI",
  "Business Administration",
  "Mathematics & Computing",
] as const;

export const COURSES = [
  "B.Tech",
  "B.E.",
  "B.Sc",
  "BCA",
  "M.Tech",
  "MCA",
  "MBA",
  "M.Sc",
] as const;

export const SEMESTERS = [1, 2, 3, 4, 5, 6, 7, 8] as const;

export const NOTE_CATEGORIES = [
  "Lecture Notes",
  "Exam Prep",
  "Lab Manual",
  "Assignment",
  "Reference",
  "Cheat Sheet",
] as const;

export const EVENT_CATEGORIES = [
  "Hackathon",
  "Workshop",
  "Seminar",
  "Cultural",
  "Career Fair",
  "Sports",
  "Club Meetup",
] as const;

export const COMMUNITY_SUBJECTS = [
  "General",
  "Data Structures & Algorithms",
  "Operating Systems",
  "Database Systems",
  "Computer Networks",
  "AI & Machine Learning",
  "Web Development",
  "Placements & Internships",
  "Mathematics",
  "Campus Life",
] as const;

export const REPORT_REASONS = [
  "Spam",
  "Harassment",
  "Inappropriate Content",
  "Copyright Violation",
  "Misinformation",
  "Other",
] as const;

export const SUGGESTED_AI_PROMPTS = [
  {
    title: "Explain Dynamic Programming",
    subject: "Data Structures & Algorithms",
    prompt:
      "Explain memoization vs tabulation in Dynamic Programming with a clear Fibonacci and 0/1 Knapsack example in TypeScript or Python.",
  },
  {
    title: "Database Normalization (1NF to BCNF)",
    subject: "Database Systems",
    prompt:
      "Walk me through 1NF, 2NF, 3NF, and BCNF using a university student-course enrollment schema example.",
  },
  {
    title: "TCP 3-Way Handshake & Congestion",
    subject: "Computer Networks",
    prompt:
      "How does the TCP 3-way handshake work, and why do we need SYN-ACK sequence numbers?",
  },
  {
    title: "Debug Async/Await Code",
    subject: "Web Development",
    prompt:
      "Explain why `Promise.all` fails fast and show how `Promise.allSettled` differs with a practical API fetching code snippet.",
  },
] as const;

export const MAX_PDF_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const ALLOWED_PDF_MIME_TYPES = ["application/pdf"] as const;
