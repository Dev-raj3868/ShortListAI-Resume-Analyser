// Client-only resume text extraction for PDF and DOCX.

export const MAX_RESUME_BYTES = 10 * 1024 * 1024; // 10MB

export class ResumeParseError extends Error {
  hint?: string;
  constructor(message: string, hint?: string) {
    super(message);
    this.name = "ResumeParseError";
    this.hint = hint;
  }
}

export async function extractTextFromFile(file: File): Promise<string> {
  const name = file.name.toLowerCase();
  if (file.size > MAX_RESUME_BYTES) {
    throw new ResumeParseError(
      "File is larger than 10MB.",
      "Compress your resume or remove embedded images, then try again.",
    );
  }
  if (file.size === 0) {
    throw new ResumeParseError("File is empty.", "Re-export your resume and try again.");
  }

  try {
    if (name.endsWith(".pdf")) return await extractPdf(file);
    if (name.endsWith(".docx")) return await extractDocx(file);
    if (name.endsWith(".txt")) return await file.text();
  } catch (e) {
    if (e instanceof ResumeParseError) throw e;
    const msg = e instanceof Error ? e.message : "Unknown error";
    throw new ResumeParseError(
      `We couldn't read this ${name.split(".").pop()?.toUpperCase()} file.`,
      `Details: ${msg}. Try saving as a fresh PDF or DOCX and re-upload.`,
    );
  }

  throw new ResumeParseError(
    "Unsupported file type.",
    "Upload a PDF or DOCX (max 10MB). Scanned image PDFs aren't supported yet.",
  );
}

async function extractPdf(file: File): Promise<string> {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

  const buf = await file.arrayBuffer();
  const doc = await pdfjs.getDocument({ data: buf }).promise;
  let out = "";
  for (let i = 1; i <= doc.numPages; i++) {
    const page = await doc.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items.map((it: unknown) => {
      const item = it as { str?: string };
      return item.str ?? "";
    });
    out += strings.join(" ") + "\n";
  }
  const text = out.trim();
  if (text.length < 50) {
    throw new ResumeParseError(
      "This PDF appears to be a scan or image.",
      "We couldn't extract text. Export your resume from Word/Docs as a text-based PDF and try again.",
    );
  }
  return text;
}

async function extractDocx(file: File): Promise<string> {
  const mammoth = (await import("mammoth")) as unknown as {
    extractRawText: (input: { arrayBuffer: ArrayBuffer }) => Promise<{ value: string }>;
  };
  const buf = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: buf });
  const text = (result.value ?? "").trim();
  if (text.length < 50) {
    throw new ResumeParseError(
      "We couldn't extract enough text from this DOCX.",
      "Make sure your resume isn't empty or password-protected, then re-upload.",
    );
  }
  return text;
}
