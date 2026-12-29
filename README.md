<div align="center">

<img src="public/images/readme-banner.svg" alt="CampusConnect Banner" width="100%" />

<br />
<br />

<img src="public/logo/campusconnect-logo.svg" alt="CampusConnect Logo" height="44" />

<h3>A Full-Stack University Knowledge, AI Doubt-Solving & Campus Collaboration Platform</h3>

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://campus-connect-dusky-beta.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.x-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_9-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![OpenAI](https://img.shields.io/badge/OpenAI-Doubt_Solver-412991?style=for-the-badge&logo=openai&logoColor=white)](https://openai.com/)
[![Cloudinary](https://img.shields.io/badge/Cloudinary-PDF_Storage-3448C5?style=for-the-badge&logo=cloudinary&logoColor=white)](https://cloudinary.com/)
[![Vitest](https://img.shields.io/badge/Vitest-16_Passing-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-4F46E5?style=for-the-badge)](LICENSE)

</div>

---

## Live Demo

- **Live Website:** https://campus-connect-dusky-beta.vercel.app
- **Deployment Status:** Deployed on Vercel Production (`main` branch)

---

## 1. Project Overview

**CampusConnect** is a full-stack university SaaS platform built from the ground up with **Next.js App Router**, **TypeScript**, **Tailwind CSS**, and **MongoDB**. It unifies four essential student workflows into a single responsive web workspace:

- **Notes Sharing Library** with server-validated PDF uploads to Cloudinary, search/filtering, likes, bookmarks, and download tracking.
- **AI Academic Doubt Solver** powered by OpenAI with persistent chat history, code-block explanations, suggested prompts, and an explicitly labelled Demo Mode fallback when `OPENAI_API_KEY` is not set.
- **Campus Events Hub** featuring event discovery, capacity tracking, and duplicate-safe registration/cancellation.
- **Student Community & Admin Moderation** supporting subject-based discussions, threaded comments, content reporting, and a role-protected Admin Dashboard.

**Developer:** Prashant Kumar | **Support Email:** [developer.prashant.kumar@gmail.com](mailto:developer.prashant.kumar@gmail.com) | **Support Phone:** [+91 8102985206](tel:+918102985206)

---

## 2. Problem Statement

University students routinely juggle fragmented tools for academic collaboration:
- Lecture PDFs and exam cheat sheets get buried in unsearchable messaging groups.
- Students lack an integrated, subject-aware academic tutor for late-night debugging and concept clarification.
- Campus workshops, hackathons, and placement drives suffer from scattered registration links and poor capacity tracking.
- Peer Q&A channels rarely offer structured moderation, content reporting, or department/semester filtering.

---

## 3. Project Objectives

1. **Centralize academic resources** in a searchable, semester- and department-organized PDF Notes Library.
2. **Accelerate independent learning** with a secure server-side AI Doubt Solver supporting multi-turn conversation history.
3. **Streamline campus event participation** with one-click registration, cancellation, and atomic capacity guards.
4. **Foster safe peer collaboration** through subject-tagged community threads, public student profiles, and admin moderation tools.
5. **Enforce production security practices** including bcrypt password hashing, `httpOnly` JWT sessions, Zod validation, server-side file inspection, and sliding-window rate limiting.

---

## 4. Key Features

### Authentication & Profiles
- Student registration with college, department, course, semester, and optional enrollment ID
- Secure sign-in/sign-out using `httpOnly` `HS256` JWT cookies (`jose`) and `bcryptjs` hashing
- Route protection via Next.js 16 `src/proxy.ts` + server-side `requireUser()` / `requireAdmin()` guards
- Editable student profile with avatar URL/preset support and public student profile pages (`/profile/[id]`)
- Account settings for Dark/Light/System theme, persisted notification preferences, and password updates

### Notes Sharing Module
- Upload `.pdf` files up to 10 MB with **server-side magic-byte (`%PDF-`), MIME, extension, and size validation**
- Cloudinary cloud storage integration (`resource_type: "raw"`)
- Search and filter by keyword, subject, semester, category, bookmarks, or own uploads
- Like, bookmark, download counter tracking, owner deletion, and content reporting

### AI Doubt Solver
- Split-pane academic chat workspace with persistent conversation history
- New Chat, Clear Chat, Delete Chat, Subject Context selector, and Suggested Academic Prompts
- Safe formatted rendering for headings, inline code, and fenced code blocks with one-click copy
- Honest fallback behavior: when `OPENAI_API_KEY` is missing, displays a clear configuration notice and optionally serves clearly labelled **Demo Mode** sample responses

### Campus Events
- Browse Upcoming, All, or My Registered events with category filters and search
- View detailed event modal with venue, date/time, organizer, and remaining capacity
- One-click registration & cancellation with compound unique index (`{ event, user }`) preventing duplicate registrations

### Student Community & Admin Dashboard
- Create, edit, and delete discussion posts with subject categories and tags
- Like posts, add/delete threaded comments, and report inappropriate posts/comments/notes
- Role-protected Admin Dashboard (`/admin`) with live KPIs, student suspension controls, notes approval/hiding, full Event CRUD, post pinning, and report resolution

---

## 5. Technology Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js 16.5 (App Router, Turbopack, Proxy) |
| **Language** | TypeScript 5 (Strict Mode) |
| **Styling & UI** | Tailwind CSS 4, shadcn/ui-style Radix Primitives, Lucide Icons, `next-themes` |
| **Database & ODM** | MongoDB Atlas / MongoDB with Mongoose 9 |
| **Authentication** | `jose` (JWT `httpOnly` cookies) + `bcryptjs` |
| **Validation** | Zod 4 |
| **AI Integration** | OpenAI SDK (`gpt-4o-mini` configurable) |
| **File Storage** | Cloudinary (`v2` SDK) |
| **Testing** | Vitest + `mongodb-memory-server` |

---

## 6. Application Screenshots

> Captured directly from the running CampusConnect production build (`next start`) backed by a seeded MongoDB instance.

### Landing Page
![CampusConnect Landing Page](public/screenshots/landing.png)

### Student Dashboard
![CampusConnect Student Dashboard](public/screenshots/dashboard.png)

### Notes Library
![CampusConnect Notes Library](public/screenshots/notes-library.png)

### AI Doubt Solver
![CampusConnect AI Doubt Solver](public/screenshots/ai-assistant.png)

### Campus Events
![CampusConnect Events Page](public/screenshots/events.png)

### Student Community & Admin Console
| Student Community | Admin Dashboard |
| :---: | :---: |
| ![Student Community](public/screenshots/community.png) | ![Admin Dashboard](public/screenshots/admin-dashboard.png) |

---

## 7. Architecture Overview

```mermaid
flowchart LR
    Client["Next.js App Router UI\n(React 19 + Tailwind CSS + Radix)"]
    Proxy["src/proxy.ts\nRoute & Role Guard"]
    API["Next.js Route Handlers\n(/api/* + Zod + Rate Limiter)"]
    Auth["Auth Service\n(jose JWT + bcryptjs)"]
    DB[("MongoDB Atlas\n10 Mongoose Models")]
    Cloud[("Cloudinary\nPDF & Asset Storage")]
    OpenAI["OpenAI API\n(or Labelled Demo Fallback)"]

    Client --> Proxy --> API
    API --> Auth
    API --> DB
    API --> Cloud
    API --> OpenAI
```

---

## 8. Folder Structure

```text
CampusConnect/
├── public/
│   ├── images/              # Event cover SVGs & README banner
│   ├── logo/                # CampusConnect brand SVG logo
│   └── screenshots/         # Real captured application screenshots
├── src/
│   ├── __tests__/           # Automated Vitest unit & DB integration tests
│   ├── app/
│   │   ├── (auth)/login/    # Student & Admin sign-in page
│   │   ├── (auth)/register/ # Student registration page
│   │   ├── admin/           # Role-protected Admin Dashboard
│   │   ├── api/             # RESTful Next.js Route Handlers
│   │   ├── community/       # Student Community discussions
│   │   ├── dashboard/       # Authenticated Student Dashboard
│   │   ├── doubts/          # AI Doubt Solver workspace
│   │   ├── events/          # Campus Events hub
│   │   ├── notes/           # Notes Library & /notes/upload
│   │   ├── profile/         # Own profile & /profile/[id] public view
│   │   ├── settings/        # Theme, preferences, password & health
│   │   ├── globals.css
│   │   ├── layout.tsx
│   │   ├── not-found.tsx    # Branded 404 page
│   │   └── page.tsx         # Landing page
│   ├── components/
│   │   ├── layout/          # Navbar, Footer, AppShell, BrandLogo, ThemeToggle
│   │   ├── ui/              # Reusable shadcn/ui-style Radix primitives
│   │   ├── auth-provider.tsx
│   │   └── theme-provider.tsx
│   ├── lib/                 # db, auth, ai, cloudinary, validations, rate-limit, seed
│   ├── models/              # 10 Mongoose schemas & indexes
│   ├── types/               # Shared TypeScript DTO interfaces
│   ├── utils/               # Domain constants & limits
│   └── proxy.ts             # Next.js 16 route protection proxy
├── .env.example
├── .gitignore
├── next.config.ts
├── package.json
└── vitest.config.mts
```

---

## 9. Database Models Overview

| Model | Key Fields & Relationships | Indexes |
| :--- | :--- | :--- |
| `User` | `name`, `email`, `passwordHash` (`select: false`), `role`, `college`, `department`, `course`, `semester`, `isSuspended`, `preferences` | Unique `email`, `{ department, semester }`, text search |
| `Note` | `title`, `description`, `subject`, `semester`, `department`, `category`, `fileUrl`, `filePublicId`, `uploader` -> `User`, `likes`, `downloads`, `isApproved` | Text index, `{ subject, semester, category, isApproved }` |
| `Bookmark` | `user` -> `User`, `note` -> `Note` | Compound unique `{ user, note }` |
| `Event` | `title`, `description`, `category`, `date`, `time`, `venue`, `organizerName`, `maxParticipants`, `registrationsCount`, `createdBy` -> `User` | `{ date }`, `{ category, date }`, text search |
| `EventRegistration` | `event` -> `Event`, `user` -> `User`, `status` (`registered` \| `cancelled`) | Compound unique `{ event, user }` |
| `Post` | `author` -> `User`, `title`, `content`, `subject`, `tags`, `likes`, `commentsCount`, `isPinned`, `isHidden` | Text index, `{ subject, isHidden, createdAt }` |
| `Comment` | `post` -> `Post`, `author` -> `User`, `content`, `isHidden` | `{ post, createdAt }` |
| `Chat` | `user` -> `User`, `title`, `subject`, `mode` (`openai` \| `demo`), `messageCount`, `lastMessageAt` | `{ user, lastMessageAt }` |
| `ChatMessage` | `chat` -> `Chat`, `user` -> `User`, `role`, `content`, `isDemo`, `aiModel` | `{ chat, createdAt }` |
| `Report` | `reporter` -> `User`, `targetType`, `targetId`, `reason`, `status`, `reviewedBy` -> `User` | `{ status, createdAt }`, `{ targetType, targetId }` |

---

## 10. Installation & Setup

### Prerequisites
- **Node.js** 20.9+ (tested on Node 25.2.1)
- **npm** 10+
- **MongoDB Atlas** cluster (or local MongoDB instance)
- Optional: **OpenAI API Key** (for live AI answers) and **Cloudinary** credentials (for live PDF uploads)

### Installation

```bash
git clone https://github.com/<your-username>/campus-connect.git
cd campus-connect
npm install
```

### Environment Variables

Copy `.env.example` to `.env.local` and configure your credentials:

```bash
cp .env.example .env.local
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `MONGODB_URI` | Yes | MongoDB Atlas or local connection URI |
| `JWT_SECRET` | Yes | Strong secret (minimum 16+ characters, 64 chars recommended) |
| `NEXT_PUBLIC_APP_URL` | Yes | Base URL (e.g. `http://localhost:3000`) |
| `OPENAI_API_KEY` | Optional | Enables live OpenAI responses in `/doubts` (otherwise clearly labelled Demo Mode) |
| `OPENAI_MODEL` | Optional | Defaults to `gpt-4o-mini` |
| `CLOUDINARY_CLOUD_NAME` | For Uploads | Cloudinary cloud name for PDF uploads |
| `CLOUDINARY_API_KEY` | For Uploads | Cloudinary API key |
| `CLOUDINARY_API_SECRET` | For Uploads | Cloudinary API secret |

---

## 11. Local Development & Seed Data

Seed realistic demonstration data (admin account, 3 students, 5 sample notes, 4 events, 3 community posts, comments, AI chat, and sample moderation report):

```bash
npm run seed
# Or wipe and re-seed:
npx tsx src/lib/seed.ts --reset
```

Start the local development server:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser.

**Seeded Credentials (for local testing only):**
- **Student:** `aarav.sharma@campusconnect.edu` / `Student@2026`
- **Admin:** `admin@campusconnect.edu` / `Admin@Campus2026`

---

## 12. Testing & Production Build

```bash
# TypeScript static check
npm run typecheck

# ESLint check
npm run lint

# Automated unit & MongoDB integration tests (Vitest + mongodb-memory-server)
npm test

# Production build & local start
npm run build
npm start
```

---

## 13. API Documentation Overview

| Group | Endpoints |
| :--- | :--- |
| **Health** | `GET /api/health` |
| **Auth** | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| **Profile & Users** | `GET /api/users/[id]`, `PATCH /api/profile`, `PATCH /api/profile/preferences`, `PATCH /api/profile/password` |
| **Dashboard** | `GET /api/dashboard` |
| **Notes** | `GET/POST /api/notes`, `GET/DELETE /api/notes/[id]`, `POST /api/notes/[id]/like`, `POST /api/notes/[id]/bookmark`, `POST /api/notes/[id]/download`, `GET /api/notes/sample/[slug]` |
| **AI Doubt Solver** | `GET /api/doubts/status`, `GET/POST /api/doubts/chats`, `GET/DELETE /api/doubts/chats/[id]`, `POST /api/doubts/ask` |
| **Events** | `GET/POST /api/events`, `GET/PATCH/DELETE /api/events/[id]`, `POST/DELETE /api/events/[id]/register` |
| **Community & Reports** | `GET/POST /api/posts`, `GET/PATCH/DELETE /api/posts/[id]`, `POST /api/posts/[id]/like`, `POST /api/posts/[id]/comments`, `DELETE /api/posts/[id]/comments/[commentId]`, `POST /api/reports` |
| **Admin** | `GET /api/admin/overview`, `PATCH /api/admin/users/[id]`, `PATCH /api/admin/notes/[id]`, `PATCH /api/admin/reports/[id]` |

---

## 14. Security Considerations

- **Password Security:** Passwords hashed via `bcryptjs` (12 salt rounds); `passwordHash` uses `select: false` and is stripped from all serializers.
- **Session Security:** Signed `HS256` JWT stored in `httpOnly`, `SameSite=Lax` cookies; suspended users are blocked on login and re-checked in `getCurrentUser()`.
- **Role-Based Access Control:** Admin endpoints and pages enforce `requireAdmin()` server-side; registration always forces `role: "student"`.
- **Upload Validation:** Server inspects `.pdf` extension, `application/pdf` MIME type, `10 MB` limit, and `%PDF-` magic header before sending buffers to Cloudinary.
- **Rate Limiting:** Sliding-window limits applied to login, registration, uploads, AI queries, posts, comments, and reports.
- **Safe Rendering & Secrets:** No `dangerouslySetInnerHTML`, no frontend API keys, and `.env*` excluded via `.gitignore` (tracking only `.env.example`).

---

## 15. Future Improvements

- Real-time notifications via WebSockets / Server-Sent Events
- Study group video rooms & collaborative whiteboards
- Full-text PDF content indexing & semantic note search
- Automated email reminders via Resend / Nodemailer for registered campus events

---

## 16. Author, Support & License

- **Project:** CampusConnect — Student Community Platform
- **Developer:** Prashant Kumar
- **Support Email:** [developer.prashant.kumar@gmail.com](mailto:developer.prashant.kumar@gmail.com)
- **Support Phone:** [+91 8102985206](tel:+918102985206)
- **Repository:** https://github.com/prashantkumardeveloper/campus-connect
- **License:** Released under the [MIT License](LICENSE).
