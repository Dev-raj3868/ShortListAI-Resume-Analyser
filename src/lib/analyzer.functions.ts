import { createServerFn } from "@tanstack/react-start";
import { getRequestHeader, getRequestHost } from "@tanstack/react-start/server";

const GATEWAY_URL = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-2.5-flash";

function assertSameOrigin(): void {
  const host = getRequestHost();
  const source = getRequestHeader("origin") ?? getRequestHeader("referer");
  if (!source || !host) {
    throw new Error("Forbidden");
  }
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
    throw new Error("AI analysis is temporarily unavailable. Please try again later.");
  }

  const body: Record<string, unknown> = { model: MODEL, messages };
  if (jsonMode) body.response_format = { type: "json_object" };

  const res = await fetch(GATEWAY_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const text = await res.text();
    console.error(`AI Gateway error ${res.status}: ${text}`);
    if (res.status === 429) {
      throw new Error("Too many requests. Please wait a moment and try again.");
    }
    throw new Error("AI analysis failed. Please try again later.");
  }
  const data = (await res.json()) as { choices?: Array<{ message?: { content?: string } }> };
  return data.choices?.[0]?.message?.content ?? "";
}

export type AnalysisResult = {
  atsScore: number;
  atsExplanation: string;
  skillsMatch: Array<{ skill: string; present: boolean; mentions: number }>;
  missingKeywords: string[];
  weakKeywords: Array<{ keyword: string; mentions: number; recommendation: string }>;
  vulnerabilities: Array<{ issue: string; severity: "Critical" | "Medium" | "Low"; explanation: string }>;
  recruiterVerdict: {
    shortlisted: boolean;
    confidence: number;
    reason: string;
  };
  rewrites: Array<{ before: string; after: string; reason: string }>;
};

export const analyzeResume = createServerFn({ method: "POST" })
  .inputValidator((data: { resume: string; jobDescription: string }) => {
    if (!data?.resume || !data?.jobDescription) throw new Error("Missing input");
    return {
      resume: data.resume.slice(0, 25000),
      jobDescription: data.jobDescription.slice(0, 10000),
    };
  })
  .handler(async ({ data }): Promise<AnalysisResult> => {
    assertSameOrigin();
    await limit("analyzer_analyze", 6, 60);
    const system = `You are an elite ATS resume analyzer and senior tech recruiter. You return ONLY valid JSON matching the exact schema requested. Be honest, specific, and brutal where needed — your job is to maximize the candidate's shortlist probability.`;

    const user = `Analyze this resume against the job description.

=== JOB DESCRIPTION ===
${data.jobDescription}

=== RESUME ===
${data.resume}

Return JSON with this exact shape:
{
  "atsScore": number 0-100,
  "atsExplanation": "1-2 sentence summary of ATS readiness",
  "skillsMatch": [{"skill": "string from JD", "present": boolean, "mentions": number}],
  "missingKeywords": ["top 5-10 missing keywords from JD"],
  "weakKeywords": [{"keyword": "string", "mentions": number, "recommendation": "how to strengthen"}],
  "vulnerabilities": [{"issue": "string", "severity": "Critical"|"Medium"|"Low", "explanation": "why a recruiter would flag this"}],
  "recruiterVerdict": {"shortlisted": boolean, "confidence": number 0-100, "reason": "1-2 sentences"},
  "rewrites": [{"before": "exact bullet from resume", "after": "rewritten quantified version", "reason": "why this is better"}]
}

Rules:
- skillsMatch: pull 6-12 actual hard skills from the JD
- weakKeywords: keywords mentioned only 1-2 times that should appear more
- vulnerabilities: 3-6 real issues a recruiter would notice
- rewrites: 3-5 actual bullets from the resume rewritten with metrics
- Return ONLY the JSON object, no markdown fences, no commentary.`;

    const raw = await callAI(
      [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      true,
    );

    let cleaned = raw.trim();
    if (cleaned.startsWith("```")) cleaned = cleaned.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    const parsed = JSON.parse(cleaned) as AnalysisResult;
    return parsed;
  });

export type OptimizedResume = {
  name: string;
  title: string;
  contact: string;
  summary: string;
  skills: string[];
  experience: Array<{ role: string; company: string; period: string; bullets: string[] }>;
  projects: Array<{ name: string; description: string; bullets: string[] }>;
  education: Array<{ degree: string; school: string; period: string }>;
};

export const generateOptimizedResume = createServerFn({ method: "POST" })
  .inputValidator((data: { resume: string; jobDescription: string }) => {
    if (!data?.resume || !data?.jobDescription) throw new Error("Missing input");
    return {
      resume: data.resume.slice(0, 25000),
      jobDescription: data.jobDescription.slice(0, 10000),
    };
  })
  .handler(async ({ data }): Promise<OptimizedResume> => {
    assertSameOrigin();
    await limit("analyzer_generate", 6, 60);
    const system = `You are an expert resume writer. You rewrite resumes to maximize ATS scores and recruiter shortlisting while staying truthful to the candidate's actual experience. Return ONLY valid JSON.`;

    const user = `Rewrite this resume to be ATS-optimized for the target job. Naturally weave in keywords from the JD. Quantify achievements. Keep everything truthful — do not invent companies, degrees, or roles. Improve phrasing, structure, and keyword density.

=== JOB DESCRIPTION ===
${data.jobDescription}

=== ORIGINAL RESUME ===
${data.resume}

Return JSON with this exact shape:
{
  "name": "candidate name (extract from resume, or 'Your Name' if unclear)",
  "title": "target job title aligned with JD",
  "contact": "email | phone | location | linkedin (extract from resume)",
  "summary": "3-4 sentence ATS-optimized professional summary loaded with JD keywords",
  "skills": ["12-20 relevant skills, JD keywords first"],
  "experience": [{"role": "...", "company": "...", "period": "...", "bullets": ["4-5 quantified bullets per role, action verb + metric + tool/keyword"]}],
  "projects": [{"name": "...", "description": "1 line", "bullets": ["2-3 bullets with tech stack and impact"]}],
  "education": [{"degree": "...", "school": "...", "period": "..."}]
}

Return ONLY the JSON object.`;

    const raw = await callAI(
      [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      true,
    );
    let cleaned = raw.trim();
    if (cleaned.startsWith("```")) cleaned = cleaned.replace(/^```(?:json)?/i, "").replace(/```$/, "").trim();
    return JSON.parse(cleaned) as OptimizedResume;
  });
