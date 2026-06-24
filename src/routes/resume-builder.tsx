import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Monitor, Smartphone, Minus, Plus, LayoutGrid, Eye, Award, Check, FileText, Sparkles, Lightbulb, Save, Download, Copy, ArrowRight, RefreshCw, ChevronRight, Lock } from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { downloadPdf, downloadDocx, resumeToPlainText } from "@/lib/resume-export";
import type { OptimizedResume } from "@/lib/analyzer.functions";

export const Route = createFileRoute("/resume-builder")({
  head: () => ({ meta: [
    { title: "AI Resume Builder — ShortlistAI" },
    { name: "description", content: "Build an ATS-optimized resume from scratch with AI. Pick a template, fill in details, and download in PDF or DOCX — free." },
    { property: "og:title", content: "AI Resume Builder — ShortlistAI" },
    { property: "og:description", content: "Build a recruiter-ready resume in minutes." },
  ]}),
  component: ResumeBuilderPage,
});

const sections = ["Personal Info", "Summary", "Experience", "Education", "Skills", "Projects", "Certifications", "Achievements", "Additional"];
const DRAFT_KEY = "shortlistai_resume_draft";

function ResumeBuilderPage() {
  const [active, setActive] = useState(0);
  const [device, setDevice] = useState<"d" | "m">("d");
  const [zoom, setZoom] = useState(100);
  const [form, setForm] = useState(() => {
    if (typeof window !== "undefined") {
      try { const s = localStorage.getItem(DRAFT_KEY); if (s) return JSON.parse(s); } catch { /* ignore */ }
    }
    return { name: "John Doe", email: "john.doe@email.com", phone: "+1 (123) 456-7890", location: "San Francisco, CA, USA", linkedin: "linkedin.com/in/johndoe", website: "johndoe.dev", headline: "Frontend Developer | React | TypeScript | Next.js" };
  });

  const buildResume = (): OptimizedResume => ({
    name: form.name || "Your Name",
    title: form.headline?.split("|")[0]?.trim() || "Professional",
    contact: [form.email, form.phone, form.location, form.linkedin, form.website].filter(Boolean).join(" | "),
    summary: `${form.headline}. Results-driven professional based in ${form.location} with a track record of shipping high-impact products.`,
    skills: ["React","Next.js","TypeScript","JavaScript (ES6+)","HTML5","CSS3 / Tailwind","Node.js","REST APIs","Git / GitHub"],
    experience: [{ role: "Senior Frontend Developer", company: "TechNova Inc.", period: "Jan 2022 — Present", bullets: [
      "Built and maintained scalable web applications using React, Next.js, and TypeScript.",
      "Improved performance by 35% with code splitting and lazy loading.",
      "Mentored 4 engineers and led front-end architecture decisions.",
    ]}],
    projects: [{ name: "Portfolio Website", description: "Built with Next.js, Tailwind CSS, and Framer Motion.", bullets: ["100/100 Lighthouse score","Deployed on Vercel with edge caching"] }],
    education: [{ degree: "B.Sc. in Computer Science", school: "University of California", period: "2016 — 2020" }],
  });

  const saveDraft = () => {
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(form)); toast.success("Draft saved locally"); }
    catch { toast.error("Could not save draft"); }
  };
  const exportPdf = async () => { try { await downloadPdf(buildResume()); toast.success("PDF downloaded"); } catch (e) { toast.error("PDF failed", { description: e instanceof Error ? e.message : undefined }); } };
  const exportDocx = async () => { try { await downloadDocx(buildResume()); toast.success("DOCX downloaded"); } catch (e) { toast.error("DOCX failed", { description: e instanceof Error ? e.message : undefined }); } };
  const copyContent = async () => { try { await navigator.clipboard.writeText(resumeToPlainText(buildResume())); toast.success("Resume copied to clipboard"); } catch { toast.error("Copy failed"); } };


  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />
      <main className="container-page py-8 sm:py-10">
        <nav className="text-xs text-muted-foreground flex items-center gap-1.5"><Link to="/" className="hover:text-primary">Home</Link><ChevronRight className="size-3" /><span className="text-primary font-medium">Resume Builder</span></nav>

        <header className="mt-4 grid gap-4 sm:flex sm:items-start sm:justify-between">
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">Build Your ATS-Optimized Resume</h1>
            <p className="mt-2 text-sm text-muted-foreground">Choose a template and build your resume in minutes.</p>
          </div>
          <div className="inline-flex shrink-0 items-center rounded-xl border border-border bg-white p-1 shadow-sm">
            <button className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg text-muted-foreground">From Existing Resume</button>
            <button className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg border border-primary/30 bg-primary/5 text-primary"><RefreshCw className="size-3.5" /> New Resume</button>
          </div>
        </header>

        <div className="mt-6 grid gap-5 lg:grid-cols-[280px_1fr]">
          {/* Left column */}
          <aside className="space-y-4">
            <div className="rounded-2xl border border-border bg-white p-4 shadow-sm">
              <div className="text-sm font-bold">Templates</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                {[0,1,2,3].map(i => (
                  <button key={i} className={`relative aspect-[3/4] rounded-lg border-2 overflow-hidden ${i===0 ? "border-primary" : "border-border"} bg-gradient-to-b from-secondary/40 to-secondary/10`}>
                    <div className="p-1.5 space-y-1">
                      <div className="h-1 bg-foreground/30 rounded w-2/3" />
                      <div className="h-0.5 bg-foreground/20 rounded w-1/2" />
                      <div className="mt-2 space-y-0.5">{Array.from({length:6}).map((_,k)=><div key={k} className="h-0.5 bg-foreground/15 rounded" />)}</div>
                    </div>
                    {i===0 && <div className="absolute bottom-1 right-1 grid h-4 w-4 place-items-center rounded-full bg-primary text-primary-foreground"><Check className="size-2.5" /></div>}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex items-center justify-between text-xs">
                <span className="font-medium">Modern Professional</span>
                <button className="text-primary font-semibold">Change Template</button>
              </div>
            </div>

            <div className="rounded-2xl border border-border bg-white p-2 shadow-sm">
              {sections.map((s, i) => (
                <button key={s} onClick={() => setActive(i)} className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium transition ${active===i ? "bg-primary/10 text-primary" : "text-foreground/70 hover:bg-secondary/50"}`}>
                  <FileText className="size-4" /> {s}
                </button>
              ))}
              <button className="mt-1 w-full inline-flex items-center justify-center gap-1.5 rounded-lg border-dashed border border-border px-3 py-2.5 text-xs font-medium text-muted-foreground"><Plus className="size-3.5" /> Add Custom Section</button>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-700"><Lightbulb className="size-4" /> Pro Tip</div>
              <p className="mt-2 text-xs text-amber-900/80">Add more details and use keywords from the job description to increase your chances of getting shortlisted.</p>
            </div>
          </aside>

          {/* Middle form + preview */}
          <div className="grid gap-5 xl:grid-cols-[1fr_1.4fr]">
            {/* Form */}
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <div className="text-sm font-bold">Personal Information</div>
              <p className="mt-1 text-xs text-muted-foreground">Add your basic information.</p>
              <div className="mt-4 space-y-3">
                <Field label="Full Name" required><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={inp} /></Field>
                <Field label="Email" required><input value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className={inp} /></Field>
                <Field label="Phone"><input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className={inp} /></Field>
                <Field label="Location" required><input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} className={inp} /></Field>
                <Field label="LinkedIn"><input value={form.linkedin} onChange={e=>setForm({...form,linkedin:e.target.value})} className={inp} /></Field>
                <Field label="Portfolio / Website"><input value={form.website} onChange={e=>setForm({...form,website:e.target.value})} className={inp} /></Field>
                <Field label="Headline"><textarea value={form.headline} onChange={e=>setForm({...form,headline:e.target.value})} rows={2} className={inp + " resize-y"} /></Field>
                <button onClick={()=>setActive(Math.min(active+1, sections.length-1))} className="w-full mt-2 inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-md transition">Next Section <ArrowRight className="size-4" /></button>
              </div>
            </div>

            {/* Preview */}
            <div className="rounded-2xl border border-border bg-white p-3 sm:p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3 px-1">
                <div className="inline-flex items-center rounded-lg border border-border bg-secondary/30 p-1">
                  <button onClick={()=>setDevice("d")} className={`p-2 rounded ${device==="d" ? "bg-white shadow-sm" : ""}`}><Monitor className="size-4" /></button>
                  <button onClick={()=>setDevice("m")} className={`p-2 rounded ${device==="m" ? "bg-white shadow-sm" : ""}`}><Smartphone className="size-4" /></button>
                </div>
                <div className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-2 py-1">
                  <button onClick={()=>setZoom(Math.max(50,zoom-10))} className="grid h-7 w-7 place-items-center rounded hover:bg-secondary"><Minus className="size-3.5" /></button>
                  <span className="text-xs font-semibold w-10 text-center">{zoom}%</span>
                  <button onClick={()=>setZoom(Math.min(150,zoom+10))} className="grid h-7 w-7 place-items-center rounded hover:bg-secondary"><Plus className="size-3.5" /></button>
                </div>
                <button className="grid h-9 w-9 place-items-center rounded-lg border border-border"><LayoutGrid className="size-4" /></button>
                <div className="flex items-center gap-2">
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-white px-3 py-2 text-xs font-semibold text-primary"><Eye className="size-3.5" /> Preview</button>
                  <button className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary"><Award className="size-3.5" /> ATS Score</button>
                </div>
              </div>

              <div className="mt-4 rounded-2xl overflow-hidden shadow-sm border border-border">
                <ResumePreview form={form} />
              </div>
            </div>
          </div>
        </div>

        {/* Action bar */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 rounded-2xl border border-border bg-white p-4 shadow-sm">
          {[
            { i: Save, t: "Save Draft", onClick: saveDraft },
            { i: FileText, t: "Download PDF", color: "text-rose-500", onClick: exportPdf },
            { i: FileText, t: "Download DOCX", color: "text-primary", onClick: exportDocx },
            { i: Copy, t: "Copy Content", onClick: copyContent },
          ].map(b => (
            <button key={b.t} onClick={b.onClick} className="inline-flex items-center gap-2 rounded-lg border border-border bg-white px-4 py-2.5 text-sm font-semibold hover:bg-secondary/40 transition">
              <b.i className={`size-4 ${b.color || "text-foreground/70"}`} /> {b.t}
            </button>
          ))}
          <Link to="/analyzer" className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-md">ATS Check <ArrowRight className="size-4" /></Link>
        </div>


        {/* Footer card */}
        <section className="mt-8 rounded-3xl border border-border bg-secondary/30 p-5 sm:p-7">
          <div className="text-base font-bold">Why build your resume with ShortlistAI?</div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { i: Award, t: "ATS Optimized", d: "Built with ATS rules for higher shortlisting chance" },
              { i: Sparkles, t: "Smart Suggestions", d: "Get real-time suggestions to improve your resume content" },
              { i: FileText, t: "Professional Templates", d: "Choose from modern, recruiter-approved templates" },
              { i: Lock, t: "100% Free", d: "Build and download your resume for absolutely free" },
            ].map(b => (
              <div key={b.t} className="rounded-2xl bg-white border border-border p-4">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><b.i className="size-4" /></div>
                <div className="mt-3 text-sm font-bold">{b.t}</div>
                <div className="mt-1 text-xs text-muted-foreground">{b.d}</div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

const inp = "w-full h-10 rounded-lg border border-border bg-secondary/30 px-3 text-sm outline-none focus:border-primary focus:bg-white";

function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-foreground/80">{label} {required && <span className="text-rose-500">*</span>}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}

function ResumePreview({ form }: { form: { name: string; email: string; phone: string; location: string; linkedin: string; website: string; headline: string } }) {
  const initials = form.name.split(" ").map(p=>p[0]).join("").slice(0,2).toUpperCase();
  return (
    <div className="grid grid-cols-[120px_1fr] sm:grid-cols-[180px_1fr] bg-white text-[10px] sm:text-xs">
      <aside className="bg-[#1e3a5f] text-white p-3 sm:p-5 space-y-4">
        <div className="grid h-14 w-14 sm:h-20 sm:w-20 place-items-center rounded-full bg-primary text-base sm:text-xl font-bold">{initials}</div>
        <div>
          <div className="font-bold text-primary text-[10px] tracking-wider">SKILLS</div>
          <ul className="mt-1.5 space-y-0.5">{["React","Next.js","TypeScript","JavaScript (ES6+)","HTML5","CSS3 / Tailwind","Node.js","REST APIs","Git / GitHub"].map(s=><li key={s}>• {s}</li>)}</ul>
        </div>
        <div>
          <div className="font-bold text-primary text-[10px] tracking-wider">EDUCATION</div>
          <div className="mt-1.5">B.Sc. in Computer Science<br/>University of California<br/>2016 — 2020</div>
        </div>
        <div>
          <div className="font-bold text-primary text-[10px] tracking-wider">CERTIFICATIONS</div>
          <ul className="mt-1.5 space-y-1">{["AWS Certified Developer","Meta Front-End Developer","Google UX Design"].map(s=><li key={s}>• {s}</li>)}</ul>
        </div>
      </aside>
      <main className="p-3 sm:p-5 space-y-3 text-foreground">
        <div>
          <div className="text-base sm:text-2xl font-bold">{form.name}</div>
          <div className="text-primary font-semibold text-xs sm:text-sm">Frontend Developer</div>
          <p className="mt-1.5 leading-relaxed text-[9px] sm:text-[11px] text-foreground/80">Frontend Developer with 4+ years of experience building scalable web applications using React, TypeScript, and modern JavaScript frameworks.</p>
          <div className="mt-2 grid grid-cols-2 gap-1 text-[9px] sm:text-[10px] text-foreground/70">
            <span>✉ {form.email}</span><span>☎ {form.phone}</span>
            <span>📍 {form.location}</span><span>🔗 {form.linkedin}</span>
          </div>
        </div>
        <div>
          <div className="font-bold text-primary text-[10px] tracking-wider">EXPERIENCE</div>
          <div className="mt-1.5">
            <div className="font-semibold">Senior Frontend Developer</div>
            <div className="text-[9px] sm:text-[10px] text-muted-foreground">TechNova Inc. · Jan 2022 — Present · San Francisco</div>
            <ul className="mt-1 list-disc pl-4 space-y-0.5 text-[9px] sm:text-[11px]">
              <li>Built and maintained scalable web applications using React, Next.js, and TypeScript.</li>
              <li>Improved performance by 35% with code splitting and lazy loading.</li>
            </ul>
          </div>
        </div>
        <div>
          <div className="font-bold text-primary text-[10px] tracking-wider">PROJECTS</div>
          <div className="mt-1.5 text-[9px] sm:text-[11px]">
            <div className="font-semibold">Portfolio Website</div>
            <div className="text-muted-foreground">Built with Next.js, Tailwind CSS, and Framer Motion.</div>
          </div>
        </div>
      </main>
    </div>
  );
}
