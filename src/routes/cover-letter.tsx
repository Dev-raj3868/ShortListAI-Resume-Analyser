import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { FileText, CheckCircle2, Copy, Download, RefreshCw, Sparkles, ShieldCheck, Settings, Mail, Phone, MapPin, Linkedin, Globe } from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/cover-letter")({
  head: () => ({ meta: [
    { title: "AI Cover Letter Generator — ShortlistAI" },
    { name: "description", content: "Generate a personalized, recruiter-friendly cover letter in seconds — tailored to the role you're applying for." },
    { property: "og:title", content: "AI Cover Letter Generator — ShortlistAI" },
    { property: "og:description", content: "Personalized cover letters, instantly." },
  ]}),
  component: CoverLetterPage,
});

function buildLetter(form: { title: string; company: string; jd: string; tone: string; level: string; skills: string }) {
  const toneIntro: Record<string, string> = {
    Professional: "I am writing to express my strong interest in",
    Friendly: "I'm excited to reach out about",
    Enthusiastic: "I was thrilled to come across",
    Formal: "I am pleased to submit my application for",
  };
  const intro = toneIntro[form.tone] ?? toneIntro.Professional;
  const skillsLine = form.skills ? `My core toolkit — ${form.skills} — maps directly to the responsibilities outlined in your job description.` : "";
  return `${intro} the ${form.title} role at ${form.company}. As a ${form.level} engineer, I bring a track record of shipping production-grade products that improve user engagement, performance, and team velocity.\n\n${skillsLine}\n\nIn my current role I have:\n• Built and shipped customer-facing features that increased engagement by 35%.\n• Improved page performance by 40% through code-splitting and caching strategies.\n• Partnered with design, product, and backend teams to deliver on aggressive roadmaps.\n\nWhat draws me to ${form.company} is your commitment to building products that genuinely matter. I would love the opportunity to contribute to that mission and discuss how my background aligns with the team's needs.\n\nThank you for your time and consideration.`;
}

