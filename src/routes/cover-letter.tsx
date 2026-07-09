import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  FileText, Upload, Sparkles, Wand2, CheckCircle2, ArrowLeft, ArrowRight,
  Building2, MapPin, User, Briefcase, Copy, Download, Share2, RefreshCw,
  Mail, Phone, Linkedin, Rocket, Target, ShieldCheck, TrendingUp,
  Search, Star, ClipboardCheck, Lightbulb, X, Plus, FileCheck2, Loader2,
  ChevronLeft, ChevronRight, Save, Maximize2, Monitor, Smartphone,
} from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { useServerFn } from "@tanstack/react-start";
import { generateCoverLetter, rewriteCoverLetter, type CoverLetterInput, type CoverLetterResult } from "@/lib/cover-letter.functions";
import { extractTextFromFile, ResumeParseError } from "@/lib/resume-parser";
import { downloadLetterPdf, downloadLetterDocx, letterToPlainText } from "@/lib/cover-letter-export";

export const Route = createFileRoute("/cover-letter")({
  head: () => ({
    meta: [
      { title: "AI Cover Letter Generator — ShortlistAI" },
      { name: "description", content: "Craft personalized, ATS-friendly cover letters in minutes with real-time scoring, AI suggestions, and one-click export." },
      { property: "og:title", content: "AI Cover Letter Generator — ShortlistAI" },
      { property: "og:description", content: "Personalized cover letters that get you shortlisted." },
    ],
  }),
  component: CoverLetterPage,
});

type Stage = 0 | 1 | 2 | 3 | 4; // Start, Job, Generating, Edit, Export
type SourceMode = "upload" | "builder" | "scratch";

const TONES = ["Professional", "Friendly", "Enthusiastic", "Formal", "Confident"] as const;
const LENGTHS = ["Short (1-2 Paragraphs)", "Medium (3-4 Paragraphs)", "Long (5+ Paragraphs)"] as const;
const LEVELS = ["Entry Level (0-2 Years)", "Mid Level (2-5 Years)", "Senior Level (5+ Years)", "Lead (10+ Years)"] as const;
const LANGS = ["English (US)", "English (UK)", "Spanish", "French", "German", "Portuguese"];

function CoverLetterPage() {
  const [stage, setStage] = useState<Stage>(0);
  const [source, setSource] = useState<SourceMode>("scratch");
  const [resumeText, setResumeText] = useState("");
  const [resumeName, setResumeName] = useState("");

  const [candidate, setCandidate] = useState({
    name: "Dev Raj",
    email: "devraj@example.com",
    phone: "+91 98765 43210",
    location: "Bangalore, India",
    linkedin: "linkedin.com/in/devraj",
  });

  const [job, setJob] = useState({
    title: "Senior Frontend Developer",
    company: "Google",
    hiringManager: "John Smith",
    companyLocation: "Bangalore, India",
    description:
      "We are looking for a Senior Frontend Developer to join our dynamic team at Google. You will be responsible for building scalable, high-performance web applications using modern JavaScript frameworks.\n\nKey Responsibilities:\n• Develop and maintain user-facing features using React, Next.js, and TypeScript\n• Collaborate with designers, product managers, and backend engineers\n• Optimize applications for maximum speed and scalability\n• Write clean, maintainable, and testable code",
  });

  const [prefs, setPrefs] = useState({
    tone: "Professional" as (typeof TONES)[number],
    level: "Senior Level (5+ Years)" as (typeof LEVELS)[number],
    length: "Medium (3-4 Paragraphs)" as (typeof LENGTHS)[number],
    language: "English (US)",
  });
  const [skills, setSkills] = useState<string[]>(["React", "Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind CSS", "AWS"]);
  const [newSkill, setNewSkill] = useState("");

  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<CoverLetterResult | null>(null);
  const [editorBody, setEditorBody] = useState("");

  const [exportFormat, setExportFormat] = useState<"pdf" | "docx" | "text">("pdf");
  const [previewZoom, setPreviewZoom] = useState(100);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">("desktop");

  const genFn = useServerFn(generateCoverLetter);
  const rewriteFn = useServerFn(rewriteCoverLetter);

  const stepLabels = ["Start", "Job Information", "AI Generate", "Edit & Preview", "Export"];

  const input: CoverLetterInput = useMemo(
    () => ({
      source,
      resumeText,
      candidate,
      job,
      tone: prefs.tone,
      experienceLevel: prefs.level,
      length: prefs.length,
      skills,
      language: prefs.language,
    }),
    [source, resumeText, candidate, job, prefs, skills],
  );

  const generate = async () => {
    if (job.description.trim().length < 40) {
      toast.error("Add a longer job description (40+ characters).");
      return;
    }
    setStage(2);
    setProgress(0);
    const tick = setInterval(() => setProgress((p) => Math.min(p + Math.random() * 10, 92)), 380);
    try {
      const res = await genFn({ data: input });
      clearInterval(tick);
      setProgress(100);
      setResult(res);
      setEditorBody(res.body);
      setTimeout(() => setStage(3), 400);
      toast.success("Cover letter generated");
    } catch (e) {
      clearInterval(tick);
      toast.error(e instanceof Error ? e.message : "Failed to generate");
      setStage(1);
    }
  };

  const runRewrite = async (instruction: string) => {
    const t = toast.loading("Rewriting...");
    try {
      const res = await rewriteFn({ data: { body: editorBody, instruction, job } });
      setEditorBody(res.body);
      toast.success("Updated", { id: t });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Rewrite failed", { id: t });
    }
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB]">
      <SiteNavbar />

      <main className="container-page py-6 sm:py-10">
        <TopBar stage={stage} onBack={() => setStage((s) => Math.max(0, s - 1) as Stage)} labels={stepLabels} />

        <div className="mt-6 sm:mt-10">
          <AnimatePresence mode="wait">
            {stage === 0 && (
              <StageWrap key="s0">
                <StartStage
                  source={source}
                  setSource={setSource}
                  onNext={() => setStage(1)}
                  resumeText={resumeText}
                  setResumeText={setResumeText}
                  resumeName={resumeName}
                  setResumeName={setResumeName}
                />
              </StageWrap>
            )}
            {stage === 1 && (
              <StageWrap key="s1">
                <JobStage
                  job={job}
                  setJob={setJob}
                  prefs={prefs}
                  setPrefs={setPrefs}
                  skills={skills}
                  setSkills={setSkills}
                  newSkill={newSkill}
                  setNewSkill={setNewSkill}
                  onGenerate={generate}
                  resumeName={resumeName}
                  resumeText={resumeText}
                />
              </StageWrap>
            )}

            {stage === 2 && (
              <StageWrap key="s2">
                <GeneratingStage progress={progress} job={job} prefs={prefs} skills={skills} />
              </StageWrap>
            )}
            {stage === 3 && result && (
              <StageWrap key="s3">
                <EditStage
                  result={result}
                  body={editorBody}
                  setBody={setEditorBody}
                  candidate={candidate}
                  job={job}
                  prefs={prefs}
                  setPrefs={setPrefs}
                  skills={skills}
                  setSkills={setSkills}
                  previewZoom={previewZoom}
                  setPreviewZoom={setPreviewZoom}
                  previewDevice={previewDevice}
                  setPreviewDevice={setPreviewDevice}
                  onRewrite={runRewrite}
                  onNext={() => setStage(4)}
                />
              </StageWrap>
            )}
            {stage === 4 && result && (
              <StageWrap key="s4">
                <ExportStage
                  input={input}
                  body={editorBody}
                  result={result}
                  format={exportFormat}
                  setFormat={setExportFormat}
                  onBack={() => setStage(3)}
                />
              </StageWrap>
            )}
          </AnimatePresence>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}

