import { NextResponse } from "next/server";

const SAMPLE_NOTE_TITLES: Record<string, { title: string; subject: string }> = {
  "dsa-graphs-dp": {
    title: "Dynamic Programming and Graph Algorithms Complete Guide",
    subject: "Data Structures & Algorithms",
  },
  "os-scheduling-paging": {
    title: "Operating Systems Deadlocks, Paging & Scheduling Cheat Sheet",
    subject: "Operating Systems",
  },
  "dbms-normalization": {
    title: "Database Management Systems Normalization & Transactions",
    subject: "Database Systems",
  },
  "dsp-lab-manual": {
    title: "Digital Signal Processing & Fourier Transform Lab Manual",
    subject: "Digital Signal Processing",
  },
  "ml-math-foundations": {
    title: "Machine Learning Mathematical Foundations Reference",
    subject: "AI & Machine Learning",
  },
};

function buildSimplePdf(title: string, subject: string): Buffer {
  const safeTitle = title.replace(/[()\\]/g, "");
  const safeSubject = subject.replace(/[()\\]/g, "");

  const streamContent = [
    "BT",
    "/F1 18 Tf",
    "50 750 Td",
    "(CampusConnect Demo Academic Note) Tj",
    "/F1 13 Tf",
    "0 -32 Td",
    `(${safeTitle}) Tj`,
    "0 -22 Td",
    `(Subject: ${safeSubject}) Tj`,
    "0 -32 Td",
    "(Note: This is a demonstration sample PDF generated for seeded CampusConnect records.) Tj",
    "0 -20 Td",
    "(Upload real student PDFs via /notes/upload using Cloudinary storage.) Tj",
    "ET",
  ].join("\n");

  const objects = [
    "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
    "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
    "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n",
    `4 0 obj\n<< /Length ${Buffer.byteLength(streamContent, "utf8")} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, "utf8");
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;
  const info = SAMPLE_NOTE_TITLES[slug] ?? {
    title: "CampusConnect Sample Study Note",
    subject: "General Studies",
  };
  const buffer = buildSimplePdf(info.title, info.subject);

  return new NextResponse(new Uint8Array(buffer), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${slug}.pdf"`,
      "Content-Length": String(buffer.length),
    },
  });
}
