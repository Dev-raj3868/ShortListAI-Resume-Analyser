import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Upload, FileText, Sparkles, AlertTriangle, CheckCircle2, XCircle,
  Loader2, Download, Copy, Wand2, ArrowLeft, FileCheck2, Target, Eye, Gauge,
} from "lucide-react";
import logo from "@/assets/logo.png";
import { extractTextFromFile } from "@/lib/resume-parser";
import { analyzeResume, generateOptimizedResume, type AnalysisResult, type OptimizedResume } from "@/lib/analyzer.functions";
import { downloadPdf, downloadDocx, resumeToPlainText } from "@/lib/resume-export";

export const Route = createFileRoute("/analyzer")({
  head: () => ({
    meta: [
      { title: "Resume Analyzer — ShortlistAI" },
      { name: "description", content: "Upload your resume and job description to get an instant ATS score, missing keywords, recruiter verdict, and an AI-rewritten resume." },
      { property: "og:title", content: "Resume Analyzer — ShortlistAI" },
      { property: "og:description", content: "Free AI-powered resume analyzer. ATS score, recruiter simulation, and one-click optimized resume." },
    ],
  }),
  component: AnalyzerPage,
});

type Stage = "upload" | "analyzing" | "results";

function AnalyzerPage() {
  const analyzeFn = useServerFn(analyzeResume);
  const generateFn = useServerFn(generateOptimizedResume);

  const [resumeText, setResumeText] = useState("");
  const [resumeName, setResumeName] = useState("");
  const [jd, setJd] = useState("");
  const [stage, setStage] = useState<Stage>("upload");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [generated, setGenerated] = useState<OptimizedResume | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const onFile = useCallback(async (file: File) => {
    setError(null);
    try {
      const text = await extractTextFromFile(file);
      if (!text || text.length < 50) throw new Error("Could not extract enough text from this file.");
      setResumeText(text);
      setResumeName(file.name);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to read file.");
    }
  }, []);

  const runAnalysis = async () => {
    if (!resumeText || !jd.trim()) {
      setError("Please upload a resume and paste a job description.");
      return;
    }
    setError(null);
    setStage("analyzing");
    setGenerated(null);
    try {
      const r = await analyzeFn({ data: { resume: resumeText, jobDescription: jd } });
      setResult(r);
      setStage("results");
      setTimeout(() => document.getElementById("results-top")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Analysis failed. Please try again.");
      setStage("upload");
    }
  };

  const runGenerate = async () => {
    setGenerating(true);
    setError(null);
    try {
      const r = await generateFn({ data: { resume: resumeText, jobDescription: jd } });
      setGenerated(r);
      setTimeout(() => document.getElementById("generated-resume")?.scrollIntoView({ behavior: "smooth" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Generation failed.");
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 backdrop-blur">
        <div className="container-page flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="ShortlistAI" className="size-8 rounded-lg" />
            <span className="text-base font-bold tracking-tight">ShortlistAI</span>
          </Link>
          <Link to="/" className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
        </div>
      </header>

      <main className="container-page py-10 sm:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
            <Sparkles className="size-3" /> Free · No signup · Private
          </span>
          <h1 className="mt-4 text-balance text-4xl font-bold tracking-tight sm:text-5xl">
            Diagnose your resume in 60 seconds.
          </h1>
          <p className="mt-3 text-balance text-lg text-muted-foreground">
            Upload your resume, paste a job description, and get an ATS score, recruiter verdict, and a one-click rewritten resume.
          </p>
        </div>

        {/* Step 1 + 2 */}
        <section className="mt-10 grid gap-6 lg:grid-cols-2">
          <UploadCard onFile={onFile} resumeName={resumeName} resumeText={resumeText} />
          <JDCard value={jd} onChange={setJd} />
        </section>

        {error && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            <AlertTriangle className="size-5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-8 flex justify-center">
          <button
            onClick={runAnalysis}
            disabled={stage === "analyzing" || !resumeText || !jd.trim()}
            className="group inline-flex items-center gap-2 rounded-full bg-primary px-8 py-4 text-base font-semibold text-primary-foreground shadow-[0_10px_30px_-8px_rgba(37,99,235,0.7)] transition-all hover:bg-primary-dark hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {stage === "analyzing" ? (
              <>
                <Loader2 className="size-5 animate-spin" /> Analyzing your resume…
              </>
            ) : (
              <>
                <Target className="size-5" /> Analyze Match
              </>
            )}
          </button>
        </div>

        <AnimatePresence>
          {stage === "results" && result && (
            <motion.div
              id="results-top"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-16 space-y-10"
            >
              <ResultsDashboard result={result} />

              <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-accent to-background p-8 text-center">
                <Wand2 className="mx-auto size-8 text-primary" />
                <h2 className="mt-3 text-2xl font-bold tracking-tight">Generate your ATS-optimized resume</h2>
                <p className="mt-2 text-muted-foreground">One click. AI rewrites your resume aligned with the JD — keywords, metrics, and structure.</p>
                <button
                  onClick={runGenerate}
                  disabled={generating}
                  className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-[0_10px_30px_-8px_rgba(37,99,235,0.7)] hover:bg-primary-dark transition-all disabled:opacity-60"
                >
                  {generating ? (<><Loader2 className="size-4 animate-spin" /> Generating…</>) : (<><Sparkles className="size-4" /> Generate Optimized Resume</>)}
                </button>
              </div>

              {generated && <GeneratedResume resume={generated} />}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <footer className="mt-24 border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} ShortlistAI · Don't just apply. Get shortlisted.
      </footer>
    </div>
  );
}

/* ---------- Upload ---------- */

function UploadCard({
  onFile, resumeName, resumeText,
}: { onFile: (f: File) => void; resumeName: string; resumeText: string }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="soft-card p-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">1</span>
        Upload Resume
      </div>
      <p className="mt-1 text-sm text-muted-foreground">PDF or DOCX. Parsed in your browser — your file never leaves.</p>

      <label
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
        className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-colors ${dragging ? "border-primary bg-accent" : "border-border hover:border-primary/60 hover:bg-accent/40"}`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
        />
        {resumeName ? (
          <div className="flex flex-col items-center gap-2">
            <FileCheck2 className="size-10 text-success" />
            <div className="font-medium">{resumeName}</div>
            <div className="text-xs text-muted-foreground">{Math.round(resumeText.length / 1000)}k chars extracted · click to replace</div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2">
            <Upload className="size-10 text-primary" />
            <div className="font-medium">Drop your resume or click to browse</div>
            <div className="text-xs text-muted-foreground">PDF · DOCX</div>
          </div>
        )}
      </label>
    </div>
  );
}

/* ---------- JD ---------- */

function JDCard({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="soft-card p-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-primary">
        <span className="inline-flex size-6 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">2</span>
        Paste Job Description
      </div>
      <p className="mt-1 text-sm text-muted-foreground">Copy the full posting — requirements, responsibilities, the works.</p>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`Senior React Developer\n\nRequirements:\n- React, Next.js, TypeScript\n- AWS, Docker, CI/CD\n- 5+ years experience…`}
        className="mt-4 min-h-[260px] w-full resize-y rounded-2xl border border-border bg-background p-4 text-sm leading-relaxed font-mono outline-none focus:border-primary focus:ring-2 focus:ring-primary/20"
      />
      <div className="mt-2 text-right text-xs text-muted-foreground">{value.length.toLocaleString()} chars</div>
    </div>
  );
}

/* ---------- Results Dashboard ---------- */

function ResultsDashboard({ result }: { result: AnalysisResult }) {
  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-3">
        <ATSScoreCard score={result.atsScore} explanation={result.atsExplanation} />
        <RecruiterCard verdict={result.recruiterVerdict} />
      </div>

      <SkillsMatch skills={result.skillsMatch} />

      <div className="grid gap-6 md:grid-cols-2">
        <MissingKeywords keywords={result.missingKeywords} />
        <WeakKeywords items={result.weakKeywords} />
      </div>

      <Vulnerabilities items={result.vulnerabilities} />

      <Rewrites items={result.rewrites} />
    </div>
  );
}

function ATSScoreCard({ score, explanation }: { score: number; explanation: string }) {
  const color = score >= 80 ? "text-success" : score >= 60 ? "text-primary" : "text-destructive";
  const ring = score >= 80 ? "stroke-success" : score >= 60 ? "stroke-primary" : "stroke-destructive";
  const circumference = 2 * Math.PI * 56;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;

  return (
    <div className="soft-card flex flex-col items-center p-8 text-center">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Gauge className="size-4" /> ATS Score
      </div>
      <div className="relative mt-4 size-40">
        <svg viewBox="0 0 128 128" className="size-full -rotate-90">
          <circle cx="64" cy="64" r="56" className="stroke-border" strokeWidth="10" fill="none" />
          <motion.circle
            cx="64" cy="64" r="56" className={ring} strokeWidth="10" fill="none" strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: offset }}
            transition={{ duration: 1.2, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className={`text-5xl font-bold ${color}`}>{score}</div>
          <div className="text-xs text-muted-foreground">/ 100</div>
        </div>
      </div>
      <p className="mt-4 text-sm text-muted-foreground">{explanation}</p>
    </div>
  );
}

function RecruiterCard({ verdict }: { verdict: AnalysisResult["recruiterVerdict"] }) {
  const ok = verdict.shortlisted;
  return (
    <div className="soft-card flex flex-col p-8 lg:col-span-2">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Eye className="size-4" /> Recruiter Simulation
      </div>
      <div className="mt-4 flex items-start gap-4">
        <div className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${ok ? "bg-success/15 text-success" : "bg-destructive/15 text-destructive"}`}>
          {ok ? <CheckCircle2 className="size-7" /> : <XCircle className="size-7" />}
        </div>
        <div>
          <div className={`text-2xl font-bold ${ok ? "text-success" : "text-destructive"}`}>
            {ok ? "Likely Shortlisted" : "Not Likely Shortlisted"}
          </div>
          <div className="text-sm text-muted-foreground">Confidence: {verdict.confidence}%</div>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed">{verdict.reason}</p>
      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-secondary">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${verdict.confidence}%` }}
          transition={{ duration: 1 }}
          className={`h-full ${ok ? "bg-success" : "bg-destructive"}`}
        />
      </div>
    </div>
  );
}

function SkillsMatch({ skills }: { skills: AnalysisResult["skillsMatch"] }) {
  return (
    <div className="soft-card p-6">
      <h3 className="text-lg font-bold">Skills Match</h3>
      <p className="text-sm text-muted-foreground">Hard skills pulled from the job description, checked against your resume.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map((s) => (
          <div key={s.skill} className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-3">
            <div>
              <div className="text-sm font-medium">{s.skill}</div>
              <div className="text-xs text-muted-foreground">{s.mentions} mention{s.mentions === 1 ? "" : "s"}</div>
            </div>
            {s.present ? (
              <CheckCircle2 className="size-5 text-success" />
            ) : (
              <XCircle className="size-5 text-destructive" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function MissingKeywords({ keywords }: { keywords: string[] }) {
  return (
    <div className="soft-card p-6">
      <h3 className="text-lg font-bold">Top Missing Keywords</h3>
      <p className="text-sm text-muted-foreground">Add these naturally to boost your ATS score.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {keywords.map((k) => (
          <span key={k} className="rounded-full border border-destructive/30 bg-destructive/5 px-3 py-1.5 text-sm font-medium text-destructive">
            {k}
          </span>
        ))}
      </div>
    </div>
  );
}

function WeakKeywords({ items }: { items: AnalysisResult["weakKeywords"] }) {
  return (
    <div className="soft-card p-6">
      <h3 className="text-lg font-bold">Weak Keywords</h3>
      <p className="text-sm text-muted-foreground">Mentioned, but not enough to register weight.</p>
      <ul className="mt-4 space-y-3">
        {items.map((w) => (
          <li key={w.keyword} className="rounded-xl border border-border p-3">
            <div className="flex items-center justify-between">
              <span className="font-medium">{w.keyword}</span>
              <span className="text-xs text-muted-foreground">{w.mentions}×</span>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">{w.recommendation}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Vulnerabilities({ items }: { items: AnalysisResult["vulnerabilities"] }) {
  const sevStyle = (s: string) =>
    s === "Critical" ? "bg-destructive/10 text-destructive border-destructive/30" :
    s === "Medium" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" :
    "bg-primary/10 text-primary border-primary/30";

  return (
    <div className="soft-card p-6">
      <h3 className="text-lg font-bold">Why a recruiter might reject you</h3>
      <p className="text-sm text-muted-foreground">Most tools skip this. We don't.</p>
      <div className="mt-5 grid gap-4 md:grid-cols-2">
        {items.map((v, i) => (
          <div key={i} className="rounded-2xl border border-border bg-background p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="font-semibold">{v.issue}</div>
              <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide ${sevStyle(v.severity)}`}>{v.severity}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{v.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function Rewrites({ items }: { items: AnalysisResult["rewrites"] }) {
  return (
    <div className="soft-card p-6">
      <h3 className="text-lg font-bold">Rewrite Suggestions</h3>
      <p className="text-sm text-muted-foreground">Side-by-side: vague → quantified.</p>
      <div className="mt-5 space-y-4">
        {items.map((r, i) => (
          <div key={i} className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-destructive/20 bg-destructive/5 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-destructive">Before</div>
              <p className="mt-1 text-sm">{r.before}</p>
            </div>
            <div className="rounded-2xl border border-success/30 bg-success/5 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-success">After</div>
              <p className="mt-1 text-sm">{r.after}</p>
              <p className="mt-2 text-xs text-muted-foreground">{r.reason}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- Generated Resume ---------- */

function GeneratedResume({ resume }: { resume: OptimizedResume }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    await navigator.clipboard.writeText(resumeToPlainText(resume));
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div id="generated-resume" className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-bold tracking-tight flex items-center gap-2">
          <FileText className="size-6 text-primary" /> Your Optimized Resume
        </h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => downloadPdf(resume)} className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-dark">
            <Download className="size-4" /> PDF
          </button>
          <button onClick={() => downloadDocx(resume)} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-accent">
            <Download className="size-4" /> DOCX
          </button>
          <button onClick={copy} className="inline-flex items-center gap-2 rounded-full border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-accent">
            <Copy className="size-4" /> {copied ? "Copied!" : "Copy Text"}
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-[8.5in] rounded-2xl border border-border bg-white p-10 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.15)]">
        <header>
          <h1 className="text-3xl font-bold tracking-tight">{resume.name}</h1>
          {resume.title && <div className="text-base text-primary font-medium">{resume.title}</div>}
          {resume.contact && <div className="mt-1 text-sm text-muted-foreground">{resume.contact}</div>}
        </header>

        <ResumeSection title="Summary">
          <p className="text-sm leading-relaxed">{resume.summary}</p>
        </ResumeSection>

        <ResumeSection title="Skills">
          <div className="flex flex-wrap gap-1.5">
            {resume.skills.map((s) => (
              <span key={s} className="rounded-md bg-accent px-2 py-0.5 text-xs font-medium text-accent-foreground">{s}</span>
            ))}
          </div>
        </ResumeSection>

        <ResumeSection title="Experience">
          <div className="space-y-4">
            {resume.experience.map((e, i) => (
              <div key={i}>
                <div className="flex items-baseline justify-between gap-3">
                  <div className="font-semibold">{e.role} <span className="font-normal text-muted-foreground">— {e.company}</span></div>
                  <div className="text-xs text-muted-foreground">{e.period}</div>
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                  {e.bullets.map((b, j) => <li key={j}>{b}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </ResumeSection>

        {resume.projects?.length > 0 && (
          <ResumeSection title="Projects">
            <div className="space-y-3">
              {resume.projects.map((p, i) => (
                <div key={i}>
                  <div className="font-semibold">{p.name}</div>
                  <div className="text-xs text-muted-foreground">{p.description}</div>
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                    {p.bullets.map((b, j) => <li key={j}>{b}</li>)}
                  </ul>
                </div>
              ))}
            </div>
          </ResumeSection>
        )}

        {resume.education?.length > 0 && (
          <ResumeSection title="Education">
            <div className="space-y-1 text-sm">
              {resume.education.map((ed, i) => (
                <div key={i} className="flex items-baseline justify-between gap-3">
                  <div><span className="font-semibold">{ed.degree}</span> — {ed.school}</div>
                  <div className="text-xs text-muted-foreground">{ed.period}</div>
                </div>
              ))}
            </div>
          </ResumeSection>
        )}
      </div>
    </div>
  );
}

function ResumeSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h2 className="border-b border-border pb-1 text-xs font-bold uppercase tracking-[0.15em] text-primary">{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