/* ---------------- Shared ---------------- */

function StageWrap({ children }: { children: React.ReactNode }) {
  const reduced = usePrefersReducedMotion();
  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const h = () => setReduced(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, []);
  return reduced;
}

function TopBar({ stage, onBack, labels }: { stage: Stage; onBack: () => void; labels: string[] }) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <button
        onClick={onBack}
        disabled={stage === 0}
        className="inline-flex w-fit items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-sm font-semibold shadow-sm hover:bg-secondary/40 disabled:opacity-40"
      >
        <ArrowLeft className="size-4" /> Back
      </button>
      <ol className="flex items-center gap-1 sm:gap-3 overflow-x-auto -mx-1 px-1">
        {labels.map((l, i) => {
          const active = i === stage;
          const done = i < stage;
          return (
            <li key={l} className="flex items-center gap-1 sm:gap-3 shrink-0">
              <div className={`flex items-center gap-2 rounded-full px-2 sm:px-3 py-1 ${active ? "bg-primary/10" : ""}`}>
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${
                    done ? "bg-emerald-500 text-white" : active ? "bg-primary text-primary-foreground" : "bg-white border border-border text-slate-500"
                  }`}
                >
                  {done ? <CheckCircle2 className="size-4" /> : i + 1}
                </span>
                <span className={`text-xs sm:text-sm font-semibold ${active ? "text-primary" : done ? "text-slate-700" : "text-slate-500"}`}>{l}</span>
              </div>
              {i < labels.length - 1 && <span className="hidden sm:block h-px w-6 bg-border" />}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/* ---------------- Stage 0: Start ---------------- */

function StartStage({
  source, setSource, onNext, resumeText, setResumeText, resumeName, setResumeName,
}: {
  source: SourceMode; setSource: (s: SourceMode) => void; onNext: () => void;
  resumeText: string; setResumeText: (s: string) => void; resumeName: string; setResumeName: (s: string) => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [parsing, setParsing] = useState(false);
  const [parseError, setParseError] = useState<{ msg: string; hint?: string } | null>(null);

  const onFile = async (f: File | undefined) => {
    if (!f) return;
    setParsing(true);
    setParseError(null);
    try {
      const text = await extractTextFromFile(f);
      setResumeText(text);
      setResumeName(f.name);
      setSource("upload");
      toast.success(`Parsed ${f.name} · ${text.length.toLocaleString()} chars extracted`);
      setTimeout(() => onNext(), 500);
    } catch (e) {
      const msg = e instanceof ResumeParseError ? e.message : "Could not parse file. Try PDF or DOCX under 10MB.";
      const hint = e instanceof ResumeParseError ? e.hint : undefined;
      setParseError({ msg, hint });
      toast.error(msg);
    } finally {
      setParsing(false);
    }
  };


  const cards: Array<{
    id: SourceMode; recommended?: boolean; icon: React.ReactNode;
    title: string; desc: string; bullets: string[]; cta: string; ctaClass: string; note: string; accent: string;
  }> = [
    {
      id: "upload", recommended: true,
      icon: <UploadArt />,
      title: "Upload Existing Resume",
      desc: "Upload your PDF or DOCX resume and let AI extract your details to create a tailored cover letter.",
      bullets: ["Supports PDF & DOCX", "AI extracts your skills and experience", "Saves time and avoids manual typing"],
      cta: parsing ? "Parsing..." : resumeName ? `Uploaded: ${resumeName}` : "Upload Resume",
      ctaClass: "bg-primary text-primary-foreground hover:bg-primary/90",
      note: "Recommended for faster results",
      accent: "from-blue-50 to-white",
    },
    {
      id: "builder",
      icon: <BuilderArt />,
      title: "Use Resume Builder Data",
      desc: "Use the information from your resume created in ShortlistAI to generate a personalized cover letter.",
      bullets: ["Auto-fill your details", "Consistent with your resume", "Easy to customize and edit"],
      cta: "Use Current Resume",
      ctaClass: "bg-emerald-500 text-white hover:bg-emerald-600",
      note: "Best if you already built your resume",
      accent: "from-emerald-50 to-white",
    },
    {
      id: "scratch",
      icon: <AiArt />,
      title: "Generate Without Resume",
      desc: "Paste the job description and let our AI create a powerful cover letter from scratch for you.",
      bullets: ["AI creates content from job description", "Perfect for quick applications", "Fully customizable after generation"],
      cta: "Start with AI",
      ctaClass: "bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:opacity-95",
      note: "Great for quick and custom applications",
      accent: "from-violet-50 to-white",
    },
  ];

  return (
    <div>
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold text-primary shadow-sm">
          <Sparkles className="size-3.5" /> AI-Powered Cover Letters
        </div>
        <h1 className="mt-4 text-3xl sm:text-5xl font-bold tracking-tight">
          Create Your Perfect <span className="text-primary">Cover Letter</span> <span className="inline-block">✍️</span>
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-slate-600">
          Choose how you want to start. Our AI will help you craft a personalized, ATS-friendly cover letter that gets you noticed.
        </p>
        <div className="mt-4 flex justify-center gap-1.5">
          {[0, 1, 2].map((i) => (
            <span key={i} className={`h-1.5 rounded-full ${i === 0 ? "w-8 bg-primary" : "w-4 bg-slate-200"}`} />
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-5 md:grid-cols-3">
        {cards.map((c) => {
          const selected = source === c.id;
          return (
            <motion.button
              key={c.id}
              type="button"
              onClick={() => {
                setSource(c.id);
                if (c.id === "upload") fileRef.current?.click();
              }}
              whileHover={{ y: -4 }}
              className={`relative flex flex-col rounded-3xl border-2 bg-white p-6 text-left shadow-sm transition-all ${
                selected ? "border-primary shadow-[0_20px_50px_-20px_rgba(37,99,235,0.35)]" : "border-transparent"
              }`}
            >
              {c.recommended && (
                <span className="absolute left-6 top-6 inline-flex items-center gap-1 rounded-full border border-primary/20 bg-white px-2.5 py-1 text-[11px] font-bold text-primary">
                  <Star className="size-3 fill-primary text-primary" /> Recommended
                </span>
              )}
              <div className={`mt-8 grid h-40 place-items-center rounded-2xl bg-gradient-to-b ${c.accent}`}>{c.icon}</div>
              <div className="mt-5 text-center text-lg font-bold">{c.title}</div>
              <p className="mt-2 text-center text-sm text-slate-600 leading-relaxed">{c.desc}</p>
              <ul className="mt-4 space-y-2">
                {c.bullets.map((b) => (
                  <li key={b} className="flex items-start gap-2 text-sm text-slate-700">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" /> {b}
                  </li>
                ))}
              </ul>
              <div className="mt-5">
                <div className={`inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold shadow-md transition ${c.ctaClass}`}>
                  {c.id === "upload" && <Upload className="size-4" />}
                  {c.id === "builder" && <FileCheck2 className="size-4" />}
                  {c.id === "scratch" && <Wand2 className="size-4" />}
                  {c.cta}
                </div>
                <div className="mt-2 text-center text-xs text-slate-500">{c.note}</div>
              </div>
            </motion.button>
          );
        })}
      </div>

      <input ref={fileRef} type="file" accept=".pdf,.docx,.txt" hidden onChange={(e) => onFile(e.target.files?.[0])} />

      {parseError && (
        <div className="mt-6 mx-auto max-w-2xl rounded-2xl border border-rose-200 bg-rose-50 p-4">
          <div className="flex items-start gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-rose-100 text-rose-600"><X className="size-4" /></div>
            <div className="flex-1">
              <div className="text-sm font-bold text-rose-800">{parseError.msg}</div>
              {parseError.hint && <div className="mt-0.5 text-xs text-rose-700">{parseError.hint}</div>}
              <div className="mt-2 flex gap-2">
                <button onClick={() => fileRef.current?.click()} className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white">Retry Upload</button>
                <button onClick={() => { setParseError(null); setSource("scratch"); }} className="rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700">Continue without resume</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {resumeName && !parsing && !parseError && (
        <div className="mt-6 mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-emerald-50 p-4 flex items-center gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-emerald-100 text-emerald-600"><CheckCircle2 className="size-4" /></div>
          <div className="flex-1">
            <div className="text-sm font-bold text-emerald-800">Resume attached: {resumeName}</div>
            <div className="text-xs text-emerald-700">{resumeText.length.toLocaleString()} characters will be used to personalize your letter.</div>
          </div>
          <button onClick={() => fileRef.current?.click()} className="rounded-lg border border-emerald-200 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700">Replace</button>
        </div>
      )}

      <div className="mt-8 flex justify-center">
        <button
          onClick={onNext}
          className="group inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-lg hover:bg-primary/90"
        >
          Continue <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </button>
      </div>


      <section className="mt-10 grid gap-4 rounded-3xl border border-border bg-white p-5 sm:p-6 shadow-sm sm:grid-cols-2 lg:grid-cols-5">
        {[
          { i: Rocket, t: "AI-Powered", d: "Smart AI that understands you and the job.", c: "text-blue-600 bg-blue-50" },
          { i: Target, t: "ATS-Optimized", d: "Crafted to pass ATS scans and rank higher.", c: "text-emerald-600 bg-emerald-50" },
          { i: User, t: "Personalized", d: "Tailored to the job and company you apply to.", c: "text-violet-600 bg-violet-50" },
          { i: TrendingUp, t: "Better Chances", d: "Stand out to recruiters and get more interviews.", c: "text-amber-600 bg-amber-50" },
          { i: ShieldCheck, t: "Secure & Private", d: "Your data is encrypted and never shared.", c: "text-slate-700 bg-slate-100" },
        ].map((b) => (
          <div key={b.t} className="flex items-start gap-3">
            <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${b.c}`}>
              <b.i className="size-5" />
            </div>
            <div>
              <div className="text-sm font-bold">{b.t}</div>
              <div className="mt-0.5 text-xs text-slate-600">{b.d}</div>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}

function UploadArt() {
  return (
    <div className="relative">
      <div className="h-24 w-32 rounded-xl bg-white shadow-md ring-1 ring-blue-100 p-2 space-y-1.5">
        <div className="mx-auto h-5 w-5 rounded-full bg-blue-200" />
        <div className="h-1.5 w-full rounded-full bg-blue-100" />
        <div className="h-1.5 w-4/5 rounded-full bg-blue-100" />
        <div className="h-1.5 w-3/5 rounded-full bg-blue-100" />
      </div>
      <div className="absolute -bottom-2 -right-2 grid h-9 w-9 place-items-center rounded-full bg-primary text-white shadow-lg">
        <Upload className="size-4" />
      </div>
      <Sparkle className="-left-4 top-2" /><Sparkle className="-right-6 top-8" />
    </div>
  );
}
function BuilderArt() {
  return (
    <div className="relative">
      <div className="h-24 w-32 rounded-xl bg-white shadow-md ring-1 ring-emerald-100 p-2 space-y-1.5">
        <div className="h-1.5 w-3/4 rounded-full bg-emerald-200" />
        <div className="h-1.5 w-full rounded-full bg-emerald-100" />
        <div className="h-1.5 w-2/3 rounded-full bg-emerald-100" />
        <div className="h-1.5 w-4/5 rounded-full bg-emerald-100" />
      </div>
      <div className="absolute -bottom-2 -right-2 grid h-9 w-9 place-items-center rounded-full bg-emerald-500 text-white shadow-lg">
        <CheckCircle2 className="size-4" />
      </div>
      <Sparkle className="-left-4 top-2 bg-emerald-400" /><Sparkle className="-right-4 top-10 bg-emerald-400" />
    </div>
  );
}
function AiArt() {
  return (
    <div className="relative">
      <div className="grid h-24 w-24 place-items-center rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 text-white shadow-lg">
        <span className="text-3xl font-black">AI</span>
      </div>
      <div className="absolute -bottom-2 -right-2 grid h-9 w-9 place-items-center rounded-full bg-white text-violet-600 shadow-lg ring-1 ring-violet-100">
        <Wand2 className="size-4" />
      </div>
      <Sparkle className="-left-4 top-2 bg-violet-400" /><Sparkle className="-right-6 top-8 bg-fuchsia-400" />
    </div>
  );
}
function Sparkle({ className = "" }: { className?: string }) {
  return <span className={`absolute h-2 w-2 rotate-45 bg-blue-400 ${className}`} />;
}

/* ---------------- Stage 1: Job ---------------- */

function JobStage({
  job, setJob, prefs, setPrefs, skills, setSkills, newSkill, setNewSkill, onGenerate, resumeName, resumeText,
}: any) {
  const addSkill = () => {
    const s = newSkill.trim();
    if (s && !skills.includes(s)) setSkills([...skills, s]);
    setNewSkill("");
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <section className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
        {resumeName && (
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-3">
            <CheckCircle2 className="size-4 text-emerald-600" />
            <div className="text-xs">
              <span className="font-bold text-emerald-800">Resume attached:</span> <span className="text-emerald-700">{resumeName}</span>
              <span className="ml-2 text-emerald-600/80">({resumeText.length.toLocaleString()} chars will personalize your letter)</span>
            </div>
          </div>
        )}
        <div className="flex flex-wrap items-start justify-between gap-3">

          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">Tell Us About the Job</h2>
            <p className="mt-1.5 text-sm text-slate-600">Provide job details and preferences. Our AI will use this to create a personalized cover letter that matches the role perfectly.</p>
          </div>
          <button className="inline-flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-4 py-2.5 text-xs font-semibold text-primary hover:bg-primary/10">
            <Wand2 className="size-4" /> Auto-Fill with JD
          </button>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Field label="Job Title" required icon={<Briefcase className="size-4" />}>
            <input value={job.title} onChange={(e) => setJob({ ...job, title: e.target.value })} className={inpWithIcon} />
          </Field>
          <Field label="Company Name" required icon={<Building2 className="size-4" />}>
            <input value={job.company} onChange={(e) => setJob({ ...job, company: e.target.value })} className={inpWithIcon} />
          </Field>
          <Field label="Hiring Manager" hint="Optional" icon={<User className="size-4" />}>
            <input value={job.hiringManager} onChange={(e) => setJob({ ...job, hiringManager: e.target.value })} className={inpWithIcon} />
          </Field>
          <Field label="Company Location" icon={<MapPin className="size-4" />}>
            <input value={job.companyLocation} onChange={(e) => setJob({ ...job, companyLocation: e.target.value })} className={inpWithIcon} />
          </Field>
        </div>

        <div className="mt-5">
          <Field label="Job Description" required hint="Paste the complete job description to help our AI create a highly relevant cover letter.">
            <textarea
              value={job.description}
              onChange={(e) => setJob({ ...job, description: e.target.value })}
              rows={8}
              maxLength={8000}
              className="w-full resize-y rounded-xl border border-border bg-secondary/20 p-4 text-sm outline-none focus:border-primary focus:bg-white min-h-[180px]"
            />
          </Field>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <button className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-secondary/40">
              <Upload className="size-3.5" /> Upload JD File
              <span className="text-slate-400 font-normal">PDF, DOCX or TXT (Max 5MB)</span>
            </button>
            <span className="text-[11px] text-slate-500">{job.description.length} / 8000</span>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          <Field label="Tone of the Letter" hint="Choose the tone that best suits you">
            <select value={prefs.tone} onChange={(e) => setPrefs({ ...prefs, tone: e.target.value })} className={inp}>
              {TONES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Experience Level" hint="Helps us craft the right experience focus">
            <select value={prefs.level} onChange={(e) => setPrefs({ ...prefs, level: e.target.value })} className={inp}>
              {LEVELS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Length" hint="Ideal length for most applications">
            <select value={prefs.length} onChange={(e) => setPrefs({ ...prefs, length: e.target.value })} className={inp}>
              {LENGTHS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </Field>
        </div>

        <div className="mt-6">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Highlight Skills</span>
            <span className="text-xs text-slate-500">(Optional)</span>
          </div>
          <p className="mt-1 text-xs text-slate-600">Select the key skills you want to highlight in your cover letter.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {skills.map((s: string) => (
              <span key={s} className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-xs font-semibold text-primary">
                <CheckCircle2 className="size-3.5" /> {s}
                <button onClick={() => setSkills(skills.filter((x: string) => x !== s))} className="ml-1 text-primary/60 hover:text-primary" aria-label={`Remove ${s}`}>
                  <X className="size-3" />
                </button>
              </span>
            ))}
            <div className="inline-flex items-center rounded-full border border-dashed border-border bg-white pl-2 pr-1 py-0.5">
              <input value={newSkill} onChange={(e) => setNewSkill(e.target.value)} onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())} placeholder="Add skill" className="w-24 bg-transparent text-xs outline-none placeholder:text-slate-400" />
              <button onClick={addSkill} className="ml-1 grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-primary" aria-label="Add">
                <Plus className="size-3.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-2">
          <button
            onClick={onGenerate}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 text-sm font-semibold text-primary-foreground shadow-lg hover:bg-primary/90"
          >
            <Wand2 className="size-4" /> Generate Cover Letter
          </button>
          <p className="text-center text-xs text-slate-500">AI will analyze the job and create a personalized cover letter</p>
        </div>
      </section>

      <aside className="space-y-5">
        <Panel title="Why Job Details Matter">
          <ul className="space-y-2 text-sm">
            {["Our AI analyzes the job description", "Matches your skills and experience", "Creates a personalized cover letter", "Increases your interview chances"].map((t) => (
              <li key={t} className="flex items-start gap-2"><CheckCircle2 className="mt-0.5 size-4 shrink-0 text-emerald-500" />{t}</li>
            ))}
          </ul>
        </Panel>
        <Panel title="What We'll Do">
          <ol className="space-y-3 text-sm">
            {[
              ["Analyze Job Description", "Extract key requirements and keywords"],
              ["Match Your Profile", "Align your experience and skills"],
              ["Create Perfect Letter", "Generate a personalized cover letter"],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-3">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{i + 1}</span>
                <div>
                  <div className="font-semibold">{t}</div>
                  <div className="text-xs text-slate-600">{d}</div>
                </div>
              </li>
            ))}
          </ol>
        </Panel>
        <Panel title={<><Lightbulb className="size-4 text-amber-500 inline mr-1.5" /> Tips for Better Results</>}>
          <ul className="space-y-2 text-sm">
            {[
              "Paste the complete job description",
              "Include the hiring manager's name if you have it",
              "Select the most relevant skills",
              "Choose the tone that fits the company culture",
            ].map((t) => (
              <li key={t} className="flex items-start gap-2"><span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />{t}</li>
            ))}
          </ul>
        </Panel>
      </aside>
    </div>
  );
}

function Panel({ title, children }: { title: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
      <div className="text-sm font-bold">{title}</div>
      <div className="mt-3">{children}</div>
    </div>
  );
}

const inp = "w-full h-11 rounded-xl border border-border bg-secondary/20 px-3 text-sm outline-none focus:border-primary focus:bg-white";
const inpWithIcon = "w-full h-11 rounded-xl border border-border bg-secondary/20 pl-10 pr-3 text-sm outline-none focus:border-primary focus:bg-white";

function Field({ label, required, hint, icon, children }: { label: string; required?: boolean; hint?: string; icon?: React.ReactNode; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="flex items-baseline justify-between">
        <span className="text-xs font-semibold">
          {label} {required && <span className="text-rose-500">*</span>}
          {hint && !required && <span className="ml-1 font-normal text-slate-500">({hint})</span>}
        </span>
      </div>
      <div className="relative mt-1.5">
        {icon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{icon}</span>}
        {children}
      </div>
      {hint && required && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
    </label>
  );
}

/* ---------------- Stage 2: Generating ---------------- */

function GeneratingStage({ progress, job, prefs, skills }: any) {
  const steps = [
    { id: "analyze", label: "Analyzing Job Description", desc: "Extracting key requirements and responsibilities", icon: Search, at: 20 },
    { id: "match", label: "Matching Your Profile", desc: "Matching your skills and experience with the job", icon: User, at: 45 },
    { id: "gen", label: "Generating Content", desc: "Crafting personalized content for you", icon: Wand2, at: 70 },
    { id: "opt", label: "Optimizing for Impact", desc: "Enhancing tone, clarity and engagement", icon: Star, at: 90 },
    { id: "final", label: "Finalizing Letter", desc: "Polishing and preparing your cover letter", icon: ClipboardCheck, at: 100 },
  ];
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="rounded-3xl border border-border bg-white p-8 sm:p-12 shadow-sm text-center overflow-hidden relative">
        <motion.div
          aria-hidden
          className="absolute inset-0 -z-0 opacity-40"
          initial={{ backgroundPosition: "0% 50%" }}
          animate={{ backgroundPosition: "100% 50%" }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
          style={{
            backgroundImage: "radial-gradient(1200px 200px at 10% 30%, rgba(59,130,246,0.08), transparent), radial-gradient(1200px 200px at 90% 60%, rgba(139,92,246,0.08), transparent)",
            backgroundSize: "200% 100%",
          }}
        />
        <div className="relative">
          <h2 className="text-3xl sm:text-4xl font-bold"><span className="text-primary">AI</span> is crafting your cover letter <Sparkles className="inline size-6 text-primary" /></h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-slate-600">Our AI is analyzing the job details and your profile to create a personalized, impactful cover letter.</p>

          <div className="mx-auto mt-8 relative grid h-56 w-56 place-items-center">
            <svg viewBox="0 0 120 120" className="absolute inset-0">
              <circle cx="60" cy="60" r="52" fill="none" stroke="#DBEAFE" strokeWidth="10" />
              <motion.circle
                cx="60" cy="60" r="52" fill="none" stroke="hsl(var(--primary))" strokeWidth="10" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 52}
                animate={{ strokeDashoffset: (1 - progress / 100) * 2 * Math.PI * 52 }}
                transition={{ duration: 0.4 }}
                transform="rotate(-90 60 60)"
              />
            </svg>
            <div className="text-center">
              <div className="grid h-12 w-12 mx-auto place-items-center rounded-full bg-primary/10 text-primary"><Wand2 className="size-6" /></div>
              <div className="mt-3 text-4xl font-black text-primary tabular-nums">{Math.round(progress)}<span className="text-lg">%</span></div>
              <div className="text-xs text-slate-500">Generating...</div>
            </div>
          </div>

          <div className="mx-auto mt-8 max-w-xl rounded-xl border border-border bg-secondary/30 p-3 text-sm text-slate-700">
            <Lightbulb className="mr-1.5 inline size-4 text-amber-500" /> Tip: The more details you provide, the better and more personalized your cover letter will be.
          </div>

          <ol className="mt-10 grid gap-3 sm:grid-cols-5">
            {steps.map((s) => {
              const done = progress >= s.at;
              const active = !done && progress >= (s.at - 25);
              return (
                <li key={s.id} className="rounded-2xl border border-border bg-white p-3 text-left">
                  <div className={`grid h-9 w-9 place-items-center rounded-full ${done ? "bg-emerald-100 text-emerald-600" : active ? "bg-primary/10 text-primary" : "bg-slate-100 text-slate-400"}`}>
                    <s.icon className="size-4" />
                  </div>
                  <div className="mt-2 text-xs font-bold">{s.label}</div>
                  <div className="text-[11px] text-slate-600">{s.desc}</div>
                  <div className="mt-2">
                    {done ? <CheckCircle2 className="size-4 text-emerald-500" /> : active ? <Loader2 className="size-4 animate-spin text-primary" /> : <span className="inline-block h-4 w-4 rounded-full border border-dashed border-slate-300" />}
                  </div>
                </li>
              );
            })}
          </ol>

          <p className="mt-6 text-xs text-slate-500 inline-flex items-center gap-1.5"><ShieldCheck className="size-3.5" /> Your data is secure and will never be shared.</p>
        </div>
      </div>

      <aside className="rounded-3xl border border-border bg-white p-5 shadow-sm h-fit">
        <div className="flex items-center justify-between">
          <div className="text-sm font-bold">Job Details</div>
          <span className="text-[11px] text-slate-500">Read-only</span>
        </div>
        <div className="mt-4 space-y-3 text-sm">
          <Row icon={Briefcase} title={job.title} sub={job.company} />
          {job.hiringManager && <Row icon={User} title={job.hiringManager} sub="Hiring Manager" />}
          {job.companyLocation && <Row icon={MapPin} title={job.companyLocation} sub="Location" />}
        </div>
        <div className="mt-5 space-y-3">
          <MetaChip label="Experience Level" value={prefs.level} tone="primary" />
          <MetaChip label="Tone" value={prefs.tone} tone="emerald" />
          <MetaChip label="Length" value={prefs.length} tone="violet" />
        </div>
        <div className="mt-5">
          <div className="text-xs font-semibold">Key Skills</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {skills.map((s: string) => <span key={s} className="rounded-full bg-primary/5 border border-primary/10 px-2 py-1 text-[11px] font-semibold text-primary">{s}</span>)}
          </div>
        </div>
      </aside>
    </div>
  );
}

function Row({ icon: Ic, title, sub }: { icon: any; title: string; sub: string }) {
  return (
    <div className="flex items-start gap-3">
      <div className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-600"><Ic className="size-4" /></div>
      <div>
        <div className="font-semibold">{title}</div>
        <div className="text-xs text-slate-500">{sub}</div>
      </div>
    </div>
  );
}
function MetaChip({ label, value, tone }: { label: string; value: string; tone: "primary" | "emerald" | "violet" }) {
  const cls = tone === "primary" ? "bg-primary/10 text-primary" : tone === "emerald" ? "bg-emerald-100 text-emerald-700" : "bg-violet-100 text-violet-700";
  return (
    <div>
      <div className="text-xs font-semibold text-slate-500">{label}</div>
      <div className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${cls}`}>{value}</div>
    </div>
  );
}

/* ---------------- Stage 3: Edit ---------------- */

function EditStage({
  result, body, setBody, candidate, job, prefs, setPrefs, skills, setSkills,
  previewZoom, setPreviewZoom, previewDevice, setPreviewDevice, onRewrite, onNext,
}: any) {
  const words = body.trim().split(/\s+/).filter(Boolean).length;
  const chars = body.length;
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const [fullscreen, setFullscreen] = useState(false);

  const wrapSelection = (before: string, after = before) => {
    const el = editorRef.current;
    if (!el) return;
    const s = el.selectionStart, e = el.selectionEnd;
    const sel = body.slice(s, e) || "text";
    const next = body.slice(0, s) + before + sel + after + body.slice(e);
    setBody(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(s + before.length, s + before.length + sel.length);
    });
  };
  const prefixLines = (prefix: string) => {
    const el = editorRef.current;
    if (!el) return;
    const s = el.selectionStart, e = el.selectionEnd;
    const before = body.slice(0, s);
    const sel = body.slice(s, e) || "item";
    const after = body.slice(e);
    const lines = sel.split("\n").map((l, i) => `${typeof prefix === "string" && prefix.includes("%d") ? prefix.replace("%d", String(i + 1)) : prefix}${l}`).join("\n");
    setBody(before + lines + after);
  };
  const printLetter = () => {
    const html = `<html><head><title>Cover Letter</title><style>body{font-family:Georgia,serif;padding:48px;max-width:720px;margin:auto;color:#0b1220;line-height:1.6}h1{font-size:26px;margin:0}small{color:#64748b}hr{border:0;border-top:1px solid #e6eaf2;margin:16px 0}p{white-space:pre-wrap}</style></head><body><h1>${candidate.name}</h1><small>${[candidate.email, candidate.phone].filter(Boolean).join(" · ")}</small><hr/><small>${new Date().toLocaleDateString("en-US",{year:"numeric",month:"long",day:"numeric"})}</small><p>${(job.hiringManager||"Hiring Manager")}<br/>${job.company}${job.companyLocation?`<br/>${job.companyLocation}`:""}</p><p>${body.replace(/</g,"&lt;")}</p></body></html>`;
    const w = window.open("", "_blank", "width=800,height=900");
    if (!w) { toast.error("Please allow pop-ups to print."); return; }
    w.document.write(html); w.document.close(); setTimeout(() => w.print(), 250);
  };

  return (
    <div>
      {/* Score + preview controls row */}
      <div className="grid gap-3 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-3 grid-cols-2 sm:grid-cols-5">
          {[
            { l: "Overall Score", v: `${result.scores.overall}`, s: "/100", c: "text-emerald-600 bg-emerald-50", i: ShieldCheck },
            { l: "Keyword Match", v: `${result.scores.keywordMatch}%`, c: "text-blue-600 bg-blue-50", i: Target },
            { l: "Personalization", v: `${result.scores.personalization}%`, c: "text-violet-600 bg-violet-50", i: User },
            { l: "Professional Tone", v: `${result.scores.tone}%`, c: "text-amber-600 bg-amber-50", i: Sparkles },
            { l: "Recruiter Appeal", v: `${result.scores.recruiterAppeal}%`, c: "text-rose-600 bg-rose-50", i: Star },
          ].map((k) => (
            <div key={k.l} className="rounded-2xl border border-border bg-white p-3 shadow-sm">
              <div className="flex items-start justify-between">
                <div className={`grid h-8 w-8 place-items-center rounded-lg ${k.c}`}><k.i className="size-4" /></div>
                <div className="text-right text-[11px] text-slate-500">{k.l}</div>
              </div>
              <div className="mt-2 text-xl font-black tabular-nums">{k.v}<span className="text-[10px] font-medium text-slate-400">{k.s || ""}</span></div>
              <div className="text-[11px] font-semibold text-emerald-600">Excellent</div>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-border bg-white p-3 shadow-sm flex items-center justify-between gap-3">
          <div className="text-sm font-bold">Live Preview</div>
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-border p-0.5">
              <button onClick={() => setPreviewDevice("desktop")} className={`grid h-7 w-8 place-items-center rounded ${previewDevice === "desktop" ? "bg-primary text-white" : "text-slate-500"}`} aria-label="Desktop"><Monitor className="size-3.5" /></button>
              <button onClick={() => setPreviewDevice("mobile")} className={`grid h-7 w-8 place-items-center rounded ${previewDevice === "mobile" ? "bg-primary text-white" : "text-slate-500"}`} aria-label="Mobile"><Smartphone className="size-3.5" /></button>
            </div>
            <button onClick={() => setPreviewZoom(Math.max(50, previewZoom - 10))} className="grid h-8 w-8 place-items-center rounded-lg border border-border" aria-label="Zoom out"><ChevronLeft className="size-4" /></button>
            <span className="min-w-[48px] text-center text-xs font-semibold">{previewZoom}%</span>
            <button onClick={() => setPreviewZoom(Math.min(150, previewZoom + 10))} className="grid h-8 w-8 place-items-center rounded-lg border border-border" aria-label="Zoom in"><ChevronRight className="size-4" /></button>
          </div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 xl:grid-cols-[260px_minmax(0,1fr)_minmax(0,1fr)_300px]">
        {/* Left: Settings */}
        <aside className="rounded-2xl border border-border bg-white p-5 shadow-sm h-fit space-y-4">
          <div className="text-sm font-bold">Cover Letter Settings</div>
          <div>
            <div className="text-xs font-semibold mb-1.5">Tone</div>
            <select value={prefs.tone} onChange={(e) => setPrefs({ ...prefs, tone: e.target.value })} className={inp}>
              {TONES.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <div className="text-xs font-semibold mb-1.5">Length</div>
            <select value={prefs.length} onChange={(e) => setPrefs({ ...prefs, length: e.target.value })} className={inp}>
              {LENGTHS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <div className="text-xs font-semibold mb-1.5">Template</div>
            <div className={`${inp} flex items-center gap-2`}>
              <FileText className="size-4 text-primary" />
              <div className="flex-1 truncate">
                <div className="text-xs font-bold">Modern Professional</div>
                <div className="text-[10px] text-slate-500">Clean and professional layout</div>
              </div>
            </div>
          </div>
          <div>
            <div className="text-xs font-semibold mb-1.5">Language</div>
            <select value={prefs.language} onChange={(e) => setPrefs({ ...prefs, language: e.target.value })} className={inp}>
              {LANGS.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <div className="text-xs font-semibold mb-1.5">Company Name</div>
            <input readOnly value={job.company} className={inp} />
          </div>
          <div>
            <div className="text-xs font-semibold mb-1.5">Role</div>
            <input readOnly value={job.title} className={inp} />
          </div>
          <div>
            <div className="text-xs font-semibold mb-2">Key Skills to Highlight</div>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s: string) => (
                <span key={s} className="inline-flex items-center gap-1 rounded-full bg-primary/5 border border-primary/10 px-2 py-1 text-[11px] font-semibold text-primary">
                  {s}
                  <button onClick={() => setSkills(skills.filter((x: string) => x !== s))} aria-label="Remove"><X className="size-3" /></button>
                </span>
              ))}
            </div>
          </div>
          <button onClick={() => onRewrite("Rewrite the entire letter with a fresh angle, keeping tone and length.")} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary/10 px-3 py-2.5 text-xs font-bold text-primary hover:bg-primary/15">
            <Wand2 className="size-3.5" /> Regenerate with AI
          </button>
          <button onClick={() => onRewrite("Rewrite the entire letter to be more concise and impactful.")} className="w-full inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-white px-3 py-2.5 text-xs font-bold hover:bg-secondary/40">
            <RefreshCw className="size-3.5" /> Rewrite Entire Letter
          </button>
          <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50 p-3">
            <div className="flex items-center gap-2 text-sm font-bold text-violet-800">AI Assistant <span className="rounded bg-violet-200 px-1.5 py-0.5 text-[10px]">BETA</span></div>
            <p className="mt-1 text-xs text-violet-700">Get AI suggestions to improve your cover letter.</p>
            <button onClick={() => onRewrite("Suggest and apply your best improvements to opening, achievement, and closing.")} className="mt-2 w-full inline-flex items-center justify-center gap-2 rounded-lg bg-white border border-violet-200 px-3 py-2 text-xs font-bold text-violet-700">
              <Sparkles className="size-3.5" /> Open AI Assistant
            </button>
          </div>
        </aside>

        {/* Middle: Editor */}
        <section className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-2">
            <div className="flex flex-wrap items-center gap-1">
              <select className="rounded-md border border-border bg-white px-2 py-1 text-xs font-semibold"><option>Normal</option><option>Heading</option></select>
              <span className="mx-1 h-5 w-px bg-border" />
              <ToolBtn onClick={() => wrapSelection("**")}><strong>B</strong></ToolBtn>
              <ToolBtn onClick={() => wrapSelection("*")}><em>I</em></ToolBtn>
              <ToolBtn onClick={() => wrapSelection("__")}><span className="underline">U</span></ToolBtn>
              <span className="mx-1 h-5 w-px bg-border" />
              <ToolBtn onClick={() => prefixLines("• ")}>•</ToolBtn>
              <ToolBtn onClick={() => prefixLines("1. ")}>1.</ToolBtn>
              <ToolBtn onClick={() => prefixLines("  ")}>⇥</ToolBtn>
              <ToolBtn onClick={() => { const url = prompt("Link URL"); if (url) wrapSelection("[", `](${url})`); }}>🔗</ToolBtn>
              <ToolBtn onClick={() => { if (confirm("Reset to generated version?")) setBody(result.body); }}>↺</ToolBtn>
              <span className="mx-1 h-5 w-px bg-border" />
              <button onClick={() => onRewrite("Polish the writing while keeping meaning.")} className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary hover:bg-primary/15">
                <Wand2 className="size-3.5" /> AI Rewrite
              </button>
            </div>
            <button onClick={() => setFullscreen(true)} className="grid h-8 w-8 place-items-center rounded-lg border border-border" aria-label="Fullscreen"><Maximize2 className="size-4" /></button>
          </div>
          <textarea
            ref={editorRef}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="min-h-[580px] flex-1 w-full resize-none bg-white p-5 sm:p-6 font-serif text-[13.5px] leading-7 outline-none"
            spellCheck
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border p-3 text-xs text-slate-600">
            <div className="flex flex-wrap items-center gap-4">
              <span>Words: <b className="text-slate-800">{words}</b></span>
              <span>Characters: <b className="text-slate-800">{chars}</b></span>
              <span className="inline-flex items-center gap-1 text-emerald-600"><CheckCircle2 className="size-3.5" /> All changes saved</span>
            </div>
            <div className="flex items-center gap-3">
              <span>Suggestions: <b className="text-slate-800">{result.suggestions.length}</b></span>
              <button onClick={() => onRewrite("Apply the highest-impact improvements suggested.")} className="inline-flex items-center gap-1 rounded-lg bg-amber-50 border border-amber-200 px-2.5 py-1 font-semibold text-amber-700"><Lightbulb className="size-3.5" /> Check for Improvements</button>
            </div>
          </div>
        </section>

        {/* Right-middle: Preview */}
        <section className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="border-b border-border p-3 text-sm font-bold">Live Preview</div>
          <div className="bg-slate-50 p-4 overflow-auto flex-1">
            <div
              className="mx-auto rounded-lg bg-white shadow-lg ring-1 ring-slate-200 origin-top"
              style={{
                width: previewDevice === "mobile" ? 320 : "100%",
                maxWidth: previewDevice === "mobile" ? 320 : 560,
                transform: `scale(${previewZoom / 100})`,
                transformOrigin: "top center",
              }}
            >
              <LetterPreview candidate={candidate} job={job} body={body} />
            </div>
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border p-3 text-xs">
            <div className="inline-flex items-center gap-2 text-slate-500">
              <button className="grid h-7 w-7 place-items-center rounded border border-border"><ChevronLeft className="size-4" /></button>
              <span>1 / 1</span>
              <button className="grid h-7 w-7 place-items-center rounded border border-border"><ChevronRight className="size-4" /></button>
            </div>
            <button onClick={printLetter} className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-1.5 font-semibold hover:bg-secondary/40"><FileText className="size-3.5" /> Print Preview</button>
          </div>
        </section>

        {/* Right: Suggestions & Keywords */}
        <aside className="space-y-4">
          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold">AI Suggestions</div>
              <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">{result.suggestions.length}</span>
            </div>
            <div className="mt-3 space-y-3">
              {result.suggestions.map((s: CoverLetterResult["suggestions"][number]) => (
                <div key={s.id} className="rounded-xl border border-border p-3">
                  <div className="flex items-center justify-between">
                    <div className="text-sm font-bold">{s.title}</div>
                    {s.badge && <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-bold text-primary">{s.badge}</span>}
                  </div>
                  <p className="mt-1 text-xs text-slate-600">{s.description}</p>
                  <button onClick={() => onRewrite(`${s.title}: ${s.description}`)} className="mt-2 w-full rounded-lg border border-primary/30 bg-primary/5 py-1.5 text-xs font-bold text-primary hover:bg-primary/10">Apply</button>
                </div>
              ))}
              <button className="w-full rounded-lg border border-border py-2 text-xs font-semibold hover:bg-secondary/40">See All Suggestions</button>
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
            <div className="text-sm font-bold">Keyword Match</div>
            <div className="mt-3">
              <div className="text-xs font-semibold text-slate-500">Matched ({result.matchedKeywords.length})</div>
              <ul className="mt-2 space-y-1.5 text-sm">
                {result.matchedKeywords.map((k: string) => (
                  <li key={k} className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-500" /> {k}</li>
                ))}
              </ul>
            </div>
            {result.missingKeywords.length > 0 && (
              <div className="mt-4">
                <div className="text-xs font-semibold text-slate-500">Missing ({result.missingKeywords.length})</div>
                <ul className="mt-2 space-y-1.5 text-sm">
                  {result.missingKeywords.map((k: string) => (
                    <li key={k} className="flex items-center gap-2 text-slate-700"><span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400" /> {k}</li>
                  ))}
                </ul>
              </div>
            )}
            <button onClick={() => onRewrite(`Weave these missing keywords naturally: ${result.missingKeywords.join(", ")}`)} className="mt-4 w-full rounded-lg border border-primary/30 bg-primary/5 py-2 text-xs font-bold text-primary hover:bg-primary/10">Improve Match</button>
          </div>
        </aside>
      </div>

      {/* Sticky bottom bar */}
      <div className="mt-6 sticky bottom-3 z-20">
        <div className="rounded-2xl border border-border bg-white/95 backdrop-blur p-3 shadow-lg flex flex-wrap items-center justify-between gap-2">
          <button onClick={() => { localStorage.setItem("cl-draft", JSON.stringify({ body, job, candidate, prefs })); toast.success("Draft saved locally"); }} className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40"><Save className="size-4" /> Save Draft</button>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={async () => { try { await navigator.clipboard.writeText(body); toast.success("Copied"); } catch { toast.error("Copy failed"); } }} className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40"><Copy className="size-4" /> Copy to Clipboard</button>
            <button onClick={async () => { const t = toast.loading("Preparing DOCX..."); try { await downloadLetterDocx({ source: "scratch", candidate, job, tone: prefs.tone, experienceLevel: "", length: prefs.length, skills, language: prefs.language } as any, body); toast.success("DOCX downloaded", { id: t }); } catch { toast.error("Download failed", { id: t }); } }} className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40"><FileCheck2 className="size-4" /> Download DOCX</button>
            <button onClick={async () => { const t = toast.loading("Preparing PDF..."); try { await downloadLetterPdf({ source: "scratch", candidate, job, tone: prefs.tone, experienceLevel: "", length: prefs.length, skills, language: prefs.language } as any, body); toast.success("PDF downloaded", { id: t }); } catch { toast.error("Download failed", { id: t }); } }} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow hover:bg-primary/90"><Download className="size-4" /> Download PDF</button>
            <button onClick={onNext} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow hover:bg-blue-700"><ArrowRight className="size-4" /> Next: Export</button>
          </div>
        </div>
      </div>

      {/* Fullscreen editor */}
      <AnimatePresence>
        {fullscreen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-slate-900/60 p-4 sm:p-8" onClick={() => setFullscreen(false)}>
            <motion.div initial={{ scale: 0.96, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.96, opacity: 0 }} onClick={(e) => e.stopPropagation()} className="mx-auto h-full max-w-4xl rounded-2xl bg-white p-6 shadow-2xl flex flex-col">
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold">Editor — Fullscreen</div>
                <button onClick={() => setFullscreen(false)} className="grid h-8 w-8 place-items-center rounded-lg border border-border" aria-label="Close"><X className="size-4" /></button>
              </div>
              <textarea value={body} onChange={(e) => setBody(e.target.value)} className="mt-3 flex-1 w-full resize-none rounded-xl border border-border bg-white p-5 font-serif text-[14px] leading-7 outline-none" />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}


function ToolBtn({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) {
  return (
    <button onClick={onClick} type="button" className="rounded-md px-2 py-1 text-xs font-semibold text-slate-700 hover:bg-secondary/60">
      {children}
    </button>
  );
}

/* ---------------- Letter preview ---------------- */

function LetterPreview({ candidate, job, body }: any) {
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  return (
    <article className="p-6 text-[12px] leading-6 text-slate-800">
      <h3 className="text-xl font-black">{candidate.name}</h3>
      <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-slate-500">
        {candidate.email && <span className="inline-flex items-center gap-1"><Mail className="size-3" />{candidate.email}</span>}
        {candidate.phone && <span className="inline-flex items-center gap-1"><Phone className="size-3" />{candidate.phone}</span>}
        {candidate.linkedin && <span className="inline-flex items-center gap-1 text-primary underline"><Linkedin className="size-3" />LinkedIn</span>}
      </div>
      <hr className="my-3 border-slate-200" />
      <div className="text-[11px] text-slate-500">{date}</div>
      <div className="mt-3">
        {job.hiringManager && <div className="font-semibold">{job.hiringManager}</div>}
        {job.hiringManager && <div className="text-slate-500">Hiring Manager</div>}
        <div>{job.company}</div>
        {job.companyLocation && <div>{job.companyLocation}</div>}
      </div>
      <div className="mt-4 whitespace-pre-wrap">{body}</div>
    </article>
  );
}

/* ---------------- Stage 4: Export ---------------- */

function ExportStage({ input, body, result, format, setFormat, onBack }: any) {
  const [saveToDocs, setSaveToDocs] = useState(true);
  const [share, setShare] = useState(false);
  const [inclContact, setInclContact] = useState(true);
  const [inclDate, setInclDate] = useState(true);
  const [inclFilename, setInclFilename] = useState(true);
  const [filename, setFilename] = useState(`${input.candidate.name.replace(/\s+/g, "_")}_Cover_Letter_${input.job.company.replace(/\s+/g, "_")}_${input.job.title.replace(/\s+/g, "_")}`);
  const [previewZoom, setPreviewZoom] = useState(100);

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(letterToPlainText(input, body));
      toast.success("Copied to clipboard");
    } catch {
      toast.error("Copy failed");
    }
  };
  const shareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Share link copied");
    } catch {
      toast.error("Copy failed");
    }
  };
  const doDownload = async () => {
    const t = toast.loading("Preparing file...");
    try {
      if (format === "pdf") await downloadLetterPdf(input, body);
      else if (format === "docx") await downloadLetterDocx(input, body);
      else {
        const blob = new Blob([letterToPlainText(input, body)], { type: "text/plain;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a"); a.href = url; a.download = `${filename}.txt`; a.click(); URL.revokeObjectURL(url);
      }
      toast.success("Downloaded", { id: t });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Download failed", { id: t });
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-3xl sm:text-4xl font-bold">Your Cover Letter is Ready! 🎉</h2>
          <p className="mt-1.5 text-sm text-slate-600">Great job! Your cover letter is polished and ready to impress recruiters.</p>
        </div>
        <button onClick={onBack} className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold shadow-sm">
          <RefreshCw className="size-3.5" /> Edit Again
        </button>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="space-y-6">
          <div className="grid gap-3 sm:grid-cols-4">
            {[
              { l: "Overall Score", v: `${result.scores.overall}`, s: "/100", i: CheckCircle2, c: "text-emerald-600 bg-emerald-50" },
              { l: "Keyword Match", v: `${result.scores.keywordMatch}%`, i: Target, c: "text-blue-600 bg-blue-50" },
              { l: "Personalization", v: `${result.scores.personalization}%`, i: User, c: "text-violet-600 bg-violet-50" },
              { l: "Recruiter Appeal", v: `${result.scores.recruiterAppeal}%`, i: Star, c: "text-amber-600 bg-amber-50" },
            ].map((k) => (
              <div key={k.l} className="rounded-2xl border border-border bg-white p-4 shadow-sm">
                <div className={`grid h-9 w-9 place-items-center rounded-xl ${k.c}`}><k.i className="size-4" /></div>
                <div className="mt-2 text-xs font-semibold text-slate-500">{k.l}</div>
                <div className="text-2xl font-black tabular-nums">{k.v}<span className="text-xs font-medium text-slate-400">{k.s || ""}</span></div>
                <div className="text-xs font-semibold text-emerald-600">Excellent</div>
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-border bg-white p-5 sm:p-6 shadow-sm">
            <div className="text-sm font-bold">Choose Export Format</div>
            <p className="mt-1 text-xs text-slate-600">Select the format that works best for your needs.</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {[
                { id: "pdf", title: "Download as PDF", desc: "Best for sharing and printing.", bullets: ["ATS-friendly format", "Maintains formatting"], color: "text-rose-600 bg-rose-50" },
                { id: "docx", title: "Download as DOCX", desc: "Best for editing and customization.", bullets: ["Fully editable", "Microsoft Word format"], color: "text-blue-600 bg-blue-50" },
                { id: "text", title: "Copy as Text", desc: "Best for pasting in email or forms.", bullets: ["Plain text format", "Easy to paste anywhere"], color: "text-slate-600 bg-slate-100" },
              ].map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFormat(f.id as any)}
                  className={`rounded-2xl border-2 p-4 text-left transition ${format === f.id ? "border-primary bg-primary/5" : "border-border bg-white hover:border-primary/40"}`}
                >
                  <div className="flex items-start justify-between">
                    <div className={`grid h-11 w-11 place-items-center rounded-xl ${f.color}`}>
                      {f.id === "pdf" ? <FileText className="size-5" /> : f.id === "docx" ? <FileCheck2 className="size-5" /> : <FileText className="size-5" />}
                    </div>
                    <span className={`grid h-5 w-5 place-items-center rounded-full border-2 ${format === f.id ? "border-primary bg-primary" : "border-slate-300"}`}>
                      {format === f.id && <span className="h-2 w-2 rounded-full bg-white" />}
                    </span>
                  </div>
                  <div className="mt-3 text-sm font-bold">{f.title}</div>
                  <div className="text-xs text-slate-600">{f.desc}</div>
                  <ul className="mt-2 space-y-1 text-xs">
                    {f.bullets.map((b) => <li key={b} className="inline-flex items-center gap-1.5"><CheckCircle2 className="size-3.5 text-emerald-500" />{b}</li>)}
                  </ul>
                </button>
              ))}
            </div>

            <div className="mt-6">
              <div className="text-sm font-bold">Additional Options</div>
              <div className="mt-3 grid gap-3 sm:grid-cols-3">
                <Toggle label="Include my contact information" desc="Add your name, email, phone, and LinkedIn" checked={inclContact} onChange={setInclContact} />
                <Toggle label="Include date and address" desc="Add date, hiring manager name and company address" checked={inclDate} onChange={setInclDate} />
                <Toggle label="Add file name" desc="Use a custom name for the exported file" checked={inclFilename} onChange={setInclFilename} />
              </div>
              {inclFilename && (
                <div className="mt-3">
                  <div className="text-xs font-semibold">File Name</div>
                  <div className="mt-1 flex items-center gap-2 rounded-xl border border-border bg-secondary/20 px-3">
                    <input value={filename} onChange={(e) => setFilename(e.target.value)} className="flex-1 h-11 bg-transparent text-sm outline-none" />
                    <span className="text-xs font-semibold text-slate-500">.{format === "text" ? "txt" : format}</span>
                    <CheckCircle2 className="size-4 text-emerald-500" />
                  </div>
                </div>
              )}
              <div className="mt-4 grid gap-2 sm:grid-cols-2">
                <Toggle label="Save to My Documents" desc="Save a copy in your ShortlistAI documents" checked={saveToDocs} onChange={setSaveToDocs} />
                <Toggle label={<>Shareable Link <span className="ml-1 rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-700">PRO</span></>} desc="Create a shareable link for this cover letter" checked={share} onChange={setShare} />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-border bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <div className="text-sm font-bold">Cover Letter Preview</div>
            <div className="flex items-center gap-1">
              <button onClick={() => setPreviewZoom(Math.max(50, previewZoom - 10))} className="grid h-7 w-7 place-items-center rounded border border-border" aria-label="Zoom out"><ChevronLeft className="size-4" /></button>
              <span className="min-w-[46px] text-center text-xs font-semibold">{previewZoom}%</span>
              <button onClick={() => setPreviewZoom(Math.min(150, previewZoom + 10))} className="grid h-7 w-7 place-items-center rounded border border-border" aria-label="Zoom in"><ChevronRight className="size-4" /></button>
              <button className="ml-1 grid h-7 w-7 place-items-center rounded border border-border" aria-label="Fullscreen"><Maximize2 className="size-4" /></button>
            </div>
          </div>
          <div className="mt-3 rounded-xl bg-slate-50 p-4">
            <div className="mx-auto rounded-lg bg-white shadow ring-1 ring-slate-200 overflow-hidden" style={{ transform: `scale(${previewZoom / 100})`, transformOrigin: "top center" }}>
              <LetterPreview candidate={input.candidate} job={input.job} body={body} />
            </div>
          </div>
          <div className="mt-4 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-emerald-600" />
            <div>
              <div className="font-bold text-emerald-800">Your data is secure and private.</div>
              <div className="text-emerald-700/80">We never share your information with third parties.</div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky footer */}
      <div className="mt-6 sticky bottom-3 z-10">
        <div className="rounded-2xl border border-border bg-white p-3 shadow-lg flex flex-wrap items-center justify-between gap-2">
          <button className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40"><Save className="size-4" /> Save Draft</button>
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={copyText} className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40"><Copy className="size-4" /> Copy to Clipboard</button>
            <button onClick={shareLink} className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40"><Share2 className="size-4" /> Share</button>
            <button onClick={() => { setFormat("pdf"); doDownload(); }} className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground shadow"><Download className="size-4" /> Download PDF</button>
            <button onClick={() => { setFormat("docx"); doDownload(); }} className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-bold text-white shadow"><FileCheck2 className="size-4" /> Download DOCX</button>
            <button className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700"><CheckCircle2 className="size-4" /> Done</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, desc, checked, onChange }: { label: React.ReactNode; desc: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border p-3 hover:bg-secondary/30">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="mt-1 h-4 w-4 rounded border-border accent-primary" />
      <div>
        <div className="text-sm font-semibold">{label}</div>
        <div className="mt-0.5 text-xs text-slate-500">{desc}</div>
      </div>
    </label>
  );
}
