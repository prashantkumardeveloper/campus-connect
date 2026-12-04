import { afterEach, describe, expect, it } from "vitest";
import { validatePdfUpload } from "@/lib/validations";
import {
  AIConfigError,
  generateDoubtAnswer,
  isOpenAIConfigured,
} from "@/lib/ai";
import { MAX_PDF_SIZE_BYTES } from "@/utils/constants";

describe("Server-side File Upload Validation", () => {
  it("rejects null files", async () => {
    const res = await validatePdfUpload(null);
    expect(res.valid).toBe(false);
  });

  it("rejects non-pdf extensions", async () => {
    const file = new File(["%PDF-1.4\nhello"], "notes.exe", {
      type: "application/pdf",
    });
    const res = await validatePdfUpload(file);
    expect(res.valid).toBe(false);
    expect(res.error).toContain(".pdf");
  });

  it("rejects files spoofing .pdf extension without %PDF- magic header", async () => {
    const file = new File(["<html>not a pdf</html>"], "fake.pdf", {
      type: "application/pdf",
    });
    const res = await validatePdfUpload(file);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("valid PDF");
  });

  it("rejects oversized PDFs exceeding 10 MB", async () => {
    const bigBuffer = new Uint8Array(MAX_PDF_SIZE_BYTES + 10);
    bigBuffer.set(Buffer.from("%PDF-1.4\n"));
    const file = new File([bigBuffer], "huge.pdf", {
      type: "application/pdf",
    });
    const res = await validatePdfUpload(file);
    expect(res.valid).toBe(false);
    expect(res.error).toContain("10 MB");
  });

  it("accepts a valid PDF buffer", async () => {
    const validPdf = new File(["%PDF-1.4\n1 0 obj\n<<>>\nendobj\n%%EOF"], "lecture1.pdf", {
      type: "application/pdf",
    });
    const res = await validatePdfUpload(validPdf);
    expect(res.valid).toBe(true);
    expect(res.buffer).toBeDefined();
  });
});

describe("AI Doubt Solver Configuration & Demo Fallback", () => {
  const originalKey = process.env.OPENAI_API_KEY;

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.OPENAI_API_KEY;
    } else {
      process.env.OPENAI_API_KEY = originalKey;
    }
  });

  it("detects unconfigured OPENAI_API_KEY and returns clearly labelled Demo Mode response when enabled", async () => {
    delete process.env.OPENAI_API_KEY;
    expect(isOpenAIConfigured()).toBe(false);

    const res = await generateDoubtAnswer({
      question: "Explain Dynamic Programming memoization vs tabulation",
      subject: "Data Structures & Algorithms",
      allowDemoFallback: true,
    });

    expect(res.configured).toBe(false);
    expect(res.isDemo).toBe(true);
    expect(res.model).toBe("demo-fallback");
    expect(res.answer).toContain("Demo Mode Notice");
  });

  it("throws AIConfigError when OPENAI_API_KEY is missing and demo fallback is disabled", async () => {
    delete process.env.OPENAI_API_KEY;
    await expect(
      generateDoubtAnswer({
        question: "What is BCNF?",
        subject: "Database Systems",
        allowDemoFallback: false,
      })
    ).rejects.toThrow(AIConfigError);
  });
});
