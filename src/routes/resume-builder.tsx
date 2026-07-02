import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useEffect, useMemo, useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import {
  Search, SlidersHorizontal, Eye, Check, Download, Copy, Printer, X,
  Monitor, Tablet, Smartphone, Palette, Type as TypeIcon, Save,
  Plus, Trash2, ChevronDown, Sparkles,
} from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { templates, type TemplateCategory } from "@/components/resume-templates/TemplateRegistry";
import type { TemplateComponent } from "@/components/resume-templates/types";
import { sampleResume, type ResumeData } from "@/lib/resume-data";
import { downloadPdf, downloadDocx, resumeToPlainText } from "@/lib/resume-export";
import type { OptimizedResume } from "@/lib/analyzer.functions";

export const Route = createFileRoute("/resume-builder")({
  head: () => ({
    meta: [
      { title: "AI Resume Builder — ShortlistAI" },
      { name: "description", content: "Pick from 10+ real, ATS-optimized templates and build your resume with a live editable preview." },
    ],
  }),
  component: ResumeBuilderPage,
});

const DRAFT_KEY = "shortlistai_resume_draft_v2";

// ---- Lazy templates (only selected loads eagerly during preview) ----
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
  { name: "Pink", value: "#db2777" },
];
const FONTS = ["Inter", "Poppins", "Roboto", "Lato", "Open Sans", "Merriweather"];
const FILTERS: (TemplateCategory | "All" | "ATS Friendly")[] = [
  "All", "ATS Friendly", "Professional", "Creative", "Executive", "Student", "Developer", "Sidebar", "Timeline",
];
const SORTS = ["Most Popular", "Highest ATS Score", "Newest", "Alphabetical"] as const;

