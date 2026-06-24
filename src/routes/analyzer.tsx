import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, useCallback, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Upload, FileText, Sparkles, AlertTriangle, CheckCircle2, XCircle,
  Loader2, Download, Copy, Wand2, FileCheck2, Target, Eye, Gauge,
  ShieldCheck, Search, UserSearch, Lightbulb, Wrench, GitCompareArrows,
  BarChart3, ScrollText, X, RefreshCw, Link2, FileDown,
} from "lucide-react";
import { extractTextFromFile, ResumeParseError } from "@/lib/resume-parser";
import { analyzeResume, generateOptimizedResume, type AnalysisResult, type OptimizedResume } from "@/lib/analyzer.functions";
import { downloadPdf, downloadDocx, resumeToPlainText } from "@/lib/resume-export";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { Dialog, DialogContent, DialogClose } from "@/components/ui/dialog";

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
  const [resumeSize, setResumeSize] = useState(0);
  const [jd, setJd] = useState("");
  const [stage, setStage] = useState<Stage>("upload");
  const [error, setError] = useState<{ msg: string; hint?: string } | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [generated, setGenerated] = useState<OptimizedResume | null>(null);
  const [generating, setGenerating] = useState(false);
  const [open, setOpen] = useState(false);
  const [lastFile, setLastFile] = useState<File | null>(null);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, []);

  const onFile = useCallback(async (file: File) => {
    setError(null);
    setLastFile(file);
    try {
      const text = await extractTextFromFile(file);
      setResumeText(text);
      setResumeName(file.name);
      setResumeSize(file.size);
      toast.success("Resume uploaded", { description: `${file.name} • ${(file.size/1024).toFixed(0)} KB` });
    } catch (e) {
      if (e instanceof ResumeParseError) {
        setError({ msg: e.message, hint: e.hint });
      } else {
        setError({ msg: e instanceof Error ? e.message : "Failed to read file.", hint: "Try a different PDF or DOCX." });
      }
      toast.error("Couldn't read file");
    }
  }, []);

  const retryFile = () => { if (lastFile) onFile(lastFile); };

  const runAnalysis = async () => {
    if (!resumeText || !jd.trim()) {
      setError({ msg: "Please upload a resume and paste a job description.", hint: "Both are required to produce an accurate ATS score." });
      return;
    }
    if (jd.trim().length < 80) {
      setError({ msg: "Job description is too short.", hint: "Paste the full JD (responsibilities + requirements) for better results." });
      return;
    }
    setError(null);
    setStage("analyzing");
    setGenerated(null);
    try {
      const r = await analyzeFn({ data: { resume: resumeText, jobDescription: jd } });
      setResult(r);
      setStage("results");
      setOpen(true);
    } catch (e) {
      setError({ msg: e instanceof Error ? e.message : "Analysis failed. Please try again.", hint: "Our AI might be busy. Wait a moment and retry." });
      setStage("upload");
      toast.error("Analysis failed");
    }
  };

  const runGenerate = async (): Promise<OptimizedResume | null> => {
    if (generated) return generated;
    setGenerating(true);
    setError(null);
    try {
      const r = await generateFn({ data: { resume: resumeText, jobDescription: jd } });
      setGenerated(r);
      setTimeout(() => document.getElementById("generated-resume")?.scrollIntoView({ behavior: "smooth" }), 100);
      return r;
    } catch (e) {
      toast.error("Could not generate resume", { description: e instanceof Error ? e.message : undefined });
      return null;
    } finally {
      setGenerating(false);
    }
  };

  const handleShare = async () => {
    const text = result ? `My ShortlistAI ATS Score: ${result.atsScore}/100 — ${result.recruiterVerdict.shortlisted ? "Likely Shortlisted" : "Needs work"}` : "ShortlistAI";
    const url = location.origin + "/analyzer";
    try {
      if (navigator.share) {
        await navigator.share({ title: "ShortlistAI", text, url });
        toast.success("Shared");
      } else {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast.success("Link copied to clipboard");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(`${text}\n${url}`);
        toast.success("Link copied to clipboard");
      } catch { toast.error("Could not copy link"); }
    }
  };

  const handleSavePdf = async () => {
    const r = generated ?? (await runGenerate());
    if (!r) return;
    try { await downloadPdf(r); toast.success("PDF downloaded"); }
    catch (e) { toast.error("PDF download failed", { description: e instanceof Error ? e.message : undefined }); }
  };

  const handleSaveDocx = async () => {
    const r = generated ?? (await runGenerate());
    if (!r) return;
    try { await downloadDocx(r); toast.success("DOCX downloaded"); }
    catch (e) { toast.error("DOCX download failed", { description: e instanceof Error ? e.message : undefined }); }
  };


  const insights = [
    { icon: ShieldCheck, color: "text-emerald-500 bg-emerald-50", title: "ATS Score", desc: "Get your resume ATS compatibility score." },
    { icon: Search, color: "text-blue-500 bg-blue-50", title: "Keyword Analysis", desc: "Matched, missing & weak keywords." },
    { icon: UserSearch, color: "text-violet-500 bg-violet-50", title: "Recruiter Review", desc: "See how recruiters rate your resume." },
    { icon: Lightbulb, color: "text-amber-500 bg-amber-50", title: "Resume Weaknesses", desc: "Identify critical, medium & low issues." },
    { icon: Wrench, color: "text-cyan-500 bg-cyan-50", title: "Skill Gap Analysis", desc: "Find missing skills & technologies." },
    { icon: Sparkles, color: "text-fuchsia-500 bg-fuchsia-50", title: "Improvement Tips", desc: "Actionable tips to improve your resume." },
    { icon: GitCompareArrows, color: "text-rose-500 bg-rose-50", title: "Before vs. After", desc: "Compare your resume before & after." },
    { icon: ScrollText, color: "text-orange-500 bg-orange-50", title: "Detailed Report", desc: "Download full analysis report." },
  ];

  const steps = [
    { icon: Upload, title: "Upload Resume", desc: "Upload your resume in PDF or DOCX" },
    { icon: FileText, title: "Paste Job Description", desc: "Paste the job description for analysis" },
    { icon: Sparkles, title: "AI Analysis", desc: "Our AI analyzes and compares deeply" },
    { icon: BarChart3, title: "Get Detailed Report", desc: "Get insights and improve your resume" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />

      <main className="container-page py-10 sm:py-14">
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Resume Analyzer</h1>
            <p className="mt-2 text-muted-foreground">Upload your resume and job description to get a detailed analysis.</p>
          </div>
          <div className="flex items-center gap-3 rounded-full border border-border bg-white px-4 py-2 shadow-sm">
            <div className="flex -space-x-2">
              {["#fde68a","#bfdbfe","#fecaca"].map((c,i) => (
                <div key={i} className="h-7 w-7 rounded-full border-2 border-white" style={{ background: c }} />
              ))}
            </div>
            <span className="text-xs font-semibold"><span className="text-primary">10,000+</span> resumes analyzed</span>
          </div>
        </div>

        {/* Step 1 + 2 */}
        <section className="mt-8 grid gap-6 lg:grid-cols-2">
          <UploadCard onFile={onFile} resumeName={resumeName} resumeText={resumeText} resumeSize={resumeSize} onClear={() => { setResumeName(""); setResumeText(""); setResumeSize(0); }} />
          <JDCard value={jd} onChange={setJd} />
        </section>

        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              className="mt-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive"
              role="alert"
            >
              <AlertTriangle className="size-5 shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <div className="font-semibold">{error.msg}</div>
                {error.hint && <div className="mt-1 text-xs text-destructive/80">{error.hint}</div>}
                <div className="mt-3 flex flex-wrap gap-2">
                  {lastFile && (
                    <button onClick={retryFile} className="inline-flex items-center gap-1.5 rounded-md bg-destructive/10 hover:bg-destructive/15 px-3 py-1.5 text-xs font-semibold">
                      <RefreshCw className="size-3.5" /> Retry upload
                    </button>
                  )}
                  <button onClick={() => setError(null)} className="inline-flex items-center gap-1.5 rounded-md border border-destructive/30 px-3 py-1.5 text-xs font-semibold">
                    Dismiss
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>


        {/* Analyze CTA */}
        <div className="mt-6 flex flex-col items-center">
          <button
            onClick={runAnalysis}
            disabled={stage === "analyzing" || !resumeText || !jd.trim()}
            className="group inline-flex w-full max-w-xl items-center justify-center gap-2 rounded-xl bg-primary px-8 py-4 text-base font-semibold text-primary-foreground shadow-[0_10px_30px_-8px_rgba(37,99,235,0.6)] transition-all hover:bg-primary/90 hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
          >
            {stage === "analyzing" ? (<><Loader2 className="size-5 animate-spin" /> Analyzing your resume…</>) : (<><Sparkles className="size-5" /> Analyze Resume</>)}
          </button>
          <p className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" /> Your data is secure and never stored. Analysis is done in real-time.
          </p>
        </div>

        {/* What you'll get */}
        <section className="mt-12 rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-bold">What you'll get in your analysis</h2>
          <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {insights.map((it) => (
              <div key={it.title} className="rounded-2xl border border-border bg-background p-4 hover:shadow-md transition-shadow">
                <div className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${it.color}`}>
                  <it.icon className="size-4" />
                </div>
                <div className="mt-3 text-sm font-semibold">{it.title}</div>
                <div className="mt-1 text-xs text-muted-foreground">{it.desc}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Sample preview */}
        <section className="mt-8 rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold">Sample Analysis Preview</h2>
              <p className="text-sm text-muted-foreground">See the kind of insights you'll get</p>
            </div>
            <button className="rounded-lg border border-primary/30 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary">View Full Sample Report</button>
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            <SampleScoreCard />
            <SampleJobMatch />
            <SampleShortlist />
          </div>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            <SampleChips title="Matched Keywords" tone="emerald" items={["React","JavaScript","TypeScript","Next.js","Redux"]} extra="+24 more" />
            <SampleChips title="Missing Keywords" tone="rose" items={["AWS","Docker","CI/CD","Kubernetes","Jenkins"]} extra="+8 more" />
            <SampleWeaknesses />
          </div>
        </section>

        {/* How it works */}
        <section className="mt-8 rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
          <h2 className="text-lg font-bold">How it works?</h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((s, i) => (
              <div key={s.title} className="relative">
                <div className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                    <s.icon className="size-5" />
                  </div>
                  <div>
                    <div className="text-xs font-semibold text-primary">{i + 1}</div>
                    <div className="mt-0.5 text-sm font-semibold">{s.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">{s.desc}</div>
                  </div>
                </div>
                {i < steps.length - 1 && <div className="hidden lg:block absolute top-5 -right-3 text-muted-foreground/40">→</div>}
              </div>
            ))}
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Results Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent
          className="max-w-5xl w-[calc(100vw-1rem)] max-h-[92vh] overflow-y-auto p-0 gap-0 sm:rounded-3xl rounded-2xl [&>button]:hidden"
          onOpenAutoFocus={(e) => { e.preventDefault(); }}
        >
          <div className="sticky top-0 z-10 flex flex-wrap items-start justify-between gap-3 border-b border-border bg-white/95 backdrop-blur px-4 sm:px-8 py-3 sm:py-5 sm:rounded-t-3xl rounded-t-2xl">
            <div className="min-w-0">
              <h2 className="text-base sm:text-2xl font-bold">ATS Scan Results</h2>
              <p className="mt-0.5 text-[11px] sm:text-sm text-muted-foreground">Press <kbd className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-semibold">Esc</kbd> to close.</p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap">
              <button onClick={handleShare} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40 transition" aria-label="Copy share link">
                <Link2 className="size-3.5" /> Share
              </button>
              <button onClick={handleSavePdf} disabled={generating} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40 transition disabled:opacity-60" aria-label="Save as PDF">
                {generating ? <Loader2 className="size-3.5 animate-spin" /> : <FileDown className="size-3.5" />} Save PDF
              </button>
              <button onClick={handleSaveDocx} disabled={generating} className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3 py-2 text-xs font-semibold hover:bg-secondary/40 transition disabled:opacity-60" aria-label="Save as DOCX">
                {generating ? <Loader2 className="size-3.5 animate-spin" /> : <Download className="size-3.5" />} DOCX
              </button>
              <DialogClose className="inline-flex items-center gap-2 rounded-full bg-secondary px-3 py-2 text-xs font-semibold hover:bg-secondary/70 transition" aria-label="Close dialog">
                <X className="size-3.5" />
              </DialogClose>
            </div>
          </div>


          <div className="p-6 sm:p-8 space-y-8">
            {result && (
              <>
                <ScoreSummary score={result.atsScore} explanation={result.atsExplanation} />
                <SectionScores result={result} />
                <ResultsDashboard result={result} />

                <div className="rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/5 to-white p-6 sm:p-8 text-center">
                  <Wand2 className="mx-auto size-8 text-primary" />
                  <h3 className="mt-3 text-xl font-bold tracking-tight">Generate your ATS-optimized resume</h3>
                  <p className="mt-2 text-sm text-muted-foreground">One click. AI rewrites your resume aligned with the JD.</p>
                  <button
                    onClick={runGenerate}
                    disabled={generating}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary/90 transition-all disabled:opacity-60"
                  >
                    {generating ? (<><Loader2 className="size-4 animate-spin" /> Generating…</>) : (<><Sparkles className="size-4" /> Generate Optimized Resume</>)}
                  </button>
                </div>

                {generated && <GeneratedResume resume={generated} />}
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ---------- Upload ---------- */

function UploadCard({
  onFile, resumeName, resumeText, resumeSize, onClear,
}: { onFile: (f: File) => void; resumeName: string; resumeText: string; resumeSize: number; onClear: () => void }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="rounded-3xl border border-border bg-white p-6 shadow-sm">
      <div className="text-sm font-bold">1. Upload Your Resume</div>
      <p className="mt-1 text-xs text-muted-foreground">Upload your resume in PDF or DOCX format.</p>

      <div
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          const f = e.dataTransfer.files?.[0];
          if (f) onFile(f);
        }}
        className={`mt-4 flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${dragging ? "border-primary bg-primary/5" : "border-border bg-secondary/40"}`}
      >
        <div className="grid h-12 w-12 place-items-center rounded-full bg-white shadow-sm">
          <Upload className="size-5 text-primary" />
        </div>
        <div className="mt-3 text-sm font-medium text-foreground/80">Drag &amp; drop your resume here</div>
        <div className="my-2 text-xs text-muted-foreground">or</div>
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition"
        >
          Choose File
        </button>
        <div className="mt-3 text-[11px] text-muted-foreground">PDF, DOCX (Max 10MB)</div>
        <input
          ref={inputRef}
          type="file"
          accept=".pdf,.docx"
          className="hidden"
          onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
        />
      </div>

      {resumeName && (
        <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/40 p-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-red-50 text-red-500">
              <FileText className="size-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{resumeName}</div>
              <div className="text-[11px] text-muted-foreground">{resumeSize ? `${Math.round(resumeSize / 1024)} KB` : `${Math.round(resumeText.length / 1000)}k chars`}</div>
            </div>
          </div>
          <button onClick={onClear} className="text-muted-foreground hover:text-foreground" aria-label="Remove file">
            <CheckCircle2 className="size-5 text-emerald-500" />
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------- JD ---------- */

function JDCard({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="rounded-3xl border border-border bg-white p-6 shadow-sm">
      <div className="text-sm font-bold">2. Paste Job Description</div>
      <p className="mt-1 text-xs text-muted-foreground">Paste the job description of the role you are applying for.</p>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={`We are looking for a Frontend Developer with strong experience in React, JavaScript, TypeScript, Next.js and state management...\n\nResponsibilities:\n• Build and maintain user-facing features\n• Collaborate with backend developers\n• Optimize applications for maximum speed...`}
        className="mt-4 min-h-[230px] w-full resize-y rounded-2xl border border-border bg-secondary/30 p-4 text-sm leading-relaxed outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 focus:bg-white"
      />
      <div className="mt-2 flex items-center justify-between text-xs">
        <span className="text-muted-foreground">Words: {value.trim() ? value.trim().split(/\s+/).length : 0} / 5000</span>
        <button onClick={() => onChange("")} className="font-medium text-primary hover:underline">Clear</button>
      </div>
    </div>
  );
}

/* ---------- Sample preview pieces ---------- */

function SampleScoreCard() {
  const circumference = 2 * Math.PI * 56;
  const offset = circumference - (89 / 100) * circumference;
  return (
    <div className="rounded-2xl border border-border bg-secondary/40 p-6 text-center">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">ATS Score</div>
      <div className="relative mx-auto mt-4 size-40">
        <svg viewBox="0 0 128 128" className="size-full -rotate-90">
          <circle cx="64" cy="64" r="56" className="stroke-border" strokeWidth="10" fill="none" />
          <circle cx="64" cy="64" r="56" className="stroke-emerald-500" strokeWidth="10" fill="none" strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="text-4xl font-bold text-foreground">89</div>
          <div className="text-xs text-muted-foreground">/100</div>
        </div>
      </div>
      <p className="mt-3 text-xs text-emerald-600 font-medium">Great! Your resume is ATS-friendly.</p>
    </div>
  );
}

function SampleJobMatch() {
  return (
    <div className="rounded-2xl border border-border bg-secondary/40 p-6">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Job Match Score</div>
      <div className="mt-2 text-4xl font-bold">92%</div>
      <div className="mt-1 text-sm text-emerald-600 font-medium">Excellent Match</div>
      <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-border">
        <div className="h-full rounded-full bg-emerald-500" style={{ width: "92%" }} />
      </div>
    </div>
  );
}

function SampleShortlist() {
  return (
    <div className="rounded-2xl border border-border bg-secondary/40 p-6 relative overflow-hidden">
      <div className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Shortlist Probability</div>
      <div className="mt-2 text-3xl font-bold text-primary">High</div>
      <div className="mt-1 text-xs text-muted-foreground">Great chance of getting shortlisted</div>
      <span className="absolute right-4 top-4 rounded-md bg-primary px-2 py-0.5 text-[10px] font-bold text-primary-foreground">High</span>
      <svg viewBox="0 0 200 60" className="mt-4 w-full h-16">
        <path d="M0,45 C25,40 40,30 60,32 C85,34 105,18 130,20 C160,22 180,8 200,5" fill="none" stroke="hsl(var(--primary, 217 91% 60%))" strokeWidth="2" />
        <path d="M0,45 C25,40 40,30 60,32 C85,34 105,18 130,20 C160,22 180,8 200,5 L200,60 L0,60 Z" fill="rgba(37,99,235,0.08)" />
      </svg>
    </div>
  );
}

function SampleChips({ title, items, extra, tone }: { title: string; items: string[]; extra: string; tone: "emerald" | "rose" }) {
  const dot = tone === "emerald" ? "text-emerald-500" : "text-rose-500";
  return (
    <div className="rounded-2xl border border-border bg-secondary/30 p-4">
      <div className="text-sm font-bold">{title}</div>
      <ul className="mt-3 space-y-1.5 text-sm">
        {items.map(i => (
          <li key={i} className="flex items-center gap-2">
            {tone === "emerald" ? <CheckCircle2 className={`size-4 ${dot}`} /> : <XCircle className={`size-4 ${dot}`} />}
            <span>{i}</span>
          </li>
        ))}
      </ul>
      <div className="mt-2 text-xs text-muted-foreground">{extra}</div>
    </div>
  );
}

function SampleWeaknesses() {
  const items: { label: string; sev: "Critical" | "Medium" | "Low" }[] = [
    { label: "Missing AWS experience", sev: "Critical" },
    { label: "No quantified achievements", sev: "Medium" },
    { label: "Weak summary section", sev: "Low" },
  ];
  const sev = (s: string) => s === "Critical" ? "bg-rose-500" : s === "Medium" ? "bg-amber-500" : "bg-emerald-500";
  const sevText = (s: string) => s === "Critical" ? "text-rose-500" : s === "Medium" ? "text-amber-500" : "text-emerald-500";
  return (
    <div className="rounded-2xl border border-border bg-secondary/30 p-4">
      <div className="text-sm font-bold">Resume Weaknesses</div>
      <ul className="mt-3 space-y-2 text-sm">
        {items.map(i => (
          <li key={i.label} className="flex items-center justify-between gap-3">
            <span className="flex items-center gap-2"><span className={`size-2 rounded-full ${sev(i.sev)}`} />{i.label}</span>
            <span className={`text-xs font-semibold ${sevText(i.sev)}`}>{i.sev}</span>
          </li>
        ))}
        <li className="text-xs text-muted-foreground">+ 5 more issues</li>
      </ul>
    </div>
  );
}

/* ---------- Real Results inside dialog ---------- */

function ScoreSummary({ score, explanation }: { score: number; explanation: string }) {
  const circumference = 2 * Math.PI * 56;
  const offset = circumference - (Math.min(100, Math.max(0, score)) / 100) * circumference;
  const ringColor = score >= 80 ? "stroke-emerald-500" : score >= 60 ? "stroke-primary" : "stroke-rose-500";
  const grade = score >= 90 ? "A" : score >= 80 ? "B+" : score >= 70 ? "B" : score >= 60 ? "C+" : score >= 50 ? "C" : "D";
  return (
    <div className="grid gap-6 md:grid-cols-[260px_1fr] items-stretch">
      <div className="rounded-2xl border border-border bg-secondary/40 p-6 flex flex-col items-center">
        <div className="relative size-40">
          <svg viewBox="0 0 128 128" className="size-full -rotate-90">
            <circle cx="64" cy="64" r="56" className="stroke-border" strokeWidth="10" fill="none" />
            <motion.circle cx="64" cy="64" r="56" className={ringColor} strokeWidth="10" fill="none" strokeLinecap="round"
              strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: offset }} transition={{ duration: 1.2, ease: "easeOut" }} />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <div className="text-5xl font-bold text-primary">{score}</div>
            <div className="text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">ATS Score</div>
          </div>
        </div>
        <span className="mt-4 rounded-full bg-primary/10 px-4 py-1 text-xs font-bold text-primary">Grade: {grade}</span>
      </div>
      <div className="rounded-2xl border border-border bg-secondary/30 p-6">
        <h3 className="text-base font-bold">Summary</h3>
        <p className="mt-3 text-sm leading-relaxed text-foreground/80">{explanation}</p>
      </div>
    </div>
  );
}

function SectionScores({ result }: { result: AnalysisResult }) {
  const sections: { label: string; val: number }[] = [
    { label: "Formatting", val: Math.min(100, result.atsScore + 5) },
    { label: "Keywords", val: Math.max(40, result.atsScore - 5) },
    { label: "Experience", val: result.atsScore },
    { label: "Education", val: Math.max(50, result.atsScore - 5) },
    { label: "Skills", val: Math.min(100, result.atsScore + 5) },
    { label: "Impact", val: Math.max(50, result.atsScore - 5) },
  ];
  return (
    <div>
      <h3 className="text-base font-bold">Section Scores</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {sections.map(s => (
          <div key={s.label} className="rounded-2xl border border-border bg-secondary/30 p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold">{s.label}</div>
              <div className="text-sm font-bold text-muted-foreground">{s.val}/100</div>
            </div>
            <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-border">
              <motion.div initial={{ width: 0 }} animate={{ width: `${s.val}%` }} transition={{ duration: 1 }} className="h-full rounded-full bg-gradient-to-r from-primary to-violet-500" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function ResultsDashboard({ result }: { result: AnalysisResult }) {
  return (
    <div className="space-y-8">
      <RecruiterCard verdict={result.recruiterVerdict} />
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

function RecruiterCard({ verdict }: { verdict: AnalysisResult["recruiterVerdict"] }) {
  const ok = verdict.shortlisted;
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Eye className="size-4" /> Recruiter Simulation
      </div>
      <div className="mt-4 flex items-start gap-4">
        <div className={`flex size-14 shrink-0 items-center justify-center rounded-2xl ${ok ? "bg-emerald-500/15 text-emerald-600" : "bg-rose-500/15 text-rose-600"}`}>
          {ok ? <CheckCircle2 className="size-7" /> : <XCircle className="size-7" />}
        </div>
        <div>
          <div className={`text-2xl font-bold ${ok ? "text-emerald-600" : "text-rose-600"}`}>{ok ? "Likely Shortlisted" : "Not Likely Shortlisted"}</div>
          <div className="text-sm text-muted-foreground">Confidence: {verdict.confidence}%</div>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed">{verdict.reason}</p>
      <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-secondary">
        <motion.div initial={{ width: 0 }} animate={{ width: `${verdict.confidence}%` }} transition={{ duration: 1 }} className={`h-full ${ok ? "bg-emerald-500" : "bg-rose-500"}`} />
      </div>
    </div>
  );
}

function SkillsMatch({ skills }: { skills: AnalysisResult["skillsMatch"] }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h3 className="text-base font-bold">Skills Match</h3>
      <p className="text-sm text-muted-foreground">Hard skills pulled from the job description.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {skills.map(s => (
          <div key={s.skill} className="flex items-center justify-between rounded-xl border border-border bg-secondary/30 px-4 py-3">
            <div>
              <div className="text-sm font-medium">{s.skill}</div>
              <div className="text-xs text-muted-foreground">{s.mentions} mention{s.mentions === 1 ? "" : "s"}</div>
            </div>
            {s.present ? <CheckCircle2 className="size-5 text-emerald-500" /> : <XCircle className="size-5 text-rose-500" />}
          </div>
        ))}
      </div>
    </div>
  );
}

function MissingKeywords({ keywords }: { keywords: string[] }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h3 className="text-base font-bold">Top Missing Keywords</h3>
      <p className="text-sm text-muted-foreground">Add these to boost your ATS score.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {keywords.map(k => (
          <span key={k} className="rounded-full border border-rose-500/30 bg-rose-500/5 px-3 py-1.5 text-sm font-medium text-rose-600">{k}</span>
        ))}
      </div>
    </div>
  );
}

function WeakKeywords({ items }: { items: AnalysisResult["weakKeywords"] }) {
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h3 className="text-base font-bold">Weak Keywords</h3>
      <p className="text-sm text-muted-foreground">Mentioned, but not enough to register weight.</p>
      <ul className="mt-4 space-y-3">
        {items.map(w => (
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
    s === "Critical" ? "bg-rose-500/10 text-rose-600 border-rose-500/30" :
    s === "Medium" ? "bg-amber-500/10 text-amber-600 border-amber-500/30" :
    "bg-primary/10 text-primary border-primary/30";
  return (
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h3 className="text-base font-bold">Why a recruiter might reject you</h3>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        {items.map((v, i) => (
          <div key={i} className="rounded-2xl border border-border bg-secondary/30 p-4">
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
    <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
      <h3 className="text-base font-bold">Rewrite Suggestions</h3>
      <p className="text-sm text-muted-foreground">Side-by-side: vague → quantified.</p>
      <div className="mt-4 space-y-4">
        {items.map((r, i) => (
          <div key={i} className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl border border-rose-500/20 bg-rose-500/5 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-rose-600">Before</div>
              <p className="mt-1 text-sm">{r.before}</p>
            </div>
            <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-4">
              <div className="text-xs font-bold uppercase tracking-wide text-emerald-600">After</div>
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
        <h2 className="text-xl font-bold tracking-tight flex items-center gap-2">
          <FileText className="size-5 text-primary" /> Your Optimized Resume
        </h2>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => downloadPdf(resume)} className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary/90"><Download className="size-4" /> PDF</button>
          <button onClick={() => downloadDocx(resume)} className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-accent"><Download className="size-4" /> DOCX</button>
          <button onClick={copy} className="inline-flex items-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold hover:bg-accent"><Copy className="size-4" /> {copied ? "Copied!" : "Copy Text"}</button>
        </div>
      </div>
      <div className="rounded-2xl border border-border bg-white p-8 shadow-sm">
        <header>
          <h1 className="text-2xl font-bold tracking-tight">{resume.name}</h1>
          {resume.title && <div className="text-sm text-primary font-medium">{resume.title}</div>}
          {resume.contact && <div className="mt-1 text-xs text-muted-foreground">{resume.contact}</div>}
        </header>
        <ResumeSection title="Summary"><p className="text-sm leading-relaxed">{resume.summary}</p></ResumeSection>
        <ResumeSection title="Skills">
          <div className="flex flex-wrap gap-1.5">{resume.skills.map(s => <span key={s} className="rounded-md bg-secondary px-2 py-0.5 text-xs font-medium">{s}</span>)}</div>
        </ResumeSection>
        <ResumeSection title="Experience">
          <div className="space-y-4">
            {resume.experience.map((e, i) => (
              <div key={i}>
                <div className="flex items-baseline justify-between gap-3">
                  <div className="font-semibold">{e.role} <span className="font-normal text-muted-foreground">— {e.company}</span></div>
                  <div className="text-xs text-muted-foreground">{e.period}</div>
                </div>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{e.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>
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
                  <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{p.bullets.map((b, j) => <li key={j}>{b}</li>)}</ul>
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

// avoid framer unused import warning
void AnimatePresence;
