import { connectDB } from "@/lib/mongodb";
import { hashPassword } from "@/lib/auth";
import {
  Bookmark,
  Chat,
  ChatMessage,
  Comment,
  Event,
  EventRegistration,
  Note,
  Post,
  Report,
  User,
} from "@/models";

export async function seedDatabase(options?: { reset?: boolean }) {
  await connectDB();

  const existingUsers = await User.countDocuments();
  if (existingUsers > 0 && !options?.reset) {
    return {
      skipped: true,
      message: "Database already contains records. Pass reset: true to re-seed.",
    };
  }

  if (options?.reset) {
    await Promise.all([
      User.deleteMany({}),
      Note.deleteMany({}),
      Bookmark.deleteMany({}),
      Event.deleteMany({}),
      EventRegistration.deleteMany({}),
      Post.deleteMany({}),
      Comment.deleteMany({}),
      Chat.deleteMany({}),
      ChatMessage.deleteMany({}),
      Report.deleteMany({}),
    ]);
  }

  const adminEmail =
    process.env.SEED_ADMIN_EMAIL?.trim() || "admin@campusconnect.edu";
  const adminPassword =
    process.env.SEED_ADMIN_PASSWORD?.trim() || "Admin@Campus2026";
  const studentPasswordHash = await hashPassword("Student@2026");
  const adminPasswordHash = await hashPassword(adminPassword);

  const users = await User.insertMany([
    {
      name: "Dr. Elena Vance",
      email: adminEmail,
      passwordHash: adminPasswordHash,
      role: "admin",
      college: "National Institute of Technology",
      department: "Computer Science & Engineering",
      course: "M.Tech",
      semester: 4,
      enrollmentId: "ADM-2026-001",
      bio: "Faculty Coordinator & CampusConnect Platform Administrator.",
    },
    {
      name: "Aarav Sharma",
      email: "aarav.sharma@campusconnect.edu",
      passwordHash: studentPasswordHash,
      role: "student",
      college: "National Institute of Technology",
      department: "Computer Science & Engineering",
      course: "B.Tech",
      semester: 6,
      enrollmentId: "CSE-2023-042",
      bio: "Systems enthusiast, peer mentor for DSA & OS, and Hackathon organizer.",
    },
    {
      name: "Maya Lin",
      email: "maya.lin@campusconnect.edu",
      passwordHash: studentPasswordHash,
      role: "student",
      college: "National Institute of Technology",
      department: "Data Science & AI",
      course: "B.Tech",
      semester: 5,
      enrollmentId: "AI-2024-019",
      bio: "Building ML study groups and sharing clean visual cheat sheets.",
    },
    {
      name: "Rohan Verma",
      email: "rohan.verma@campusconnect.edu",
      passwordHash: studentPasswordHash,
      role: "student",
      college: "National Institute of Technology",
      department: "Electronics & Communication",
      course: "B.Tech",
      semester: 4,
      enrollmentId: "ECE-2024-088",
      bio: "Embedded systems, VLSI notes curator, and robotics club lead.",
    },
  ]);

  const [admin, aarav, maya, rohan] = users;

  const notes = await Note.insertMany([
    {
      title: "Dynamic Programming & Graph Algorithms Complete Guide",
      description:
        "Comprehensive unit-wise lecture notes covering memoization, tabulation, Dijkstra, Bellman-Ford, Floyd-Warshall, and MST with solved exam problems.",
      subject: "Data Structures & Algorithms",
      semester: 4,
      department: "Computer Science & Engineering",
      category: "Lecture Notes",
      fileUrl: "/api/notes/sample/dsa-graphs-dp",
      filePublicId: "seed/dsa-graphs-dp.pdf",
      fileName: "DSA_Graphs_and_DP_Complete_Guide.pdf",
      fileSize: 1843200,
      uploader: aarav._id,
      likes: [maya._id, rohan._id],
      likesCount: 2,
      downloads: 148,
      isApproved: true,
    },
    {
      title: "Operating Systems: Deadlocks, Paging & Scheduling Cheat Sheet",
      description:
        "Concise 12-page exam revision sheet comparing CPU scheduling algorithms, Banker's algorithm, TLB hit ratios, and page replacement.",
      subject: "Operating Systems",
      semester: 5,
      department: "Computer Science & Engineering",
      category: "Cheat Sheet",
      fileUrl: "/api/notes/sample/os-scheduling-paging",
      filePublicId: "seed/os-scheduling-paging.pdf",
      fileName: "OS_Exam_Revision_CheatSheet.pdf",
      fileSize: 964000,
      uploader: aarav._id,
      likes: [maya._id],
      likesCount: 1,
      downloads: 112,
      isApproved: true,
    },
    {
      title: "Database Management Systems — Normalization & Transactions",
      description:
        "Detailed explanation of 1NF through BCNF, canonical covers, ACID properties, 2PL locking, and previous 5 years midterm questions.",
      subject: "Database Systems",
      semester: 5,
      department: "Data Science & AI",
      category: "Exam Prep",
      fileUrl: "/api/notes/sample/dbms-normalization",
      filePublicId: "seed/dbms-normalization.pdf",
      fileName: "DBMS_Normalization_Transactions.pdf",
      fileSize: 1420000,
      uploader: maya._id,
      likes: [aarav._id, rohan._id],
      likesCount: 2,
      downloads: 94,
      isApproved: true,
    },
    {
      title: "Digital Signal Processing & Fourier Transform Lab Manual",
      description:
        "Verified MATLAB & Python implementations for DFT, FFT, FIR/IIR filter design with expected waveform plots.",
      subject: "Digital Signal Processing",
      semester: 4,
      department: "Electronics & Communication",
      category: "Lab Manual",
      fileUrl: "/api/notes/sample/dsp-lab-manual",
      filePublicId: "seed/dsp-lab-manual.pdf",
      fileName: "DSP_Lab_Manual_Sem4.pdf",
      fileSize: 2310000,
      uploader: rohan._id,
      likes: [aarav._id],
      likesCount: 1,
      downloads: 67,
      isApproved: true,
    },
    {
      title: "Machine Learning Mathematical Foundations Reference",
      description:
        "Linear algebra, gradient descent derivations, bias-variance decomposition, SVM dual formulation, and regularization notes.",
      subject: "AI & Machine Learning",
      semester: 6,
      department: "Data Science & AI",
      category: "Reference",
      fileUrl: "/api/notes/sample/ml-math-foundations",
      filePublicId: "seed/ml-math-foundations.pdf",
      fileName: "ML_Mathematical_Foundations.pdf",
      fileSize: 1650000,
      uploader: maya._id,
      likes: [aarav._id, maya._id],
      likesCount: 2,
      downloads: 185,
      isApproved: true,
    },
  ]);

  await Bookmark.insertMany([
    { user: aarav._id, note: notes[2]._id },
    { user: aarav._id, note: notes[4]._id },
    { user: maya._id, note: notes[0]._id },
  ]);

  const now = new Date();
  const addDays = (days: number) =>
    new Date(now.getTime() + days * 24 * 60 * 60 * 1000);

  const events = await Event.insertMany([
    {
      title: "CampusHack 2026 — 36-Hour AI & FinTech Hackathon",
      description:
        "Build impactful software solutions with fellow students, attend midnight mentor clinics, and compete for campus innovation grants and internship fast-tracks.",
      category: "Hackathon",
      date: addDays(9),
      endDate: addDays(11),
      time: "09:00 AM - 06:00 PM",
      venue: "Innovation & Incubation Center, Block C",
      imageUrl: "/images/event-hackathon.svg",
      organizerName: "ACM Student Chapter",
      organizerEmail: "acm@campusconnect.edu",
      maxParticipants: 250,
      registrationsCount: 2,
      isFeatured: true,
      createdBy: admin._id,
    },
    {
      title: "Full-Stack System Design & Cloud Architecture Workshop",
      description:
        "Hands-on technical workshop covering Next.js App Router, MongoDB indexing strategies, caching, and API security patterns for production apps.",
      category: "Workshop",
      date: addDays(5),
      time: "02:00 PM - 05:30 PM",
      venue: "Seminar Hall 2, CS Department",
      imageUrl: "/images/event-workshop.svg",
      organizerName: "Developer Student Club",
      organizerEmail: "dsc@campusconnect.edu",
      maxParticipants: 120,
      registrationsCount: 1,
      isFeatured: true,
      createdBy: admin._id,
    },
    {
      title: "Spring Tech Career & Internship Fair 2026",
      description:
        "Meet engineering hiring managers from 35+ partner technology companies, participate in live portfolio reviews, and schedule on-campus interviews.",
      category: "Career Fair",
      date: addDays(16),
      time: "10:00 AM - 04:00 PM",
      venue: "Main University Auditorium",
      imageUrl: "/images/event-career.svg",
      organizerName: "Training & Placement Cell",
      organizerEmail: "placements@campusconnect.edu",
      maxParticipants: 600,
      registrationsCount: 1,
      isFeatured: false,
      createdBy: admin._id,
    },
    {
      title: "Applied Generative AI Research Seminar",
      description:
        "Guest lecture by visiting researchers on retrieval-augmented generation, evaluation benchmarks, and responsible AI deployment in education.",
      category: "Seminar",
      date: addDays(21),
      time: "11:00 AM - 01:00 PM",
      venue: "AI Research Auditorium, Room 401",
      imageUrl: "/images/event-seminar.svg",
      organizerName: "Data Science & AI Society",
      organizerEmail: "aisociety@campusconnect.edu",
      maxParticipants: 180,
      registrationsCount: 0,
      isFeatured: false,
      createdBy: admin._id,
    },
  ]);

  await EventRegistration.insertMany([
    { event: events[0]._id, user: aarav._id, status: "registered" },
    { event: events[0]._id, user: maya._id, status: "registered" },
    { event: events[1]._id, user: aarav._id, status: "registered" },
    { event: events[2]._id, user: rohan._id, status: "registered" },
  ]);

  const posts = await Post.insertMany([
    {
      author: aarav._id,
      title: "Weekly DSA Study Circle — Graph Algorithms & DP Practice",
      content:
        "We are running a peer-led problem solving session every Wednesday at 5 PM in Library Room 204. Bring your laptop and check out the newly uploaded Graph & DP PDF in the Notes Library beforehand!",
      subject: "Data Structures & Algorithms",
      tags: ["dsa", "study-group", "graphs"],
      likes: [maya._id, rohan._id],
      likesCount: 2,
      commentsCount: 2,
      isPinned: true,
    },
    {
      author: maya._id,
      title: "Tips for Acing DBMS Midterm Normalization Questions",
      content:
        "Focus on finding candidate keys systematically using attribute closure (X+) before checking 3NF vs BCNF violations. I also uploaded a solved question bank in the Notes Library under Exam Prep.",
      subject: "Database Systems",
      tags: ["dbms", "midterms", "bcnf"],
      likes: [aarav._id],
      likesCount: 1,
      commentsCount: 1,
      isPinned: false,
    },
    {
      author: rohan._id,
      title: "Looking for 2 Frontend/ML Teammates for CampusHack 2026",
      content:
        "Hey everyone! I'm working on a smart campus energy & lab occupancy tracker using IoT sensors and forecasting. Looking for two teammates comfortable with React/Next.js or Python.",
      subject: "Placements & Internships",
      tags: ["hackathon", "team-up", "iot"],
      likes: [aarav._id, maya._id],
      likesCount: 2,
      commentsCount: 0,
      isPinned: false,
    },
  ]);

  await Comment.insertMany([
    {
      post: posts[0]._id,
      author: maya._id,
      content:
        "Count me in! Could we spend 20 minutes on Bellman-Ford negative cycle detection?",
    },
    {
      post: posts[0]._id,
      author: rohan._id,
      content:
        "Awesome initiative Aarav. Sharing this with the 4th semester ECE batch too.",
    },
    {
      post: posts[1]._id,
      author: aarav._id,
      content:
        "The attribute closure checklist in your PDF saved me so much time during revision. Thanks Maya!",
    },
  ]);

  const chat = await Chat.create({
    user: aarav._id,
    title: "Dynamic Programming Memoization vs Tabulation",
    subject: "Data Structures & Algorithms",
    mode: "demo",
    messageCount: 2,
    lastMessageAt: now,
  });

  await ChatMessage.insertMany([
    {
      chat: chat._id,
      user: aarav._id,
      role: "user",
      content:
        "When should I prefer bottom-up tabulation over top-down memoization in exams?",
      isDemo: false,
    },
    {
      chat: chat._id,
      user: aarav._id,
      role: "assistant",
      content:
        "Prefer **bottom-up tabulation** when you want to avoid recursion stack overflow on large inputs (`n > 10^4`) or optimize space from `O(n*W)` down to `O(W)`. Prefer **top-down memoization** when only a sparse subset of states is reachable or the recurrence transitions are irregular.",
      isDemo: true,
      aiModel: "demo-fallback",
    },
  ]);

  await Report.create({
    reporter: rohan._id,
    targetType: "post",
    targetId: posts[2]._id,
    reason: "Other",
    details: "Sample moderation queue item: verify hackathon team-up category tagging.",
    status: "pending",
  });

  return {
    skipped: false,
    counts: {
      users: users.length,
      notes: notes.length,
      events: events.length,
      posts: posts.length,
    },
  };
}
