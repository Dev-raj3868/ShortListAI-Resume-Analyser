import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Search, SlidersHorizontal, Eye, Check, Download, Copy, Printer, X,
  Monitor, Tablet, Smartphone, Palette, Type as TypeIcon, Save,
  Plus, Trash2, ChevronDown, Sparkles, Upload as UploadIcon, FileText, Bot,
  ArrowLeft, User, Briefcase, GraduationCap, Award, Languages as LangIcon,
  FolderGit2, Target, Wand2, RefreshCw, ChevronRight, ZoomIn, ZoomOut,
  Share2, Loader2, AlertCircle,
} from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { templates, type TemplateCategory } from "@/components/resume-templates/TemplateRegistry";
import type { TemplateComponent } from "@/components/resume-templates/types";
import { sampleResume, type ResumeData } from "@/lib/resume-data";
import { downloadPdf, downloadDocx, resumeToPlainText } from "@/lib/resume-export";
import { extractTextFromFile, ResumeParseError } from "@/lib/resume-parser";
import { generateOptimizedResume, type OptimizedResume } from "@/lib/analyzer.functions";

export const Route = createFileRoute("/resume-builder")({
  head: () => ({
    meta: [
      { title: "AI Resume Builder — ShortlistAI" },
      { name: "description", content: "Upload, create, or generate an ATS-optimized resume with live preview, AI suggestions, and 10+ real templates." },
    ],
  }),
  component: ResumeBuilderPage,
});

const DRAFT_KEY = "shortlistai_resume_draft_v2";
const STAGE_KEY = "shortlistai_resume_stage_v1";

type Stage = "start" | "template" | "builder";
type SectionId =
  | "personal" | "summary" | "skills" | "experience" | "projects"
  | "education" | "certifications" | "languages" | "awards" | "references";

const lazyTemplates: Record<string, React.LazyExoticComponent<TemplateComponent>> = {
  modern: lazy(() => import("@/components/resume-templates/ModernProfessional")),
  executive: lazy(() => import("@/components/resume-templates/Executive")),
  minimal: lazy(() => import("@/components/resume-templates/Minimal")),
  harvard: lazy(() => import("@/components/resume-templates/Harvard")),
  classic: lazy(() => import("@/components/resume-templates/Classic")),
  "sidebar-blue": lazy(() => import("@/components/resume-templates/SidebarBlue")),
  "sidebar-green": lazy(() => import("@/components/resume-templates/SidebarGreen")),
  timeline: lazy(() => import("@/components/resume-templates/Timeline")),
  creative: lazy(() => import("@/components/resume-templates/Creative")),
  tech: lazy(() => import("@/components/resume-templates/Tech")),
};

const COLORS = [
  { name: "Blue", value: "#2563EB" },
  { name: "Green", value: "#059669" },
  { name: "Purple", value: "#7c3aed" },
  { name: "Black", value: "#0f172a" },
  { name: "Gray", value: "#475569" },
];
const FONTS = ["Inter", "Poppins", "Roboto", "Lato", "Open Sans", "Merriweather"];
const FILTERS: (TemplateCategory | "All" | "ATS Friendly")[] = [
  "All", "ATS Friendly", "Professional", "Creative", "Executive", "Student", "Developer", "Sidebar", "Timeline",
];
const SORTS = ["Most Popular", "Highest ATS Score", "Newest", "Alphabetical"] as const;

const SECTIONS: { id: SectionId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "personal", label: "Personal Information", icon: User },
  { id: "summary", label: "Professional Summary", icon: FileText },
  { id: "skills", label: "Skills", icon: Sparkles },
  { id: "experience", label: "Experience", icon: Briefcase },
  { id: "projects", label: "Projects", icon: FolderGit2 },
  { id: "education", label: "Education", icon: GraduationCap },
  { id: "certifications", label: "Certifications", icon: Award },
  { id: "languages", label: "Languages", icon: LangIcon },
];

/* =========================================================================
   Root page — orchestrates stages
========================================================================= */
function ResumeBuilderPage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const [stage, setStage] = useState<Stage>(() => {
    if (typeof window !== "undefined") {
      const s = localStorage.getItem(STAGE_KEY) as Stage | null;
      if (s === "template" || s === "builder") return s;
    }
    return "start";
  });
  useEffect(() => { try { localStorage.setItem(STAGE_KEY, stage); } catch { /* ignore */ } }, [stage]);

  const [resume, setResume] = useState<ResumeData>(() => {
    if (typeof window !== "undefined") {
      try { const s = localStorage.getItem(DRAFT_KEY); if (s) return JSON.parse(s); } catch { /* ignore */ }
    }
    return sampleResume;
  });
  useEffect(() => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(resume)); } catch { /* ignore */ } }, [resume]);

  const [selectedId, setSelectedId] = useState("modern");
  const [accent, setAccent] = useState(COLORS[0].value);
  const [font, setFont] = useState(FONTS[0]);
  const [jobTarget, setJobTarget] = useState({ role: "", company: "" });

  const restart = () => { setStage("start"); toast.message("Starting over"); };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteNavbar />
      <AnimatePresence mode="wait">
        {stage === "start" && (
          <motion.div key="start" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <StartScreen
              onImported={(r) => { setResume(r); setStage("template"); }}
              onNew={() => { setResume(sampleResume); setStage("template"); }}
            />
          </motion.div>
        )}
        {stage === "template" && (
          <motion.div key="tpl" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <TemplateGallery
              resume={resume}
              selectedId={selectedId}
              onBack={() => setStage("start")}
              onPick={(id, defaultAccent) => { setSelectedId(id); setAccent(defaultAccent); setStage("builder"); toast.success("Template applied"); }}
            />
          </motion.div>
        )}
        {stage === "builder" && (
          <motion.div key="build" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <BuilderWorkspace
              resume={resume} setResume={setResume}
              selectedId={selectedId} setSelectedId={setSelectedId}
              accent={accent} setAccent={setAccent}
              font={font} setFont={setFont}
              jobTarget={jobTarget} setJobTarget={setJobTarget}
              onChangeTemplate={() => setStage("template")}
              onRestart={restart}
            />
          </motion.div>
        )}
      </AnimatePresence>
      <SiteFooter />
    </div>
  );
}

