import OpenAI from "openai";

export class AIConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AIConfigError";
  }
}

export function isOpenAIConfigured(): boolean {
  const key = process.env.OPENAI_API_KEY?.trim();
  return Boolean(key && key.length > 10 && !key.startsWith("your-"));
}

export interface HistoryTurn {
  role: "user" | "assistant";
  content: string;
}

export interface DoubtSolverResponse {
  answer: string;
  isDemo: boolean;
  model: string;
  configured: boolean;
}

const SYSTEM_PROMPT = `You are CampusConnect AI Tutor, an academic study assistant for university students.
Your job:
- Give clear, structured, accurate academic explanations.
- Use step-by-step reasoning for math, algorithms, systems, and engineering concepts.
- When explaining code, provide clean, well-commented snippets in fenced markdown code blocks and analyze time/space complexity when relevant.
- Point out common exam pitfalls and summarize key takeaways at the end.
- Keep tone encouraging, concise, and university-level.`;

function buildDemoAnswer(question: string, subject: string): string {
  const q = question.toLowerCase();

  if (q.includes("dynamic programming") || q.includes("knapsack") || q.includes("fibonacci")) {
    return `> **Demo Mode Notice:** \`OPENAI_API_KEY\` is not configured on the server, so this is a **clearly labelled sample response** demonstrating how CampusConnect formats academic & code explanations.

### Dynamic Programming: Memoization vs. Tabulation (${subject})

**Dynamic Programming (DP)** optimizes recursive problems that exhibit **overlapping subproblems** and **optimal substructure**.

1. **Memoization (Top-Down)** — Start from the original problem and cache subproblem results recursively.
2. **Tabulation (Bottom-Up)** — Fill an iterative DP table from base cases up to \`n\`.

\`\`\`ts
// Bottom-up 0/1 Knapsack in TypeScript (O(n * W) time, O(W) space)
export function knapsack(weights: number[], values: number[], capacity: number): number {
  const dp = new Array(capacity + 1).fill(0);
  for (let i = 0; i < weights.length; i++) {
    for (let w = capacity; w >= weights[i]; w--) {
      dp[w] = Math.max(dp[w], dp[w - weights[i]] + values[i]);
    }
  }
  return dp[capacity];
}
\`\`\`

**Key Exam Takeaway:** Use reverse iteration over \`capacity\` in 1D 0/1 Knapsack so each item is counted at most once.`;
  }

  if (q.includes("normal") || q.includes("1nf") || q.includes("bcnf") || q.includes("sql") || q.includes("database")) {
    return `> **Demo Mode Notice:** \`OPENAI_API_KEY\` is not configured on the server, so this is a **clearly labelled sample response**.

### Database Normalization Guide (${subject})

- **1NF (First Normal Form):** Atomic column values, no repeating groups.
- **2NF (Second Normal Form):** In 1NF + no partial dependency of non-key attributes on a composite primary key.
- **3NF (Third Normal Form):** In 2NF + no transitive dependencies (\`A -> B -> C\` where \`B\` is non-prime).
- **BCNF (Boyce-Codd Normal Form):** For every non-trivial functional dependency \`X -> Y\`, \`X\` must be a superkey.

\`\`\`sql
-- Example Normalized Student Enrollment Schema
CREATE TABLE Students (student_id INT PRIMARY KEY, name VARCHAR(80), dept_id INT);
CREATE TABLE Courses (course_id INT PRIMARY KEY, title VARCHAR(100), credits INT);
CREATE TABLE Enrollments (
  student_id INT REFERENCES Students(student_id),
  course_id INT REFERENCES Courses(course_id),
  semester INT NOT NULL,
  PRIMARY KEY (student_id, course_id)
);
\`\`\``;
  }

  if (q.includes("promise") || q.includes("async") || q.includes("javascript") || q.includes("typescript") || q.includes("tcp")) {
    return `> **Demo Mode Notice:** \`OPENAI_API_KEY\` is not configured on the server, so this is a **clearly labelled sample response**.

### Concept & Code Breakdown (${subject})

When working with concurrent async operations in JavaScript/TypeScript:

- \`Promise.all(tasks)\` **fails fast**: if any promise rejects, the entire call immediately rejects.
- \`Promise.allSettled(tasks)\` **waits for every promise** and returns an array of \`{ status: "fulfilled" | "rejected" }\` objects.

\`\`\`ts
const results = await Promise.allSettled([
  fetch("/api/notes"),
  fetch("/api/events"),
]);

for (const res of results) {
  if (res.status === "fulfilled") {
    console.log("Loaded:", res.value.status);
  } else {
    console.warn("Handled error without crashing:", res.reason);
  }
}
\`\`\`

Configure \`OPENAI_API_KEY\` in \`.env.local\` to ask any live custom question across your courses.`;
  }

  return `> **Demo Mode Notice:** \`OPENAI_API_KEY\` is not configured on the server. This is a **sample Demo Mode response** (not a live OpenAI completion).

### Study Breakdown for "${question.slice(0, 90)}" (${subject})

1. **Core Principle:** Break the topic into definitions, invariants, and boundary conditions.
2. **Structured Approach:**
   - Identify the input constraints and expected output/theorem.
   - Trace a small concrete example step-by-step before generalizing.
   - Verify edge cases (empty inputs, limits, or failure states).
3. **Next Step:** Add your \`OPENAI_API_KEY\` in \`.env.local\` to unlock live, context-aware answers powered by OpenAI.`;
}

export async function generateDoubtAnswer(params: {
  question: string;
  subject: string;
  history?: HistoryTurn[];
  allowDemoFallback?: boolean;
}): Promise<DoubtSolverResponse> {
  const { question, subject, history = [], allowDemoFallback = true } = params;

  if (!isOpenAIConfigured()) {
    if (!allowDemoFallback) {
      throw new AIConfigError(
        "OPENAI_API_KEY is not configured. Add OPENAI_API_KEY to .env.local or enable Demo Mode."
      );
    }
    return {
      answer: buildDemoAnswer(question, subject),
      isDemo: true,
      model: "demo-fallback",
      configured: false,
    };
  }

  const modelName = process.env.OPENAI_MODEL?.trim() || "gpt-4o-mini";
  const client = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY!.trim(),
  });

  const messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[] = [
    {
      role: "system",
      content: `${SYSTEM_PROMPT}\nCurrent academic subject context: ${subject}.`,
    },
    ...history.slice(-10).map((turn) => ({
      role: turn.role,
      content: turn.content,
    })),
    {
      role: "user",
      content: question,
    },
  ];

  const completion = await client.chat.completions.create({
    model: modelName,
    messages,
    temperature: 0.4,
    max_tokens: 1200,
  });

  const answer =
    completion.choices[0]?.message?.content?.trim() ||
    "I could not generate an answer for that question. Please try rephrasing it.";

  return {
    answer,
    isDemo: false,
    model: modelName,
    configured: true,
  };
}