function CoverLetterPage() {
  const [form, setForm] = useState({ title: "Frontend Developer", company: "TechNova Inc.", jd: "We are looking for a Frontend Developer with experience in React, JavaScript, TypeScript, Next.js and modern frontend tools...", tone: "Professional", level: "Mid-level (2-5 years)", skills: "React, JavaScript, TypeScript, Next.js, Tailwind CSS" });
  const [version, setVersion] = useState(0);
  const body = useMemo(() => buildLetter(form), [form, version]);

  const generate = () => {
    if (!form.title.trim() || !form.company.trim() || form.jd.trim().length < 40) {
      toast.error("Fill in title, company, and a longer JD (40+ chars).");
      return;
    }
    setVersion(v => v + 1);
    toast.success("Cover letter generated");
  };
  const copy = async () => { try { await navigator.clipboard.writeText(body); toast.success("Cover letter copied"); } catch { toast.error("Copy failed"); } };
  const download = () => {
    const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = `${form.company.replace(/\s+/g,"_")}_Cover_Letter.txt`; a.click();
    URL.revokeObjectURL(url); toast.success("Cover letter downloaded");
  };
  const regenerate = () => { setVersion(v => v + 1); toast.success("Regenerated"); };


  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />
      <main className="container-page py-10 sm:py-14">
        <div className="grid gap-4 sm:flex sm:items-start sm:justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">New Cover Letter</h1>
            <p className="mt-2 text-sm text-muted-foreground">Generate a personalized, professional cover letter in seconds.</p>
          </div>
          <div className="inline-flex items-center gap-3 rounded-full border border-border bg-white px-4 py-2 shadow-sm">
            <div className="flex -space-x-2">{["#fde68a","#bfdbfe","#fecaca"].map((c,i)=><div key={i} className="h-7 w-7 rounded-full border-2 border-white" style={{background:c}}/>)}</div>
            <span className="text-xs font-semibold">10,000+ cover letters generated</span>
          </div>
        </div>

        <section className="mt-8 grid gap-6 lg:grid-cols-[420px_1fr]">
          {/* Left form */}
          <div className="rounded-3xl border border-border bg-white p-6 shadow-sm">
            <div className="text-sm font-bold">Provide Details</div>
            <p className="mt-1 text-xs text-muted-foreground">Enter the details below to create your cover letter.</p>

            <div className="mt-5 space-y-4">
              <div>
                <span className="text-xs font-semibold">Select Resume</span>
                <div className="mt-1.5 flex items-center justify-between gap-3 rounded-xl border border-border bg-secondary/30 p-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><FileText className="size-4" /></div>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">John_Doe_Resume.pdf</div>
                      <div className="text-[11px] text-muted-foreground">245 KB</div>
                    </div>
                  </div>
                  <CheckCircle2 className="size-5 text-emerald-500" />
                </div>
              </div>

              <Field label="Job Title" required><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className={inp} /></Field>
              <Field label="Company Name" required><input value={form.company} onChange={e=>setForm({...form,company:e.target.value})} className={inp} /></Field>
              <Field label="Job Description" required>
                <textarea value={form.jd} onChange={e=>setForm({...form,jd:e.target.value})} rows={4} maxLength={5000} className={inp+" resize-y min-h-[110px] py-2.5"} />
                <div className="mt-1 text-right text-[11px] text-muted-foreground">{form.jd.length} / 5000</div>
              </Field>
              <Field label="Tone of the Letter">
                <select value={form.tone} onChange={e=>setForm({...form,tone:e.target.value})} className={inp}>
                  {["Professional","Friendly","Enthusiastic","Formal"].map(o=><option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Experience Level">
                <select value={form.level} onChange={e=>setForm({...form,level:e.target.value})} className={inp}>
                  {["Entry-level (0-2 years)","Mid-level (2-5 years)","Senior (5-10 years)","Lead (10+ years)"].map(o=><option key={o}>{o}</option>)}
                </select>
              </Field>
              <Field label="Key Skills (Optional)">
                <input value={form.skills} onChange={e=>setForm({...form,skills:e.target.value})} className={inp} />
                <div className="mt-1 text-[11px] text-muted-foreground">Add skills you want to highlight in the cover letter.</div>
              </Field>
              <button className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 shadow-md transition">
                <Sparkles className="size-4" /> Generate Cover Letter
              </button>
            </div>
          </div>

          {/* Right preview */}
          <div className="rounded-3xl border border-border bg-white p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold">Your Cover Letter</div>
              <div className="flex flex-wrap gap-2">
                {[{i:Copy,t:"Copy"},{i:Download,t:"Download"},{i:RefreshCw,t:"Regenerate"}].map(b=>(
                  <button key={b.t} className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-semibold text-primary"><b.i className="size-3.5" /> {b.t}</button>
                ))}
              </div>
            </div>

            <article className="mt-5 rounded-2xl border border-border bg-white p-6 text-sm leading-relaxed">
              <div className="text-xl font-bold text-primary">John Doe</div>
              <div className="text-sm font-semibold">Frontend Developer</div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                <span className="inline-flex items-center gap-1"><Mail className="size-3.5"/> john.doe@email.com</span>
                <span className="inline-flex items-center gap-1"><Phone className="size-3.5"/> (123) 456-7890</span>
                <span className="inline-flex items-center gap-1"><MapPin className="size-3.5"/> San Francisco, CA</span>
                <span className="inline-flex items-center gap-1"><Linkedin className="size-3.5"/> linkedin.com/in/johndoe</span>
                <span className="inline-flex items-center gap-1"><Globe className="size-3.5"/> johndoe.dev</span>
              </div>
              <hr className="my-4 border-border" />
              <div className="text-xs text-muted-foreground">May 16, 2024</div>
              <div className="mt-4">
                Hiring Manager<br/>{form.company}<br/>San Francisco, CA
              </div>
              <p className="mt-4">Dear Hiring Manager,</p>
              <p className="mt-3">I am excited to apply for the {form.title} position at {form.company}. With over 3 years of experience building responsive, user-centric web applications using React, JavaScript, TypeScript, and modern frontend technologies, I am confident in my ability to contribute to your team and help deliver exceptional digital experiences.</p>
              <p className="mt-3">In my current role at WebCraft Solutions, I developed and maintained scalable web applications that improved user engagement by 35% and performance by 40%. I specialize in building clean, maintainable code and collaborating with cross-functional teams to transform ideas into impactful products.</p>
              <p className="mt-3">What excites me most about {form.company} is your commitment to innovation and building products that truly make a difference. I am eager to bring my technical skills, problem-solving mindset, and passion for creating intuitive UIs to your team.</p>
              <p className="mt-3">I have attached my resume for your review. I would love the opportunity to discuss how I can contribute to {form.company}'s continued success.</p>
              <p className="mt-3">Thank you for your time and consideration.</p>
              <p className="mt-3">Sincerely,</p>
              <p className="mt-1 font-[cursive] text-2xl text-primary italic">John Doe</p>
              <p className="text-xs text-muted-foreground">John Doe</p>
            </article>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 rounded-3xl border border-border bg-white p-6 shadow-sm">
          {[
            { i: FileText, t: "Personalized", d: "Tailored to your role and company." },
            { i: ShieldCheck, t: "ATS Friendly", d: "Formatted to pass ATS screening." },
            { i: FileText, t: "Professional", d: "Written in a professional and impactful tone." },
            { i: Settings, t: "AI Powered", d: "Smart AI that highlights your best skills." },
          ].map(b => (
            <div key={b.t} className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><b.i className="size-5" /></div>
              <div>
                <div className="text-sm font-bold">{b.t}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{b.d}</div>
              </div>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

const inp = "w-full h-11 rounded-xl border border-border bg-secondary/30 px-3 text-sm outline-none focus:border-primary focus:bg-white";
function Field({ label, required, children }: { label: string; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold">{label} {required && <span className="text-rose-500">*</span>}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}
