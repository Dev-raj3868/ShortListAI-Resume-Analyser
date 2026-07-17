import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestHost } from "@tanstack/react-start/server";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-2.5-flash";

function assertSameOrigin(): void {
  const host = getRequestHost();
  const source = getRequestHeader("origin") ?? getRequestHeader("referer");
  if (!source || !host) throw new Error("Forbidden");
  try {
    const url = new URL(source);
    if (url.host !== host) throw new Error("Forbidden");
  } catch {
    throw new Error("Forbidden");
  }
}

function callerId(): string {
  const raw =
    getRequestHeader("cf-connecting-ip") ??
    getRequestHeader("x-real-ip") ??
    getRequestHeader("x-forwarded-for") ??
    "";
  return String(raw).split(",")[0]?.trim() || "anonymous";
}

async function limit(endpoint: string, max: number, windowSeconds: number): Promise<void> {
  const { enforceRateLimit } = await import("./rate-limit.server");
  await enforceRateLimit(callerId(), endpoint, max, windowSeconds);
}

async function callAI(messages: Array<{ role: string; content: string }>, jsonMode = false): Promise<string> {
  const apiKey = process.env.LOVABLE_API_KEY;
  if (!apiKey) {
    console.error("LOVABLE_API_KEY is not set");
    throw new Error("AI is temporarily unavailable. Please try again later.");
  }
  const body: Record<string, unknown> = { model: MODEL, messages };
  if (jsonMode) body.response_format = { type: "json_object" };
  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${apiKey}` },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    console.error(`AI Gateway error ${res.status}: ${text}`);
    if (res.status === 429) throw new Error("Too many requests. Please wait a moment and try again.");
    throw new Error("AI generation failed. Please try again later.");
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? "";
}

export type CoverLetterInput = {
  source: "upload" | "builder" | "scratch";
  resumeText?: string;
  candidate: {
    name: string;
    email: string;
    phone: string;
    location?: string;
    linkedin?: string;
  };
  job: {
    title: string;
    company: string;
    hiringManager?: string;
    companyLocation?: string;
    description: string;
  };
  tone: "Professional" | "Friendly" | "Enthusiastic" | "Formal" | "Confident";
  experienceLevel: string;
  length: "Short (1-2 Paragraphs)" | "Medium (3-4 Paragraphs)" | "Long (5+ Paragraphs)";
  skills: string[];
  language: string;
};

export type CoverLetterResult = {
  body: string;
  scores: {
    overall: number;
    keywordMatch: number;
    personalization: number;
    tone: number;
    recruiterAppeal: number;
  };
  matchedKeywords: string[];
  missingKeywords: string[];
  suggestions: Array<{ id: string; title: string; description: string; badge?: string }>;
};

export const generateCoverLetter = createServerFn({ method: "POST" })
  .inputValidator((data: CoverLetterInput) => {
    if (!data?.job?.title || !data?.job?.company || !data?.job?.description) throw new Error("Missing job info");
    if (data.job.description.trim().length < 40) throw new Error("Job description too short");
    return {
      ...data,
      resumeText: (data.resumeText ?? "").slice(0, 20000),
      job: { ...data.job, description: data.job.description.slice(0, 8000) },
    };
  })
  .handler(async ({ data }): Promise<CoverLetterResult> => {
    assertSameOrigin();
    await limit("cover_letter_generate", 10, 60);


    const system = `You are a senior career coach and expert cover letter writer. You write tailored, ATS-friendly, recruiter-approved cover letters that get shortlisted. Return ONLY valid JSON.`;

    const user = `Write a personalized cover letter and score it.

CANDIDATE
Name: ${data.candidate.name || "Candidate"}
Email: ${data.candidate.email || ""}
Phone: ${data.candidate.phone || ""}
Location: ${data.candidate.location || ""}
LinkedIn: ${data.candidate.linkedin || ""}

TARGET JOB
Title: ${data.job.title}
Company: ${data.job.company}
Hiring Manager: ${data.job.hiringManager || "Hiring Manager"}
Company Location: ${data.job.companyLocation || ""}

JOB DESCRIPTION
${data.job.description}

CANDIDATE BACKGROUND (from resume)
${data.resumeText || "(no resume text provided — infer from skills and level)"}

PREFERENCES
Tone: ${data.tone}
Experience Level: ${data.experienceLevel}
Length: ${data.length}
Highlight Skills: ${data.skills.join(", ") || "(none specified)"}
Language: ${data.language}

Rules:
- The body must start with "Dear ${data.job.hiringManager || "Hiring Manager"}," and end with a closing + "${data.candidate.name || "Candidate"}".
- Weave the target job keywords naturally. Quantify where possible.
- Match the requested tone and length precisely.
- Never invent employers or degrees. Use only info provided.
- Language: ${data.language}.

Return JSON:
{
  "body": "the full cover letter as plain text with \\n\\n between paragraphs",
  "scores": { "overall": 0-100, "keywordMatch": 0-100, "personalization": 0-100, "tone": 0-100, "recruiterAppeal": 0-100 },
  "matchedKeywords": ["6-10 JD keywords present in the letter"],
  "missingKeywords": ["3-6 JD keywords still missing"],
  "suggestions": [{"id":"opening","title":"Improve Opening","description":"...","badge":"New"}, ...3-4 items]
}
Return ONLY the JSON.`;

    const raw = await callAI(
      [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      true,
    );
    let cleaned = raw.trim();
    if (cleaned.startsWith("```")) cleaned = cleaned.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return JSON.parse(cleaned) as CoverLetterResult;
  });