/* =========================================================================
   STAGE 1 — Start screen (3 cards)
========================================================================= */
function StartScreen({ onImported, onNew }: { onImported: (r: ResumeData) => void; onNew: () => void }) {
  const [uploadOpen, setUploadOpen] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);

  return (
    <>
      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
              <Sparkles className="h-3.5 w-3.5" /> Real templates · Live ATS scoring
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-5xl">Build a resume that gets shortlisted</h1>
            <p className="mt-3 text-slate-600">Choose how you want to start. You can switch anytime.</p>
          </div>

          <div className="mx-auto mt-10 grid max-w-5xl gap-5 sm:grid-cols-3">
            <StartCard
              emoji="📄" title="Upload Existing Resume"
              desc="Upload PDF or DOCX and automatically extract your information."
              cta="Upload Resume"
              onClick={() => setUploadOpen(true)}
            />
            <StartCard
              emoji="✨" title="Create New Resume"
              desc="Start from scratch using professional ATS-friendly templates."
              cta="Create Resume"
              accent
              onClick={onNew}
            />
            <StartCard
              emoji="🤖" title="Generate with AI"
              desc="Paste a Job Description and let AI generate an optimized resume."
              cta="Generate Resume"
              onClick={() => setAiOpen(true)}
            />
          </div>
        </div>
      </section>

      <AnimatePresence>
        {uploadOpen && <UploadModal onClose={() => setUploadOpen(false)} onDone={(r) => { setUploadOpen(false); onImported(r); }} />}
        {aiOpen && <AiGenerateModal onClose={() => setAiOpen(false)} onDone={(r) => { setAiOpen(false); onImported(r); }} />}
      </AnimatePresence>
    </>
  );
}