function ResumeBuilderPage() {
  useEffect(() => { window.scrollTo(0, 0); }, []);

  // ---- Resume state ----
  const [resume, setResume] = useState<ResumeData>(() => {
    if (typeof window !== "undefined") {
      try { const s = localStorage.getItem(DRAFT_KEY); if (s) return JSON.parse(s); } catch { /* ignore */ }
    }
    return sampleResume;
  });
  useEffect(() => { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(resume)); } catch { /* ignore */ } }, [resume]);

  // ---- Selection state ----
  const [selectedId, setSelectedId] = useState("modern");
  const [accent, setAccent] = useState(COLORS[0].value);
  const [font, setFont] = useState(FONTS[0]);
  const [zoom, setZoom] = useState(0.7);

  // ---- Gallery state ----
  const [q, setQ] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [sort, setSort] = useState<(typeof SORTS)[number]>("Most Popular");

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

  const selected = templates.find(t => t.id === selectedId)!;
  const SelectedComp = lazyTemplates[selectedId];

  // ---- Preview modal ----
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const openPreview = (id: string) => { setPreviewId(id); setPreviewOpen(true); };

  // ---- Exports ----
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
  const onPDF = async () => { try { await downloadPdf(toOptimized(), `${resume.personal.name.replace(/\s+/g, "_")}_Resume.pdf`); toast.success("PDF downloaded"); } catch { toast.error("Failed to export PDF"); } };
  const onDOCX = async () => { try { await downloadDocx(toOptimized(), `${resume.personal.name.replace(/\s+/g, "_")}_Resume.docx`); toast.success("DOCX downloaded"); } catch { toast.error("Failed to export DOCX"); } };
  const onCopy = async () => { try { await navigator.clipboard.writeText(resumeToPlainText(toOptimized())); toast.success("Copied to clipboard"); } catch { toast.error("Copy failed"); } };
  const onPrint = () => window.print();
  const saveDraft = () => { toast.success("Draft saved"); };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <SiteNavbar />

      {/* Hero */}
      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700"><Sparkles className="h-3.5 w-3.5" /> Real templates · Live preview</div>
              <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">AI Resume Builder</h1>
              <p className="mt-1 max-w-2xl text-sm text-slate-600">Pick a template, edit any section, and watch your resume update in real time. Every design is ATS-tested.</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button onClick={saveDraft} className="inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50"><Save className="h-4 w-4" /> Save</button>
              <button onClick={onCopy} className="inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50"><Copy className="h-4 w-4" /> Copy</button>
              <button onClick={onPrint} className="inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50"><Printer className="h-4 w-4" /> Print</button>
              <button onClick={onDOCX} className="inline-flex items-center gap-1.5 rounded-lg border bg-white px-3 py-2 text-sm hover:bg-slate-50"><Download className="h-4 w-4" /> DOCX</button>
              <button onClick={onPDF} className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"><Download className="h-4 w-4" /> PDF</button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters */}
      <section className="border-b bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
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
                <select value={sort} onChange={e => setSort(e.target.value as any)} className="appearance-none rounded-lg border bg-white pl-8 pr-8 py-1.5 text-xs">
                  {SORTS.map(s => <option key={s}>{s}</option>)}
                </select>
                <SlidersHorizontal className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
                <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Gallery + Preview */}
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[1fr_460px]">
          {/* Gallery */}
          <div>
            <h2 className="mb-3 text-sm font-semibold text-slate-500">Templates ({filtered.length})</h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
              <AnimatePresence>
                {filtered.map(t => {
                  const Component = t.component;
                  const isSelected = t.id === selectedId;
                  return (
                    <motion.div
                      key={t.id}
                      layout
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      whileHover={{ y: -3 }}
                      className={`group relative overflow-hidden rounded-xl border bg-white shadow-sm transition ${isSelected ? "border-blue-600 ring-2 ring-blue-200" : "border-slate-200 hover:shadow-md"}`}
                    >
                      <div className="relative aspect-[8.5/11] w-full overflow-hidden bg-slate-100">
                        <div className="pointer-events-none absolute left-0 top-0 origin-top-left" style={{ transform: "scale(0.235)", width: 816 }}>
                          <Component resume={resume} accent={t.defaultAccent} />
                        </div>
                        <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-1 bg-gradient-to-t from-black/60 to-transparent p-2 opacity-0 transition group-hover:opacity-100">
                          <button onClick={() => openPreview(t.id)} className="inline-flex items-center gap-1 rounded-md bg-white/95 px-2 py-1 text-[11px] font-medium text-slate-900 hover:bg-white"><Eye className="h-3 w-3" />Preview</button>
                          <button onClick={() => { setSelectedId(t.id); setAccent(t.defaultAccent); toast.success(`${t.name} applied`); }} className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2 py-1 text-[11px] font-medium text-white hover:bg-blue-700"><Check className="h-3 w-3" />Use</button>
                        </div>
                        {isSelected && <div className="absolute right-2 top-2 rounded-full bg-blue-600 p-1 text-white shadow"><Check className="h-3 w-3" /></div>}
                      </div>
                      <div className="p-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="truncate text-sm font-semibold">{t.name}</div>
                          <div className="shrink-0 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-700">ATS {t.ats}</div>
                        </div>
                        {t.badge && <div className="mt-1 truncate text-[10px] text-slate-500">{t.badge}</div>}
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>

          {/* Right: editor + live preview */}
          <div className="space-y-4">
            {/* Customization */}
            <div className="rounded-xl border bg-white p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-500"><Palette className="h-3.5 w-3.5" /> COLOR</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {COLORS.map(c => (
                  <button key={c.value} onClick={() => setAccent(c.value)} title={c.name}
                    className={`h-7 w-7 rounded-full ring-2 ring-offset-2 transition ${accent === c.value ? "ring-blue-600" : "ring-transparent"}`} style={{ background: c.value }} />
                ))}
              </div>
              <div className="mt-4 flex items-center gap-2 text-xs font-semibold text-slate-500"><TypeIcon className="h-3.5 w-3.5" /> FONT</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {FONTS.map(f => (
                  <button key={f} onClick={() => setFont(f)} style={{ fontFamily: f }}
                    className={`rounded-md border px-2 py-1 text-xs ${font === f ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200 hover:bg-slate-50"}`}>{f}</button>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500">ZOOM</span>
                <input type="range" min={0.4} max={1} step={0.05} value={zoom} onChange={e => setZoom(parseFloat(e.target.value))} className="w-40" />
                <span className="w-10 text-right text-slate-500">{Math.round(zoom * 100)}%</span>
              </div>
            </div>

            {/* Live preview */}
            <div className="rounded-xl border bg-white p-3 shadow-sm">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-xs font-semibold text-slate-500">LIVE PREVIEW · {selected.name}</div>
                <button onClick={() => openPreview(selectedId)} className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] hover:bg-slate-50"><Eye className="h-3 w-3" /> Fullscreen</button>
              </div>
              <div className="relative overflow-hidden rounded-lg bg-slate-100" style={{ height: 1056 * zoom * 0.55 }}>
                <div className="absolute left-1/2 top-4 origin-top -translate-x-1/2" style={{ transform: `translateX(-50%) scale(${zoom * 0.55})` }}>
                  <Suspense fallback={<div className="grid h-[1056px] w-[816px] place-items-center bg-white text-sm text-slate-400">Loading template…</div>}>
                    <SelectedComp resume={resume} accent={accent} font={font} />
                  </Suspense>
                </div>
              </div>
            </div>

            {/* Editor */}
            <ResumeEditor resume={resume} setResume={setResume} />
          </div>
        </div>
      </section>

      {/* Preview modal */}
      <PreviewModal open={previewOpen} onClose={() => setPreviewOpen(false)} templateId={previewId} resume={resume} accent={accent} font={font} onUse={id => { setSelectedId(id); setPreviewOpen(false); toast.success("Template applied"); }} />

      <SiteFooter />
    </div>
  );
}

/* -------------------- Editor -------------------- */
function ResumeEditor({ resume, setResume }: { resume: ResumeData; setResume: (r: ResumeData) => void }) {
  const [tab, setTab] = useState<"personal" | "summary" | "skills" | "exp" | "edu" | "proj">("personal");
  const set = <K extends keyof ResumeData>(k: K, v: ResumeData[K]) => setResume({ ...resume, [k]: v });
  const setPersonal = <K extends keyof ResumeData["personal"]>(k: K, v: string) => setResume({ ...resume, personal: { ...resume.personal, [k]: v } });

  return (
    <div className="rounded-xl border bg-white shadow-sm">
      <div className="flex flex-wrap gap-1 border-b p-1 text-xs">
        {[
          ["personal", "Personal"], ["summary", "Summary"], ["skills", "Skills"],
          ["exp", "Experience"], ["edu", "Education"], ["proj", "Projects"],
        ].map(([id, label]) => (
          <button key={id} onClick={() => setTab(id as any)}
            className={`rounded-md px-3 py-1.5 ${tab === id ? "bg-blue-600 text-white" : "text-slate-600 hover:bg-slate-100"}`}>{label}</button>
        ))}
      </div>
      <div className="space-y-3 p-4 text-sm">
        {tab === "personal" && (
          <div className="grid grid-cols-2 gap-3">
            {([
              ["name", "Full name"], ["title", "Headline"], ["email", "Email"], ["phone", "Phone"],
              ["location", "Location"], ["linkedin", "LinkedIn"], ["website", "Website"],
            ] as const).map(([k, label]) => (
              <label key={k} className="col-span-2 sm:col-span-1">
                <div className="mb-1 text-[11px] font-medium text-slate-500">{label}</div>
                <input value={resume.personal[k]} onChange={e => setPersonal(k, e.target.value)} className="w-full rounded-md border px-2.5 py-1.5 text-sm outline-none focus:border-blue-500" />
              </label>
            ))}
          </div>
        )}
        {tab === "summary" && (
          <textarea value={resume.summary} onChange={e => set("summary", e.target.value)} rows={6} className="w-full rounded-md border p-2 text-sm outline-none focus:border-blue-500" />
        )}
        {tab === "skills" && (
          <div>
            <div className="mb-1 text-[11px] text-slate-500">Comma-separated</div>
            <textarea value={resume.skills.join(", ")} onChange={e => set("skills", e.target.value.split(",").map(s => s.trim()).filter(Boolean))} rows={4} className="w-full rounded-md border p-2 text-sm outline-none focus:border-blue-500" />
          </div>
        )}
        {tab === "exp" && (
          <ListEditor
            items={resume.experience}
            onChange={v => set("experience", v)}
            empty={{ role: "", company: "", period: "", location: "", bullets: [""] }}
            render={(item, upd) => (
              <>
                <TwoCol>
                  <F label="Role" value={item.role} onChange={v => upd({ ...item, role: v })} />
                  <F label="Company" value={item.company} onChange={v => upd({ ...item, company: v })} />
                  <F label="Period" value={item.period} onChange={v => upd({ ...item, period: v })} />
                  <F label="Location" value={item.location || ""} onChange={v => upd({ ...item, location: v })} />
                </TwoCol>
                <BulletEditor bullets={item.bullets} onChange={b => upd({ ...item, bullets: b })} />
              </>
            )}
          />
        )}
        {tab === "edu" && (
          <ListEditor
            items={resume.education}
            onChange={v => set("education", v)}
            empty={{ degree: "", school: "", period: "", details: "" }}
            render={(item, upd) => (
              <TwoCol>
                <F label="Degree" value={item.degree} onChange={v => upd({ ...item, degree: v })} />
                <F label="School" value={item.school} onChange={v => upd({ ...item, school: v })} />
                <F label="Period" value={item.period} onChange={v => upd({ ...item, period: v })} />
                <F label="Details" value={item.details || ""} onChange={v => upd({ ...item, details: v })} />
              </TwoCol>
            )}
          />
        )}
        {tab === "proj" && (
          <ListEditor
            items={resume.projects}
            onChange={v => set("projects", v)}
            empty={{ name: "", description: "", bullets: [""] }}
            render={(item, upd) => (
              <>
                <TwoCol>
                  <F label="Name" value={item.name} onChange={v => upd({ ...item, name: v })} />
                  <F label="Description" value={item.description} onChange={v => upd({ ...item, description: v })} />
                </TwoCol>
                <BulletEditor bullets={item.bullets} onChange={b => upd({ ...item, bullets: b })} />
              </>
            )}
          />
        )}
      </div>
    </div>
  );
}

function TwoCol({ children }: { children: React.ReactNode }) { return <div className="grid grid-cols-2 gap-2">{children}</div>; }
function F({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="col-span-2 sm:col-span-1">
      <div className="mb-1 text-[11px] font-medium text-slate-500">{label}</div>
      <input value={value} onChange={e => onChange(e.target.value)} className="w-full rounded-md border px-2.5 py-1.5 text-sm outline-none focus:border-blue-500" />
    </label>
  );
}
function BulletEditor({ bullets, onChange }: { bullets: string[]; onChange: (b: string[]) => void }) {
  return (
    <div className="mt-2 space-y-1.5">
      <div className="text-[11px] font-medium text-slate-500">Bullets</div>
      {bullets.map((b, i) => (
        <div key={i} className="flex gap-1.5">
          <input value={b} onChange={e => { const copy = [...bullets]; copy[i] = e.target.value; onChange(copy); }} className="flex-1 rounded-md border px-2.5 py-1.5 text-sm outline-none focus:border-blue-500" />
          <button onClick={() => onChange(bullets.filter((_, k) => k !== i))} className="rounded-md border p-1.5 text-slate-500 hover:bg-slate-50"><Trash2 className="h-3.5 w-3.5" /></button>
        </div>
      ))}
      <button onClick={() => onChange([...bullets, ""])} className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] text-slate-600 hover:bg-slate-50"><Plus className="h-3 w-3" /> Add bullet</button>
    </div>
  );
}
function ListEditor<T>({ items, onChange, empty, render }: { items: T[]; onChange: (v: T[]) => void; empty: T; render: (item: T, upd: (n: T) => void) => React.ReactNode }) {
  return (
    <div className="space-y-3">
      {items.map((item, i) => (
        <div key={i} className="rounded-lg border p-3">
          <div className="mb-2 flex items-center justify-between">
            <div className="text-[11px] font-semibold text-slate-500">#{i + 1}</div>
            <button onClick={() => onChange(items.filter((_, k) => k !== i))} className="text-slate-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
          {render(item, (n: T) => { const copy = [...items]; copy[i] = n; onChange(copy); })}
        </div>
      ))}
      <button onClick={() => onChange([...items, empty])} className="inline-flex items-center gap-1 rounded-md border border-dashed px-3 py-1.5 text-xs text-slate-600 hover:bg-slate-50"><Plus className="h-3.5 w-3.5" /> Add</button>
    </div>
  );
}

/* -------------------- Preview modal -------------------- */
function PreviewModal({ open, onClose, templateId, resume, accent, font, onUse }: {
  open: boolean; onClose: () => void; templateId: string | null; resume: ResumeData; accent: string; font: string; onUse: (id: string) => void;
}) {
  const [device, setDevice] = useState<"desktop" | "tablet" | "mobile">("desktop");
  const containerRef = useRef<HTMLDivElement>(null);

  const onKey = useCallback((e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }, [onClose]);
  useEffect(() => {
    if (!open) return;
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open, onKey]);

  if (!open || !templateId) return null;
  const meta = templates.find(t => t.id === templateId);
  if (!meta) return null;
  const Comp = lazyTemplates[templateId];
  const width = device === "desktop" ? 900 : device === "tablet" ? 700 : 420;
  const scale = device === "desktop" ? 1 : device === "tablet" ? 0.78 : 0.48;

  return (
    <div role="dialog" aria-modal className="fixed inset-0 z-[100] flex flex-col bg-black/70 backdrop-blur-sm">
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
      <div ref={containerRef} className="flex-1 overflow-auto p-6">
        <div className="mx-auto rounded-lg bg-white shadow-2xl" style={{ width }}>
          <div className="origin-top-left" style={{ transform: `scale(${(width / 816) * scale})`, width: 816, height: 1056 * (width / 816) * scale }}>
            <Suspense fallback={<div className="grid h-[1056px] w-[816px] place-items-center bg-white text-sm text-slate-400">Loading…</div>}>
              <Comp resume={resume} accent={accent} font={font} />
            </Suspense>
          </div>
        </div>
      </div>
    </div>
  );
}