export const rewriteCoverLetter = createServerFn({ method: "POST" })
  .inputValidator((data: { body: string; instruction: string; job: { title: string; company: string; description: string } }) => {
    if (!data?.body || !data?.instruction) throw new Error("Missing input");
    return {
      body: data.body.slice(0, 8000),
      instruction: data.instruction.slice(0, 500),
      job: { ...data.job, description: (data.job.description ?? "").slice(0, 8000) },
    };
  })
  .handler(async ({ data }): Promise<{ body: string }> => {
    assertSameOrigin();
    await limit("cover_letter_rewrite", 20, 60);
    const raw = await callAI([
      { role: "system", content: "You rewrite cover letters. Return ONLY JSON: { \"body\": \"...\" }" },
      { role: "user", content: `Rewrite the cover letter per instruction.\n\nINSTRUCTION: ${data.instruction}\n\nJOB: ${data.job.title} at ${data.job.company}\n\nJD:\n${data.job.description}\n\nCURRENT LETTER:\n${data.body}\n\nReturn JSON: {"body":"full rewritten letter"}` },
    ], true);
    let cleaned = raw.trim();
    if (cleaned.startsWith("```")) cleaned = cleaned.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return JSON.parse(cleaned) as { body: string };
  });

export type ParsedJob = {
  title: string;
  company: string;
  hiringManager: string;
  companyLocation: string;
  skills: string[];
};

export const parseJobDescription = createServerFn({ method: "POST" })
  .inputValidator((data: { text: string }) => {
    if (!data?.text || data.text.trim().length < 40) throw new Error("Paste a job description (40+ characters) first.");
    return { text: data.text.slice(0, 8000) };
  })
  .handler(async ({ data }): Promise<ParsedJob> => {
    assertSameOrigin();
    await limit("cover_letter_parse_jd", 20, 60);
    const raw = await callAI(
      [
        { role: "system", content: "You extract structured fields from job postings. Return ONLY valid JSON." },
        {
          role: "user",
          content: `Extract fields from this job posting. If a field is not present, return an empty string (or [] for skills).

JOB POSTING:
${data.text}

Return JSON with this exact shape:
{
  "title": "job title",
  "company": "company name",
  "hiringManager": "hiring manager name or empty",
  "companyLocation": "city, country or empty",
  "skills": ["8-15 concrete hard skills / tools / frameworks named or clearly implied"]
}
Return ONLY the JSON.`,
        },
      ],
      true,
    );
    let cleaned = raw.trim();
    if (cleaned.startsWith("```")) cleaned = cleaned.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned) as Partial<ParsedJob>;
    return {
      title: parsed.title ?? "",
      company: parsed.company ?? "",
      hiringManager: parsed.hiringManager ?? "",
      companyLocation: parsed.companyLocation ?? "",
      skills: Array.isArray(parsed.skills) ? parsed.skills.slice(0, 20) : [],
    };
  });