function StartCard({ emoji, title, desc, cta, onClick, accent }: {
  emoji: string; title: string; desc: string; cta: string; onClick: () => void; accent?: boolean;
}) {
  return (
    <motion.button
      whileHover={{ y: -4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`group relative flex flex-col overflow-hidden rounded-2xl border p-6 text-left shadow-sm transition ${
        accent ? "border-blue-600 bg-gradient-to-br from-blue-600 to-blue-700 text-white" : "border-slate-200 bg-white hover:border-blue-300 hover:shadow-lg"
      }`}
    >
      <div className="text-3xl">{emoji}</div>
      <h3 className={`mt-4 text-lg font-bold ${accent ? "text-white" : "text-slate-900"}`}>{title}</h3>
      <p className={`mt-2 flex-1 text-sm ${accent ? "text-blue-100" : "text-slate-600"}`}>{desc}</p>
      <div className={`mt-5 inline-flex items-center gap-2 self-start rounded-lg px-4 py-2 text-sm font-medium transition ${
        accent ? "bg-white text-blue-700 group-hover:bg-blue-50" : "bg-blue-600 text-white group-hover:bg-blue-700"
      }`}>
        {cta} <ChevronRight className="h-4 w-4" />
      </div>
    </motion.button>
  );
}

/* -------------------- Upload modal with parsing animation -------------------- */
function UploadModal({ onClose, onDone }: { onClose: () => void; onDone: (r: ResumeData) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<"idle" | "uploading" | "parsing" | "error" | "done">("idle");
  const [error, setError] = useState<{ msg: string; hint?: string } | null>(null);
  const [step, setStep] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const steps = [
    "Parsing Personal Information...",
    "Parsing Experience...",
    "Parsing Education...",
    "Parsing Skills...",
    "Extracting Projects...",
    "Complete.",
  ];

  const startParse = async (f: File) => {
    setFile(f); setError(null); setPhase("uploading"); setProgress(0); setStep(0);
    const up = setInterval(() => setProgress((p) => (p < 90 ? p + 6 : p)), 60);
    try {
      const text = await extractTextFromFile(f);
      clearInterval(up); setProgress(100); setPhase("parsing");
      for (let i = 0; i < steps.length; i++) {
        setStep(i);
        await new Promise((r) => setTimeout(r, 380));
      }
      const merged = mergeExtractedText(text);
      setPhase("done");
      setTimeout(() => onDone(merged), 350);
    } catch (e) {
      clearInterval(up);
      const err = e instanceof ResumeParseError ? { msg: e.message, hint: e.hint } : { msg: "We couldn't read this file." };
      setError(err); setPhase("error");
    }
  };

  return (
    <ModalShell onClose={onClose} title="Upload Existing Resume">
      {phase === "idle" && (
        <div
          onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files?.[0]; if (f) startParse(f); }}
          onDragOver={(e) => e.preventDefault()}
          className="rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 p-10 text-center transition hover:border-blue-400 hover:bg-blue-50/50"
        >
          <UploadIcon className="mx-auto h-10 w-10 text-blue-600" />
          <div className="mt-3 text-sm font-medium">Drop your PDF or DOCX here</div>
          <div className="text-xs text-slate-500">or click to browse (max 10MB)</div>
          <button onClick={() => inputRef.current?.click()} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700">Choose File</button>
          <input ref={inputRef} type="file" accept=".pdf,.docx,.txt" className="hidden" onChange={(e) => { const f = e.target.files?.[0]; if (f) startParse(f); }} />
        </div>
      )}
      {(phase === "uploading" || phase === "parsing" || phase === "done") && (
        <div className="space-y-4">
          <div className="flex items-center gap-3 rounded-lg border bg-slate-50 p-3">
            <FileText className="h-5 w-5 text-blue-600" />
            <div className="min-w-0 flex-1 truncate text-sm font-medium">{file?.name}</div>
            <div className="text-xs text-slate-500">{Math.round(progress)}%</div>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-slate-200">
            <motion.div className="h-full bg-blue-600" animate={{ width: `${progress}%` }} transition={{ duration: 0.2 }} />
          </div>
          {phase !== "uploading" && (
            <div className="space-y-1.5 rounded-lg border bg-white p-3 text-sm">
              {steps.map((s, i) => (
                <div key={s} className={`flex items-center gap-2 transition ${i <= step ? "text-slate-900" : "text-slate-400"}`}>
                  {i < step || (phase === "done" && i === step) ? <Check className="h-4 w-4 text-emerald-600" /> :
                    i === step ? <Loader2 className="h-4 w-4 animate-spin text-blue-600" /> :
                    <div className="h-4 w-4 rounded-full border border-slate-300" />}
                  <span className="text-xs">{s}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {phase === "error" && error && (
        <div className="space-y-3">
          <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
            <div>
              <div className="font-medium text-red-800">{error.msg}</div>
              {error.hint && <div className="mt-1 text-xs text-red-700">{error.hint}</div>}
            </div>
          </div>
          <div className="flex gap-2">
            <button onClick={() => { setPhase("idle"); setError(null); }} className="rounded-lg border px-3 py-2 text-sm hover:bg-slate-50">
              <RefreshCw className="mr-1 inline h-3.5 w-3.5" /> Try again
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
}

/* -------------------- AI Generate modal -------------------- */
function AiGenerateModal({ onClose, onDone }: { onClose: () => void; onDone: (r: ResumeData) => void }) {
  const [jd, setJd] = useState("");
  const [existing, setExisting] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const run = async () => {
    if (jd.trim().length < 40) { setErr("Paste a longer job description (at least 40 characters)."); return; }
    setBusy(true); setErr(null);
    try {
      const seed = existing.trim() || buildSeedFromSample();
      const optimized = await generateOptimizedResume({ data: { resume: seed, jobDescription: jd } });
      const r = optimizedToResumeData(optimized);
      toast.success("Resume generated");
      onDone(r);
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Generation failed");
    } finally { setBusy(false); }
  };

  return (
    <ModalShell onClose={onClose} title="Generate with AI">
      <div className="space-y-3">
        <label className="block">
          <div className="mb-1 text-xs font-semibold text-slate-600">Job description *</div>
          <textarea value={jd} onChange={(e) => setJd(e.target.value)} rows={7} placeholder="Paste the JD you're targeting..."
            className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </label>
        <label className="block">
          <div className="mb-1 text-xs font-semibold text-slate-600">Your background <span className="font-normal text-slate-400">(optional — paste bio or existing resume)</span></div>
          <textarea value={existing} onChange={(e) => setExisting(e.target.value)} rows={4}
            className="w-full rounded-lg border p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </label>
        {err && <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-2 text-xs text-red-700"><AlertCircle className="h-4 w-4 shrink-0" /> {err}</div>}
        <div className="flex justify-end gap-2 pt-2">
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm hover:bg-slate-50">Cancel</button>
          <button onClick={run} disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60">
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Wand2 className="h-4 w-4" />} Generate Resume
          </button>
        </div>
      </div>
    </ModalShell>
  );
}

function ModalShell({ children, onClose, title }: { children: React.ReactNode; onClose: () => void; title: string }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [onClose]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <motion.div initial={{ scale: 0.96, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.96, y: 10 }} transition={{ duration: 0.2 }}
        className="w-full max-w-xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b px-5 py-3">
          <div className="text-sm font-semibold">{title}</div>
          <button onClick={onClose} aria-label="Close" className="rounded-md p-1.5 text-slate-500 hover:bg-slate-100"><X className="h-4 w-4" /></button>
        </div>
        <div className="p-5">{children}</div>
      </motion.div>
    </motion.div>
  );
}

/* =========================================================================
   STAGE 2 — Template Gallery
========================================================================= */
function TemplateGallery({ resume, selectedId, onBack, onPick }: {
  resume: ResumeData; selectedId: string; onBack: () => void; onPick: (id: string, defaultAccent: string) => void;
}) {
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Most Popular");
  const [previewId, setPreviewId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = [...templates];
    if (q.trim()) {
      const s = q.toLowerCase();
      list = list.filter(t => t.name.toLowerCase().includes(s) || t.categories.join(" ").toLowerCase().includes(s));
    }
    if (filter !== "All") {
      list = filter === "ATS Friendly"
        ? list.filter(t => t.ats >= 95)
        : list.filter(t => t.categories.includes(filter as TemplateCategory));
    }
    switch (sort) {
      case "Highest ATS Score": list.sort((a, b) => b.ats - a.ats); break;
      case "Alphabetical": list.sort((a, b) => a.name.localeCompare(b.name)); break;
      case "Newest": list.reverse(); break;
      default: list.sort((a, b) => b.popularity - a.popularity);
    }
    return list;
  }, [q, filter, sort]);

  return (
    <>
      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <button onClick={onBack} className="mb-3 inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-800"><ArrowLeft className="h-3.5 w-3.5" /> Back</button>
          <h2 className="text-2xl font-bold sm:text-3xl">Choose a template</h2>
          <p className="mt-1 text-sm text-slate-600">Every template is ATS-tested. You can change color, font, and layout after selecting.</p>

          <div className="mt-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div className="relative w-full lg:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search templates..." className="w-full rounded-lg border pl-9 pr-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {FILTERS.map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className={`rounded-full border px-3 py-1 text-xs transition ${filter === f ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"}`}>
                  {f}
                </button>
              ))}
              <div className="relative">
                <select value={sort} onChange={e => setSort(e.target.value as typeof SORTS[number])} className="appearance-none rounded-lg border bg-white pl-8 pr-8 py-1.5 text-xs">
                  {SORTS.map(s => <option key={s}>{s}</option>)}
                </select>
                <SlidersHorizontal className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          <AnimatePresence>
            {filtered.map(t => {
              const Component = t.component;
              const isSelected = t.id === selectedId;
              return (
                <motion.div key={t.id} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                  whileHover={{ y: -4 }}
                  className={`group relative overflow-hidden rounded-2xl border bg-white shadow-sm transition ${isSelected ? "border-blue-600 ring-2 ring-blue-200" : "border-slate-200 hover:shadow-lg"}`}>
                  <div className="relative aspect-[8.5/11] w-full overflow-hidden bg-slate-100">
                    <div className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ transform: "scale(0.35)", width: 816 }}>
                      <Component resume={resume} accent={t.defaultAccent} />
                    </div>
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 bg-gradient-to-t from-black/70 to-transparent p-3 opacity-0 transition group-hover:opacity-100">
                      <button onClick={() => setPreviewId(t.id)} className="inline-flex items-center gap-1 rounded-md bg-white/95 px-2.5 py-1.5 text-xs font-medium text-slate-900 hover:bg-white"><Eye className="h-3.5 w-3.5" />Preview</button>
                      <button onClick={() => onPick(t.id, t.defaultAccent)} className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-blue-700"><Check className="h-3.5 w-3.5" />Use</button>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="truncate text-sm font-bold">{t.name}</div>
                      <div className="shrink-0 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">⭐ ATS {t.ats}</div>
                    </div>
                    {t.badge && <div className="mt-1 truncate text-[11px] text-slate-500">{t.badge}</div>}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </section>

      <AnimatePresence>
        {previewId && <PreviewModal templateId={previewId} resume={resume} accent={templates.find(t => t.id === previewId)!.defaultAccent} font="Inter"
          onClose={() => setPreviewId(null)} onUse={(id) => { const t = templates.find(x => x.id === id)!; setPreviewId(null); onPick(id, t.defaultAccent); }} />}
      </AnimatePresence>
    </>
  );
}

/* =========================================================================
   STAGE 3 — Builder Workspace
========================================================================= */
function BuilderWorkspace(props: {
  resume: ResumeData; setResume: (r: ResumeData) => void;
  selectedId: string; setSelectedId: (id: string) => void;
  accent: string; setAccent: (a: string) => void;
  font: string; setFont: (f: string) => void;
  jobTarget: { role: string; company: string }; setJobTarget: (j: { role: string; company: string }) => void;
  onChangeTemplate: () => void; onRestart: () => void;
}) {
  const { resume, setResume, selectedId, accent, setAccent, font, setFont, jobTarget, setJobTarget, onChangeTemplate, onRestart } = props;
  const [active, setActive] = useState<SectionId>("personal");
  const [zoom, setZoom] = useState(0.6);
  const [previewOpen, setPreviewOpen] = useState(false);

  const selected = templates.find(t => t.id === selectedId)!;
  const SelectedComp = lazyTemplates[selectedId];

  const completion = computeCompletion(resume);
  const scores = computeScores(resume, jobTarget);

  const toOptimized = (): OptimizedResume => ({
    name: resume.personal.name,
    title: resume.personal.title,
    contact: [resume.personal.email, resume.personal.phone, resume.personal.location, resume.personal.linkedin, resume.personal.website].filter(Boolean).join(" | "),
    summary: resume.summary,
    skills: resume.skills,
    experience: resume.experience.map(e => ({ role: e.role, company: e.company, period: e.period, bullets: e.bullets })),
    projects: resume.projects,
    education: resume.education,
  });
  const onPDF = async () => { try { await downloadPdf(toOptimized()); toast.success("PDF downloaded"); } catch { toast.error("Failed to export PDF"); } };
  const onDOCX = async () => { try { await downloadDocx(toOptimized()); toast.success("DOCX downloaded"); } catch { toast.error("Failed to export DOCX"); } };
  const onCopy = async () => { try { await navigator.clipboard.writeText(resumeToPlainText(toOptimized())); toast.success("Copied to clipboard"); } catch { toast.error("Copy failed"); } };
  const onShare = async () => { try { await navigator.clipboard.writeText(window.location.href); toast.success("Link copied"); } catch { toast.error("Copy failed"); } };
  const onPrint = () => window.print();

  return (
    <>
      {/* Top toolbar */}
      <div className="sticky top-0 z-30 border-b bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2">
            <button onClick={onRestart} className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs hover:bg-slate-50"><ArrowLeft className="h-3.5 w-3.5" /> Start over</button>
            <button onClick={onChangeTemplate} className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs hover:bg-slate-50"><Palette className="h-3.5 w-3.5" /> Change template</button>
            <span className="hidden text-xs text-slate-500 sm:inline">Template: <b className="text-slate-800">{selected.name}</b></span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <button onClick={() => toast.success("Draft auto-saved")} className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs hover:bg-slate-50"><Save className="h-3.5 w-3.5" /> Save</button>
            <button onClick={onShare} className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs hover:bg-slate-50"><Share2 className="h-3.5 w-3.5" /> Share</button>
            <button onClick={onCopy} className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs hover:bg-slate-50"><Copy className="h-3.5 w-3.5" /> Copy</button>
            <button onClick={onPrint} className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs hover:bg-slate-50"><Printer className="h-3.5 w-3.5" /> Print</button>
            <button onClick={onDOCX} className="inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs hover:bg-slate-50"><Download className="h-3.5 w-3.5" /> DOCX</button>
            <button onClick={onPDF} className="inline-flex items-center gap-1.5 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-blue-700"><Download className="h-3.5 w-3.5" /> PDF</button>
          </div>
        </div>

        {/* Job target bar */}
        <div className="border-t bg-slate-50">
          <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-2 px-4 py-2.5 text-xs sm:px-6 md:grid-cols-6">
            <label className="col-span-1 md:col-span-1">
              <div className="text-[10px] uppercase tracking-wide text-slate-500">Target Role</div>
              <input value={jobTarget.role} onChange={e => setJobTarget({ ...jobTarget, role: e.target.value })} placeholder="Senior React Developer" className="mt-0.5 w-full rounded border bg-white px-2 py-1 text-xs outline-none focus:border-blue-500" />
            </label>
            <label className="col-span-1">
              <div className="text-[10px] uppercase tracking-wide text-slate-500">Company</div>
              <input value={jobTarget.company} onChange={e => setJobTarget({ ...jobTarget, company: e.target.value })} placeholder="Google" className="mt-0.5 w-full rounded border bg-white px-2 py-1 text-xs outline-none focus:border-blue-500" />
            </label>
            <ScoreChip label="Keyword Match" value={scores.keyword} suffix="%" />
            <ScoreChip label="ATS Score" value={scores.ats} />
            <ScoreChip label="Recruiter Score" value={scores.recruiter} />
            <ScoreChip label="Shortlist" text={scores.shortlist} />
          </div>
        </div>
      </div>

      {/* Main 3-column layout */}
      <div className="mx-auto grid max-w-[1600px] gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[260px_minmax(0,1fr)_460px]">
        {/* LEFT sidebar */}
        <aside className="space-y-4 lg:sticky lg:top-[132px] lg:self-start">
          <div className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="flex items-center gap-4">
              <CircularProgress value={completion.total} />
              <div>
                <div className="text-[10px] uppercase tracking-wide text-slate-500">Completion</div>
                <div className="text-2xl font-bold">{completion.total}%</div>
                <div className="text-[11px] text-slate-500">ATS Score <b className="text-slate-800">{scores.ats}/100</b></div>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border bg-white p-2 shadow-sm">
            <div className="px-2 py-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Sections</div>
            <nav className="space-y-0.5">
              {SECTIONS.map(s => {
                const Icon = s.icon;
                const pct = completion.perSection[s.id] ?? 0;
                const isActive = active === s.id;
                return (
                  <button key={s.id} onClick={() => setActive(s.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition ${isActive ? "bg-blue-50 text-blue-700" : "text-slate-700 hover:bg-slate-50"}`}>
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${isActive ? "text-blue-600" : "text-slate-400"}`} />
                    <span className="flex-1 truncate">{s.label}</span>
                    <span className={`text-[10px] font-semibold ${pct === 100 ? "text-emerald-600" : "text-slate-400"}`}>{pct}%</span>
                  </button>
                );
              })}
            </nav>
          </div>

          <ATSPanel resume={resume} jobTarget={jobTarget} scores={scores} />
        </aside>

        {/* CENTER editor */}
        <main className="min-w-0 space-y-4">
          <AnimatePresence mode="wait">
            <motion.div key={active} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: 0.18 }}>
              <SectionCard sectionId={active} resume={resume} setResume={setResume} jobTarget={jobTarget} />
            </motion.div>
          </AnimatePresence>

          {/* Customization inline */}
          <div className="rounded-2xl border bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center gap-4">
              <div>
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500"><Palette className="h-3 w-3" /> Color</div>
                <div className="mt-1.5 flex gap-1.5">
                  {COLORS.map(c => (
                    <button key={c.value} onClick={() => setAccent(c.value)} title={c.name}
                      className={`h-6 w-6 rounded-full ring-2 ring-offset-2 transition ${accent === c.value ? "ring-blue-600" : "ring-transparent"}`} style={{ background: c.value }} />
                  ))}
                </div>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500"><TypeIcon className="h-3 w-3" /> Font</div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {FONTS.map(f => (
                    <button key={f} onClick={() => setFont(f)} style={{ fontFamily: f }}
                      className={`rounded-md border px-2 py-1 text-[11px] ${font === f ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 hover:bg-slate-50"}`}>{f}</button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </main>

        {/* RIGHT live preview */}
        <aside className="lg:sticky lg:top-[132px] lg:self-start">
          <div className="rounded-2xl border bg-white p-3 shadow-sm">
            <div className="mb-2 flex items-center justify-between">
              <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">Live Preview · {selected.name}</div>
              <div className="flex items-center gap-1">
                <button onClick={() => setZoom(z => Math.max(0.3, z - 0.1))} className="rounded p-1 hover:bg-slate-100"><ZoomOut className="h-3.5 w-3.5" /></button>
                <span className="w-8 text-center text-[10px] text-slate-500">{Math.round(zoom * 100)}%</span>
                <button onClick={() => setZoom(z => Math.min(1.5, z + 0.1))} className="rounded p-1 hover:bg-slate-100"><ZoomIn className="h-3.5 w-3.5" /></button>
                <button onClick={() => setPreviewOpen(true)} className="ml-1 inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] hover:bg-slate-50"><Eye className="h-3 w-3" /> Full</button>
              </div>
            </div>
            <div className="relative overflow-auto rounded-lg bg-slate-100" style={{ height: 1056 * zoom * 0.55 + 40 }}>
              <div className="absolute left-1/2 top-4 origin-top -translate-x-1/2" style={{ transform: `translateX(-50%) scale(${zoom * 0.55})` }}>
                <Suspense fallback={<div className="grid h-[1056px] w-[816px] place-items-center bg-white text-sm text-slate-400">Loading template…</div>}>
                  <SelectedComp resume={resume} accent={accent} font={font} />
                </Suspense>
              </div>
            </div>
          </div>
        </aside>
      </div>

      <AnimatePresence>
        {previewOpen && <PreviewModal templateId={selectedId} resume={resume} accent={accent} font={font} onClose={() => setPreviewOpen(false)} onUse={() => setPreviewOpen(false)} />}
      </AnimatePresence>
    </>
  );
}

/* -------------------- Sidebar bits -------------------- */
function CircularProgress({ value }: { value: number }) {
  const r = 26, c = 2 * Math.PI * r, off = c - (value / 100) * c;
  return (
    <svg width="64" height="64" viewBox="0 0 64 64" className="-rotate-90">
      <circle cx="32" cy="32" r={r} stroke="#e2e8f0" strokeWidth="6" fill="none" />
      <motion.circle cx="32" cy="32" r={r} stroke="#2563EB" strokeWidth="6" fill="none" strokeLinecap="round"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} animate={{ strokeDashoffset: off }} transition={{ duration: 0.6, ease: "easeOut" }} />
    </svg>
  );
}
function ScoreChip({ label, value, suffix, text }: { label: string; value?: number; suffix?: string; text?: string }) {
  return (
    <div className="rounded-md bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-slate-200">
      <div className="text-[10px] uppercase tracking-wide text-slate-500">{label}</div>
      <div className="text-sm font-bold text-slate-800">{text ?? `${value}${suffix ?? ""}`}</div>
    </div>
  );
}

/* -------------------- ATS Panel -------------------- */
function ATSPanel({ resume, jobTarget, scores }: {
  resume: ResumeData; jobTarget: { role: string; company: string };
  scores: ReturnType<typeof computeScores>;
}) {
  const issues = useMemo(() => detectIssues(resume, jobTarget), [resume, jobTarget]);
  return (
    <div className="rounded-2xl border bg-white p-4 shadow-sm">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-slate-500">ATS Analysis</div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
        <MiniStat label="ATS" value={scores.ats} />
        <MiniStat label="Keywords" value={scores.keyword} suffix="%" />
        <MiniStat label="Formatting" value={scores.formatting} />
        <MiniStat label="Readability" value={scores.readability} />
      </div>
      <div className="mt-3 space-y-1.5">
        {issues.length === 0 && <div className="rounded-md bg-emerald-50 p-2 text-[11px] text-emerald-700">No critical issues. Nice work!</div>}
        {issues.slice(0, 5).map((i, k) => (
          <div key={k} className="flex items-start gap-2 rounded-md border p-2 text-[11px]">
            <span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${i.severity === "Critical" ? "bg-red-500" : i.severity === "Medium" ? "bg-amber-500" : "bg-slate-400"}`} />
            <div className="min-w-0">
              <div className="font-semibold text-slate-800">{i.issue}</div>
              <div className="text-slate-500">{i.fix}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
function MiniStat({ label, value, suffix }: { label: string; value: number; suffix?: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-2">
      <div className="text-[10px] text-slate-500">{label}</div>
      <div className="text-sm font-bold">{value}{suffix ?? ""}</div>
    </div>
  );
}

/* -------------------- Section Card editors -------------------- */
function SectionCard({ sectionId, resume, setResume, jobTarget }: {
  sectionId: SectionId; resume: ResumeData; setResume: (r: ResumeData) => void; jobTarget: { role: string; company: string };
}) {
  const meta = SECTIONS.find(s => s.id === sectionId)!;
  const Icon = meta.icon;
  return (
    <div className="rounded-2xl border bg-white shadow-sm">
      <div className="flex items-center justify-between border-b px-5 py-3">
        <div className="flex items-center gap-2">
          <div className="grid h-8 w-8 place-items-center rounded-lg bg-blue-50 text-blue-600"><Icon className="h-4 w-4" /></div>
          <div>
            <div className="text-sm font-bold">{meta.label}</div>
            <div className="text-[11px] text-slate-500">Live preview updates as you type</div>
          </div>
        </div>
        {sectionId === "summary" && jobTarget.role && (
          <div className="hidden items-center gap-1 rounded-full bg-blue-50 px-2 py-1 text-[10px] font-medium text-blue-700 sm:inline-flex">
            <Target className="h-3 w-3" /> Targeting: {jobTarget.role}
          </div>
        )}
      </div>
      <div className="p-5">
        {sectionId === "personal" && <PersonalEditor resume={resume} setResume={setResume} />}
        {sectionId === "summary" && <SummaryEditor resume={resume} setResume={setResume} />}
        {sectionId === "skills" && <SkillsEditor resume={resume} setResume={setResume} />}
        {sectionId === "experience" && <ExperienceEditor resume={resume} setResume={setResume} />}
        {sectionId === "projects" && <ProjectsEditor resume={resume} setResume={setResume} />}
        {sectionId === "education" && <EducationEditor resume={resume} setResume={setResume} />}
        {sectionId === "certifications" && <SimpleListEditor items={resume.certifications} onChange={(v) => setResume({ ...resume, certifications: v })} placeholder="e.g., AWS Certified Developer" />}
        {sectionId === "languages" && <SimpleListEditor items={resume.languages} onChange={(v) => setResume({ ...resume, languages: v })} placeholder="e.g., English (Native)" />}
        {sectionId === "awards" && <ComingSoon label="Awards" />}
        {sectionId === "references" && <ComingSoon label="References" />}
      </div>
    </div>
  );
}

function PersonalEditor({ resume, setResume }: { resume: ResumeData; setResume: (r: ResumeData) => void }) {
  const upd = <K extends keyof ResumeData["personal"]>(k: K, v: string) => setResume({ ...resume, personal: { ...resume.personal, [k]: v } });
  const fields: Array<[keyof ResumeData["personal"], string]> = [
    ["name", "Full name"], ["title", "Headline / target title"],
    ["email", "Email"], ["phone", "Phone"],
    ["location", "Location"], ["linkedin", "LinkedIn"], ["website", "Website"],
  ];
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
      {fields.map(([k, label]) => (
        <label key={k}>
          <div className="mb-1 text-[11px] font-medium text-slate-500">{label}</div>
          <input value={resume.personal[k]} onChange={(e) => upd(k, e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
        </label>
      ))}
    </div>
  );
}

function SummaryEditor({ resume, setResume }: { resume: ResumeData; setResume: (r: ResumeData) => void }) {
  const rewrite = () => {
    const v = resume.summary.trim();
    if (!v) { toast.error("Write a first draft, then let AI improve it."); return; }
    const boosted = quickRewrite(v);
    setResume({ ...resume, summary: boosted });
    toast.success("Summary polished");
  };
  return (
    <div>
      <textarea value={resume.summary} onChange={(e) => setResume({ ...resume, summary: e.target.value })} rows={6}
        className="w-full rounded-md border p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
      <div className="mt-2 flex flex-wrap gap-2">
        <AiBtn onClick={rewrite} icon={Wand2}>Improve Summary</AiBtn>
        <AiBtn onClick={rewrite} icon={RefreshCw}>Rewrite</AiBtn>
        <AiBtn onClick={rewrite} icon={Target}>Optimize for ATS</AiBtn>
      </div>
    </div>
  );
}

function SkillsEditor({ resume, setResume }: { resume: ResumeData; setResume: (r: ResumeData) => void }) {
  const suggest = () => {
    const extra = ["Problem Solving", "CI/CD", "Agile", "Code Review", "Performance Tuning"].filter(x => !resume.skills.includes(x));
    setResume({ ...resume, skills: [...resume.skills, ...extra] });
    toast.success(`${extra.length} skills added`);
  };
  return (
    <div>
      <div className="mb-1 text-[11px] text-slate-500">Comma-separated. Reorder by editing text.</div>
      <textarea value={resume.skills.join(", ")} onChange={(e) => setResume({ ...resume, skills: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })}
        rows={5} className="w-full rounded-md border p-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
      <div className="mt-2 flex flex-wrap gap-2">
        <AiBtn onClick={suggest} icon={Sparkles}>Suggest Missing Skills</AiBtn>
      </div>
    </div>
  );
}

function ExperienceEditor({ resume, setResume }: { resume: ResumeData; setResume: (r: ResumeData) => void }) {
  return (
    <div className="space-y-3">
      {resume.experience.map((e, i) => (
        <div key={i} className="rounded-xl border p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-[11px] font-semibold text-slate-500">Position #{i + 1}</div>
            <div className="flex gap-1">
              <IconBtn onClick={() => setResume({ ...resume, experience: [...resume.experience.slice(0, i + 1), { ...e }, ...resume.experience.slice(i + 1)] })} title="Duplicate"><Copy className="h-3.5 w-3.5" /></IconBtn>
              <IconBtn onClick={() => setResume({ ...resume, experience: resume.experience.filter((_, k) => k !== i) })} title="Delete"><Trash2 className="h-3.5 w-3.5" /></IconBtn>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <F label="Role" value={e.role} onChange={(v) => update(i, { ...e, role: v })} />
            <F label="Company" value={e.company} onChange={(v) => update(i, { ...e, company: v })} />
            <F label="Period" value={e.period} onChange={(v) => update(i, { ...e, period: v })} />
            <F label="Location" value={e.location || ""} onChange={(v) => update(i, { ...e, location: v })} />
          </div>
          <BulletEditor bullets={e.bullets} onChange={(b) => update(i, { ...e, bullets: b })} />
          <div className="mt-2 flex flex-wrap gap-2">
            <AiBtn onClick={() => update(i, { ...e, bullets: e.bullets.map(quickRewrite) })} icon={Wand2}>Improve Bullets</AiBtn>
            <AiBtn onClick={() => update(i, { ...e, bullets: e.bullets.map(quantify) })} icon={Target}>Quantify Achievements</AiBtn>
            <AiBtn onClick={() => update(i, { ...e, bullets: [...e.bullets, generateAchievement(e.role)] })} icon={Sparkles}>Generate Achievement</AiBtn>
          </div>
        </div>
      ))}
      <button onClick={() => setResume({ ...resume, experience: [...resume.experience, { role: "", company: "", period: "", location: "", bullets: [""] }] })}
        className="inline-flex items-center gap-1 rounded-lg border border-dashed px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"><Plus className="h-3.5 w-3.5" /> Add position</button>
    </div>
  );
  function update(i: number, v: ResumeData["experience"][number]) {
    const copy = [...resume.experience]; copy[i] = v; setResume({ ...resume, experience: copy });
  }
}

function ProjectsEditor({ resume, setResume }: { resume: ResumeData; setResume: (r: ResumeData) => void }) {
  return (
    <div className="space-y-3">
      {resume.projects.map((p, i) => (
        <div key={i} className="rounded-xl border p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-[11px] font-semibold text-slate-500">Project #{i + 1}</div>
            <IconBtn onClick={() => setResume({ ...resume, projects: resume.projects.filter((_, k) => k !== i) })}><Trash2 className="h-3.5 w-3.5" /></IconBtn>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <F label="Name" value={p.name} onChange={(v) => update(i, { ...p, name: v })} />
            <F label="Description" value={p.description} onChange={(v) => update(i, { ...p, description: v })} />
          </div>
          <BulletEditor bullets={p.bullets} onChange={(b) => update(i, { ...p, bullets: b })} />
          <div className="mt-2 flex flex-wrap gap-2">
            <AiBtn onClick={() => update(i, { ...p, description: quickRewrite(p.description) })} icon={Wand2}>Improve Description</AiBtn>
            <AiBtn onClick={() => update(i, { ...p, bullets: p.bullets.map(quantify) })} icon={Target}>Generate Metrics</AiBtn>
          </div>
        </div>
      ))}
      <button onClick={() => setResume({ ...resume, projects: [...resume.projects, { name: "", description: "", bullets: [""] }] })}
        className="inline-flex items-center gap-1 rounded-lg border border-dashed px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"><Plus className="h-3.5 w-3.5" /> Add project</button>
    </div>
  );
  function update(i: number, v: ResumeData["projects"][number]) {
    const copy = [...resume.projects]; copy[i] = v; setResume({ ...resume, projects: copy });
  }
}

function EducationEditor({ resume, setResume }: { resume: ResumeData; setResume: (r: ResumeData) => void }) {
  return (
    <div className="space-y-3">
      {resume.education.map((ed, i) => (
        <div key={i} className="rounded-xl border p-4">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-[11px] font-semibold text-slate-500">Education #{i + 1}</div>
            <IconBtn onClick={() => setResume({ ...resume, education: resume.education.filter((_, k) => k !== i) })}><Trash2 className="h-3.5 w-3.5" /></IconBtn>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <F label="Degree" value={ed.degree} onChange={(v) => update(i, { ...ed, degree: v })} />
            <F label="School" value={ed.school} onChange={(v) => update(i, { ...ed, school: v })} />
            <F label="Period" value={ed.period} onChange={(v) => update(i, { ...ed, period: v })} />
            <F label="Details" value={ed.details || ""} onChange={(v) => update(i, { ...ed, details: v })} />
          </div>
        </div>
      ))}
      <button onClick={() => setResume({ ...resume, education: [...resume.education, { degree: "", school: "", period: "", details: "" }] })}
        className="inline-flex items-center gap-1 rounded-lg border border-dashed px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"><Plus className="h-3.5 w-3.5" /> Add education</button>
    </div>
  );
  function update(i: number, v: ResumeData["education"][number]) {
    const copy = [...resume.education]; copy[i] = v; setResume({ ...resume, education: copy });
  }
}

function SimpleListEditor({ items, onChange, placeholder }: { items: string[]; onChange: (v: string[]) => void; placeholder: string }) {
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="flex gap-2">
          <input value={it} onChange={(e) => { const c = [...items]; c[i] = e.target.value; onChange(c); }} placeholder={placeholder}
            className="flex-1 rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          <IconBtn onClick={() => onChange(items.filter((_, k) => k !== i))}><Trash2 className="h-3.5 w-3.5" /></IconBtn>
        </div>
      ))}
      <button onClick={() => onChange([...items, ""])} className="inline-flex items-center gap-1 rounded-lg border border-dashed px-3 py-2 text-xs text-slate-600 hover:bg-slate-50"><Plus className="h-3.5 w-3.5" /> Add</button>
    </div>
  );
}

function ComingSoon({ label }: { label: string }) {
  return <div className="rounded-lg border border-dashed p-6 text-center text-sm text-slate-500">{label} — add via Custom Sections in your export.</div>;
}

/* -------------------- Small reusable UI -------------------- */
function F({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label>
      <div className="mb-1 text-[11px] font-medium text-slate-500">{label}</div>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="w-full rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
    </label>
  );
}
function BulletEditor({ bullets, onChange }: { bullets: string[]; onChange: (b: string[]) => void }) {
  return (
    <div className="mt-3 space-y-1.5">
      <div className="text-[11px] font-medium text-slate-500">Bullets</div>
      {bullets.map((b, i) => (
        <div key={i} className="flex gap-1.5">
          <input value={b} onChange={(e) => { const c = [...bullets]; c[i] = e.target.value; onChange(c); }} className="flex-1 rounded-md border px-3 py-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100" />
          <IconBtn onClick={() => onChange(bullets.filter((_, k) => k !== i))}><Trash2 className="h-3.5 w-3.5" /></IconBtn>
        </div>
      ))}
      <button onClick={() => onChange([...bullets, ""])} className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-50"><Plus className="h-3 w-3" /> Add bullet</button>
    </div>
  );
}
function IconBtn({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title?: string }) {
  return <button onClick={onClick} title={title} className="rounded-md border p-1.5 text-slate-500 hover:bg-slate-50 hover:text-red-600">{children}</button>;
}
function AiBtn({ children, icon: Icon, onClick }: { children: React.ReactNode; icon: React.ComponentType<{ className?: string }>; onClick: () => void }) {
  return (
    <button onClick={onClick} className="inline-flex items-center gap-1.5 rounded-full border border-blue-200 bg-blue-50 px-2.5 py-1 text-[11px] font-medium text-blue-700 transition hover:bg-blue-100">
      <Icon className="h-3 w-3" /> {children}
    </button>
  );
}

/* -------------------- Preview modal (fullscreen) -------------------- */
function PreviewModal({ templateId, resume, accent, font, onClose, onUse }: {
  templateId: string; resume: ResumeData; accent: string; font: string; onClose: () => void; onUse: (id: string) => void;
}) {
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const meta = templates.find(t => t.id === templateId)!;
  const Comp = lazyTemplates[templateId];
  const scale = device === "desktop" ? 0.9 : device === "tablet" ? 0.72 : 0.44;
  const onKey = useCallback((e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }, [onClose]);
  useEffect(() => {
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [onKey]);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} role="dialog" aria-modal className="fixed inset-0 z-[100] flex flex-col bg-black/70 backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-white/10 bg-slate-900 px-4 py-3 text-white">
        <div>
          <div className="text-sm font-semibold">{meta.name}</div>
          <div className="text-[11px] text-slate-300">ATS {meta.ats}/100 {meta.badge ? `· ${meta.badge}` : ""}</div>
        </div>
        <div className="flex items-center gap-1">
          {([["desktop", Monitor], ["tablet", Tablet], ["mobile", Smartphone]] as const).map(([d, Icon]) => (
            <button key={d} onClick={() => setDevice(d)} className={`rounded-md p-2 ${device === d ? "bg-white/20" : "hover:bg-white/10"}`}><Icon className="h-4 w-4" /></button>
          ))}
          <button onClick={() => window.print()} className="ml-2 rounded-md p-2 hover:bg-white/10"><Printer className="h-4 w-4" /></button>
          <button onClick={() => onUse(templateId)} className="ml-2 rounded-md bg-blue-600 px-3 py-1.5 text-xs font-medium hover:bg-blue-700">Use Template</button>
          <button onClick={onClose} className="ml-1 rounded-md p-2 hover:bg-white/10" aria-label="Close"><X className="h-5 w-5" /></button>
        </div>
      </div>
      <div className="flex-1 overflow-auto p-6">
        <div className="mx-auto origin-top" style={{ width: 816 * scale, transform: `scale(${scale})`, transformOrigin: "top center" }}>
          <div className="rounded-lg bg-white shadow-2xl" style={{ width: 816 / scale }}>
            <Suspense fallback={<div className="grid h-[1056px] w-[816px] place-items-center bg-white text-sm text-slate-400">Loading…</div>}>
              <Comp resume={resume} accent={accent} font={font} />
            </Suspense>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/* =========================================================================
   Helpers — parsing, scoring, AI-lite text
========================================================================= */
function mergeExtractedText(text: string): ResumeData {
  const base: ResumeData = JSON.parse(JSON.stringify(sampleResume));
  const emailMatch = text.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  const phoneMatch = text.match(/(\+?\d[\d\s().-]{7,}\d)/);
  const linkedin = text.match(/linkedin\.com\/in\/[\w-]+/i)?.[0];
  const website = text.match(/https?:\/\/[\w./-]+/i)?.[0];
  const lines = text.split(/\r?\n|(?<=[.!?])\s+/).map(l => l.trim()).filter(Boolean);
  const firstMeaningful = lines.find(l => l.length > 3 && l.length < 60 && !/[@:]/.test(l));

  if (firstMeaningful) base.personal.name = firstMeaningful;
  if (emailMatch) base.personal.email = emailMatch[0];
  if (phoneMatch) base.personal.phone = phoneMatch[0];
  if (linkedin) base.personal.linkedin = linkedin;
  if (website && !website.includes("linkedin")) base.personal.website = website;

  // Naive summary from first paragraph after "summary" keyword or the first 2 sentences
  const summaryIdx = lines.findIndex(l => /^(summary|profile|about)/i.test(l));
  if (summaryIdx >= 0) {
    const parts = lines.slice(summaryIdx + 1, summaryIdx + 5).filter(l => l.length > 30);
    if (parts.length) base.summary = parts.join(" ").slice(0, 500);
  }

  // Skills — look for a "skills" line
  const skillsIdx = lines.findIndex(l => /^skills/i.test(l));
  if (skillsIdx >= 0) {
    const chunk = lines.slice(skillsIdx + 1, skillsIdx + 4).join(", ");
    const skills = Array.from(new Set(chunk.split(/[,;•·|/\n]+/).map(s => s.trim()).filter(s => s.length > 1 && s.length < 40))).slice(0, 20);
    if (skills.length) base.skills = skills;
  }
  return base;
}

function buildSeedFromSample(): string {
  return `${sampleResume.personal.name}\n${sampleResume.personal.title}\n${sampleResume.summary}\n\nSkills: ${sampleResume.skills.join(", ")}`;
}

function optimizedToResumeData(o: OptimizedResume): ResumeData {
  const parts = (o.contact || "").split("|").map(s => s.trim());
  const email = parts.find(p => /@/.test(p)) ?? sampleResume.personal.email;
  const phone = parts.find(p => /\d/.test(p) && !/@/.test(p) && !/linkedin/i.test(p)) ?? sampleResume.personal.phone;
  const linkedin = parts.find(p => /linkedin/i.test(p)) ?? sampleResume.personal.linkedin;
  const location = parts.find(p => p !== email && p !== phone && p !== linkedin && !/https?:/.test(p)) ?? sampleResume.personal.location;
  return {
    personal: {
      name: o.name || sampleResume.personal.name,
      title: o.title || sampleResume.personal.title,
      email, phone, location, linkedin,
      website: sampleResume.personal.website,
    },
    summary: o.summary,
    skills: o.skills,
    experience: o.experience.map(e => ({ role: e.role, company: e.company, period: e.period, bullets: e.bullets })),
    education: o.education.map(ed => ({ degree: ed.degree, school: ed.school, period: ed.period })),
    projects: o.projects,
    certifications: sampleResume.certifications,
    languages: sampleResume.languages,
  };
}

function computeCompletion(r: ResumeData) {
  const per: Record<SectionId, number> = {
    personal: pct([r.personal.name, r.personal.title, r.personal.email, r.personal.phone, r.personal.location, r.personal.linkedin]),
    summary: r.summary.trim().length > 80 ? 100 : Math.min(100, Math.round((r.summary.length / 80) * 100)),
    skills: r.skills.length >= 8 ? 100 : Math.round((r.skills.length / 8) * 100),
    experience: r.experience.length === 0 ? 0 : Math.round(r.experience.reduce((a, e) => a + (e.role && e.company && e.bullets.length ? 1 : 0), 0) / r.experience.length * 100),
    projects: r.projects.length === 0 ? 0 : 100,
    education: r.education.length ? 100 : 0,
    certifications: r.certifications.length ? 100 : 0,
    languages: r.languages.length ? 100 : 0,
    awards: 0, references: 0,
  };
  const weighted = per.personal * 0.15 + per.summary * 0.15 + per.skills * 0.15 + per.experience * 0.3 + per.projects * 0.1 + per.education * 0.15;
  return { perSection: per, total: Math.round(weighted) };
}
function pct(vals: string[]) {
  const filled = vals.filter(v => v && v.trim().length > 0).length;
  return Math.round((filled / vals.length) * 100);
}

function computeScores(r: ResumeData, target: { role: string; company: string }) {
  const text = JSON.stringify(r).toLowerCase();
  const targetTokens = target.role.toLowerCase().split(/\s+/).filter(Boolean);
  const matched = targetTokens.filter(t => text.includes(t)).length;
  const keyword = targetTokens.length ? Math.round((matched / targetTokens.length) * 100) : 70;
  const hasMetrics = /\d+%|\$\d+|\d+\+/.test(text);
  const formatting = 80 + (r.experience.length ? 10 : 0) + (r.skills.length >= 8 ? 10 : 0);
  const readability = Math.min(100, 60 + Math.round(r.summary.split(" ").length / 4));
  const ats = Math.round((keyword * 0.4 + formatting * 0.3 + readability * 0.3) * (hasMetrics ? 1 : 0.9));
  const recruiter = Math.round(ats * 0.95);
  const shortlist = ats >= 85 ? "High" : ats >= 70 ? "Medium" : "Low";
  return { keyword, ats: Math.min(100, ats), formatting: Math.min(100, formatting), readability, recruiter: Math.min(100, recruiter), shortlist };
}

function detectIssues(r: ResumeData, target: { role: string; company: string }) {
  const issues: { issue: string; severity: "Critical" | "Medium" | "Low"; fix: string }[] = [];
  if (r.summary.length < 100) issues.push({ issue: "Weak summary", severity: "Medium", fix: "Expand to 3–4 sentences with role, years, top skills." });
  if (r.skills.length < 8) issues.push({ issue: "Too few skills", severity: "Medium", fix: "Add 8+ hard skills matching your target role." });
  const text = JSON.stringify(r).toLowerCase();
  if (!/\d+%|\d+\+/.test(text)) issues.push({ issue: "No quantified achievements", severity: "Critical", fix: "Add metrics (%, $, #) to at least 3 bullets." });
  if (target.role && !text.includes(target.role.toLowerCase().split(" ")[0])) issues.push({ issue: `Missing target keyword: ${target.role}`, severity: "Critical", fix: "Weave the target role/keywords into summary + top bullets." });
  const passive = /\b(was|were|been)\s+\w+ed\b/i.test(text);
  if (passive) issues.push({ issue: "Passive language detected", severity: "Low", fix: "Start bullets with strong action verbs (Led, Built, Shipped)." });
  return issues;
}

function quickRewrite(s: string): string {
  if (!s) return s;
  const t = s.trim().replace(/^(i |my |we )/i, "");
  const first = t.charAt(0).toUpperCase() + t.slice(1);
  return first.replace(/\bhelped\b/gi, "led").replace(/\bworked on\b/gi, "shipped").replace(/\bresponsible for\b/gi, "owned");
}
function quantify(s: string): string {
  if (!s) return s;
  if (/\d/.test(s)) return s;
  return s.replace(/\.$/, "") + ", improving efficiency by 30% across the team.";
}
function generateAchievement(role: string): string {
  const r = role || "the team";
  return `Delivered high-impact initiative as ${r}, improving key KPIs by 25% and unblocking 3 downstream teams.`;
}
