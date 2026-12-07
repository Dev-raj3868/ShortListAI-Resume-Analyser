import { createFileRoute, Link } from "@tanstack/react-router";
import { motion, useInView, AnimatePresence, useReducedMotion, MotionConfig } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, Check, Upload, FileText, Sparkles, Target, Search,
  ShieldCheck, FileCheck2, MessageSquare, Wand2, Pencil, Award,
  ChevronDown, CheckCircle2, XCircle, Users, Briefcase,
} from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";
import { EmailCaptureModal } from "@/components/EmailCaptureModal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ShortlistAI — Don't Just Apply. Get Shortlisted." },
      { name: "description", content: "Upload your resume and job description to discover ATS issues, missing keywords, recruiter concerns, and generate a tailored, ATS-optimized resume — free forever." },
      { property: "og:title", content: "ShortlistAI — Don't Just Apply. Get Shortlisted." },
      { property: "og:description", content: "Upload your resume and job description to discover ATS issues, missing keywords, recruiter concerns, and generate a tailored, ATS-optimized resume — free forever." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

/* ---------- motion helpers ---------- */
const ease = [0.22, 1, 0.36, 1] as [number, number, number, number];
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease } },
};
const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

function Reveal({ children, className, delay = 0 }: { children: React.ReactNode; className?: string; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={inView ? "show" : "hidden"}
      variants={{ hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease, delay } } }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function Counter({ to, suffix = "", duration = 1.6 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 3);
      setVal(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);
  return <span ref={ref}>{val.toLocaleString()}{suffix}</span>;
}

/* ---------- Circular progress ---------- */
function Ring({ value, color = "#2563eb", size = 96, stroke = 8, label }: { value: number; color?: string; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ref = useRef<SVGCircleElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(containerRef, { once: true });
  return (
    <div ref={containerRef} className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E6EAF2" strokeWidth={stroke} fill="none" />
        <motion.circle
          ref={ref}
          cx={size / 2} cy={size / 2} r={r}
          stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={inView ? { strokeDashoffset: c - (c * value) / 100 } : {}}
          transition={{ duration: 1.4, ease }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold tracking-tight" style={{ color }}>{value}{label === "%" ? "%" : ""}</span>
        {label && label !== "%" && <span className="text-[10px] text-muted-foreground -mt-0.5">{label}</span>}
      </div>
    </div>
  );
}

/* ============================================================
   NAVBAR — provided by shared SiteNavbar component
============================================================ */
function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 -z-10 grid-bg opacity-60" />
      <div className="absolute inset-x-0 top-0 -z-10 h-[600px]" style={{ background: "radial-gradient(1100px 500px at 50% -10%, rgba(37,99,235,0.10), transparent 60%)" }} />
      <div className="container-page pt-12 pb-20 md:pt-20 md:pb-28">
        <div className="grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-center">
          {/* LEFT */}
          <motion.div initial="hidden" animate="show" variants={stagger}>
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold text-foreground/75 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-primary" />
              A clearer path from application to interview
            </motion.div>

            <motion.h1 variants={fadeUp} className="mt-6 max-w-2xl font-display text-[2.5rem] leading-[1.08] sm:text-5xl md:text-6xl font-extrabold tracking-normal">
              ShortlistAI helps your resume
              <br />
              <span className="text-primary">fit the role that matters.</span>
            </motion.h1>

            <motion.p variants={fadeUp} className="mt-6 max-w-xl text-base sm:text-lg text-muted-foreground leading-relaxed">
              See what matches, find what’s missing, and get focused improvements before you apply. Start with your resume and the job you want.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/analyzer" className="group inline-flex items-center gap-2 rounded-lg bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_12px_32px_-10px_rgba(37,99,235,0.4)] transition-all hover:-translate-y-0.5 hover:bg-primary-dark">
                Check my resume for free
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
              <a href="#how" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-3.5 text-sm font-semibold text-foreground transition-colors hover:bg-secondary">
                See how it works <ArrowRight className="h-4 w-4" />
              </a>
            </motion.div>

            <motion.div variants={fadeUp} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-foreground/70">
              {["Free to use", "No account needed", "PDF & DOCX support"].map(t => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <span className="grid h-4 w-4 place-items-center rounded-full bg-success/10 text-success"><Check className="h-2.5 w-2.5" strokeWidth={3} /></span>
                  {t}
                </span>
              ))}
            </motion.div>
          </motion.div>

          {/* RIGHT — Dashboard mock */}
          <HeroDashboard />
        </div>
      </div>
    </section>
  );
}

function HeroDashboard() {
  const reduce = useReducedMotion();
  const t = (d: number, delay = 0) => ({ duration: reduce ? 0 : d, ease, delay: reduce ? 0 : delay });
  return (
    <motion.div initial={{ opacity: 0, y: reduce ? 0 : 30 }} animate={{ opacity: 1, y: 0 }} transition={t(0.8, 0.2)} className="relative mt-10 sm:mt-6 lg:mt-0">
      {/* Floating badge — Likely Shortlisted */}
      <motion.div
        initial={{ opacity: 0, x: reduce ? 0 : 30, y: reduce ? 0 : -10 }}
        animate={{ opacity: 1, x: 0, y: 0 }}
        transition={t(0.7, 0.8)}
        className="hidden sm:flex absolute -top-4 right-2 md:-right-6 z-20 soft-card px-4 py-3 items-center gap-3"
      >
        <span className="grid h-9 w-9 place-items-center rounded-full bg-emerald-500/15 text-emerald-600">
          <CheckCircle2 className="h-5 w-5" />
        </span>
        <div>
          <div className="text-sm font-semibold">Likely Shortlisted</div>
          <div className="text-[11px] text-muted-foreground">High Probability</div>
        </div>
      </motion.div>

      <div className="soft-card overflow-hidden bg-white p-4 md:p-5">
        <div className="grid grid-cols-[100px_1fr] gap-4">
          {/* sidebar */}
          <div className="rounded-xl bg-secondary p-2 flex flex-col gap-1">
            {[
              { i: <FileCheck2 className="h-4 w-4" />, l: "Overview", active: true },
              { i: <Search className="h-4 w-4" />, l: "Analysis" },
              { i: <Pencil className="h-4 w-4" />, l: "Cover Letter" },
              { i: <MessageSquare className="h-4 w-4" />, l: "Interview Prep" },
            ].map((t, i) => (
              <div key={i} className={`flex flex-col items-center gap-1 rounded-lg px-2 py-2.5 text-[10px] font-medium ${t.active ? "bg-white text-primary shadow-sm" : "text-muted-foreground"}`}>
                {t.i}
                <span className="leading-tight text-center">{t.l}</span>
              </div>
            ))}
          </div>
          {/* main */}
          <div className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <div className="text-[15px] font-semibold">A clearer picture of your fit</div>
                <div className="text-[11px] text-muted-foreground">See what to strengthen before you apply.</div>
              </div>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] font-semibold text-muted-foreground">Sample analysis</span>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "ATS Score", value: 89, suffix: "/100", color: "#10b981" },
                { label: "Keyword Match", value: 92, suffix: "%", color: "#10b981" },
                { label: "Recruiter Score", value: 85, suffix: "/100", color: "#2563eb" },
              ].map((s, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.12, duration: 0.5, ease }}
                  className="rounded-xl border border-border bg-white p-3 text-center"
                >
                  <div className="text-[10px] font-medium text-muted-foreground mb-2">{s.label}</div>
                  <div className="flex justify-center">
                    <RingMini value={s.value} color={s.color} suffix={s.suffix} />
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="rounded-xl border border-border bg-white p-4">
              <div className="text-[12px] font-semibold mb-3">Resume Improvement</div>
              <div className="flex items-center gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-muted-foreground">58</div>
                  <div className="text-[10px] text-muted-foreground">Before</div>
                </div>
                <ArrowRight className="h-4 w-4 text-muted-foreground" />
                <div className="text-center rounded-lg bg-emerald-50 px-3 py-1.5">
                  <div className="text-2xl font-bold text-emerald-600"><Counter to={89} /></div>
                  <div className="text-[10px] text-emerald-700">After</div>
                </div>
                <div className="ml-auto flex-1 h-12 relative">
                  <svg viewBox="0 0 200 50" className="w-full h-full">
                    <defs>
                      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#2563eb" stopOpacity="0.3" />
                        <stop offset="100%" stopColor="#2563eb" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <motion.path
                      initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.5, delay: 0.8, ease }}
                      d="M0,40 L30,35 L60,38 L90,28 L120,22 L150,15 L180,10 L200,5"
                      fill="none" stroke="#2563eb" strokeWidth="2" strokeLinecap="round"
                    />
                    <path d="M0,40 L30,35 L60,38 L90,28 L120,22 L150,15 L180,10 L200,5 L200,50 L0,50 Z" fill="url(#g1)" />
                  </svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Floating bottom badge — Missing Keywords */}
      <motion.div
        initial={{ opacity: 0, y: reduce ? 0 : 20 }} animate={{ opacity: 1, y: 0 }}
        transition={t(0.7, 1)}
        className="hidden sm:block absolute -bottom-6 right-4 md:-right-4 z-20 soft-card px-4 py-3"
      >
        <div className="flex items-center gap-2 text-[11px] font-medium text-primary">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse" /> Missing Keywords
        </div>
        <div className="mt-0.5 text-2xl font-bold">12</div>
        <div className="text-[10px] text-muted-foreground">Important keywords</div>
      </motion.div>
    </motion.div>
  );
}

function RingMini({ value, color, suffix }: { value: number; color: string; suffix: string }) {
  const size = 64, stroke = 6;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true });
  return (
    <div ref={ref} className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="#E6EAF2" strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={inView ? { strokeDashoffset: c - (c * value) / 100 } : {}}
          transition={{ duration: 1.4, ease, delay: 0.4 }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-sm font-bold" style={{ color }}>{value}<span className="text-[9px] text-muted-foreground">{suffix}</span></span>
      </div>
    </div>
  );
}

/* ============================================================
   STATS STRIP
============================================================ */
function Stats() {
  const items = [
    { icon: <FileCheck2 className="h-5 w-5" />, label: "Resume analysis", detail: "ATS score and role-specific insights", color: "text-primary", bg: "bg-primary/10" },
    { icon: <FileText className="h-5 w-5" />, label: "Export options", detail: "Download as PDF or DOCX", color: "text-success", bg: "bg-success/10" },
    { icon: <Briefcase className="h-5 w-5" />, label: "Career toolkit", detail: "Resume, cover letter, and interview prep", color: "text-accent-foreground", bg: "bg-accent" },
    { icon: <ShieldCheck className="h-5 w-5" />, label: "Easy to start", detail: "Free to use, with no account needed", color: "text-primary", bg: "bg-secondary" },
  ];
  return (
    <section className="container-page">
      <Reveal className="rounded-xl border border-border bg-card px-6 py-7 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_20px_50px_-30px_rgba(15,23,42,0.18)] md:px-10 md:py-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {items.map((s, i) => (
            <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.45, ease }} className="flex items-center gap-4">
              <div className={`grid h-12 w-12 shrink-0 place-items-center rounded-lg ${s.bg} ${s.color}`}>{s.icon}</div>
              <div>
                <div className="text-sm font-bold">{s.label}</div>
                <div className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{s.detail}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ============================================================
   HOW IT WORKS
============================================================ */
function HowItWorks() {
  const steps = [
    { n: 1, icon: <Upload className="h-6 w-6" />, title: "Upload Resume", desc: "Upload your current resume in PDF or DOCX format.", mock: <UploadMock /> },
    { n: 2, icon: <FileText className="h-6 w-6" />, title: "Paste Job Description", desc: "Paste the job description for the role you're applying to.", mock: <JDMock /> },
    { n: 3, icon: <Sparkles className="h-6 w-6" />, title: "AI Analysis", desc: "Our AI analyzes your resume and job description deeply.", mock: <AnalysisMock /> },
    { n: 4, icon: <Award className="h-6 w-6" />, title: "Get Optimized Resume", desc: "Download your ATS-optimized resume and get shortlisted.", mock: <OptimizedMock /> },
  ];
  return (
    <section id="how" className="container-page py-20 md:py-28">
      <Reveal className="text-center max-w-2xl mx-auto">
        <h2 className="font-display text-3xl md:text-5xl font-extrabold tracking-tight">
          How <span className="text-primary">ShortlistAI</span> Works
        </h2>
        <p className="mt-4 text-muted-foreground">Get your ATS-optimized resume in 4 simple steps</p>
      </Reveal>
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={stagger} className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {steps.map((s) => (
          <motion.div key={s.n} variants={fadeUp} whileHover={{ y: -6 }} className="group relative rounded-2xl border border-border bg-white p-6 shadow-sm hover:shadow-[0_20px_40px_-20px_rgba(37,99,235,0.25)] transition-all">
            <div className="flex items-center gap-3">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-secondary text-xs font-bold text-muted-foreground">{s.n}</span>
            </div>
            <h3 className="mt-4 font-display text-lg font-bold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            <div className="mt-5">{s.mock}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}

function UploadMock() {
  return (
    <div className="rounded-xl border-2 border-dashed border-border bg-secondary/50 py-8 flex flex-col items-center justify-center gap-2">
      <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary">
        <Upload className="h-5 w-5" />
      </div>
      <div className="text-xs font-semibold">Upload your resume</div>
      <div className="text-[10px] text-muted-foreground">PDF, DOCX up to 10MB</div>
    </div>
  );
}
function JDMock() {
  return (
    <div className="rounded-xl border border-border bg-secondary/40 p-3">
      <div className="text-[10px] font-semibold text-muted-foreground mb-2">Job Description</div>
      <div className="space-y-1.5">
        {[90, 75, 85, 60].map((w, i) => <div key={i} className="h-1.5 rounded-full bg-border" style={{ width: `${w}%` }} />)}
      </div>
    </div>
  );
}
function AnalysisMock() {
  return (
    <div className="space-y-2">
      {["ATS Score", "Missing Keywords", "Weak Bullets", "Formatting Issues"].map((t, i) => (
        <motion.div key={t} initial={{ opacity: 0, x: -8 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="flex items-center gap-2 text-xs">
          <CheckCircle2 className="h-4 w-4 text-primary" /> {t}
        </motion.div>
      ))}
    </div>
  );
}
function OptimizedMock() {
  return (
    <div className="relative rounded-xl border border-border bg-secondary/40 p-3 h-[120px] flex items-center justify-center">
      <FileText className="h-12 w-12 text-primary/40" />
      <div className="absolute bottom-2 right-2 grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
        <ArrowRight className="h-4 w-4 rotate-90" />
      </div>
    </div>
  );
}

/* ============================================================
   FEATURES GRID
============================================================ */
function Features() {
  const features = [
    { icon: <Target className="h-6 w-6" />, title: "ATS Score Analysis", desc: "Get detailed ATS score with breakdown and suggestions.", visual: <Ring value={89} color="#10b981" size={72} stroke={6} /> },
    { icon: <Search className="h-6 w-6" />, title: "Keyword Gap Detection", desc: "Find missing keywords and improve your match rate.", visual: <IconCircle><Search className="h-7 w-7 text-primary" /></IconCircle> },
    { icon: <Users className="h-6 w-6" />, title: "Recruiter Simulation", desc: "See your resume through a recruiter's eyes.", visual: <IconCircle><Users className="h-7 w-7 text-primary" /></IconCircle> },
    { icon: <ShieldCheck className="h-6 w-6" />, title: "Resume Vulnerability Report", desc: "Identify weaknesses holding you back.", visual: <IconCircle><ShieldCheck className="h-7 w-7 text-primary" /></IconCircle> },
    { icon: <Wand2 className="h-6 w-6" />, title: "Resume Rewriter", desc: "AI rewrites your content to be clear and impactful.", visual: <IconCircle><Pencil className="h-7 w-7 text-primary" /></IconCircle> },
    { icon: <Target className="h-6 w-6" />, title: "Achievement Bullets", desc: "Convert your tasks into powerful achievement statements.", visual: <IconCircle><Target className="h-7 w-7 text-primary" /></IconCircle> },
    { icon: <FileText className="h-6 w-6" />, title: "Cover Letter Generator", desc: "Generate personalized cover letters in seconds.", visual: <IconCircle><FileText className="h-7 w-7 text-primary" /></IconCircle> },
    { icon: <MessageSquare className="h-6 w-6" />, title: "Interview Questions", desc: "Get role-specific interview questions and answers.", visual: <IconCircle><MessageSquare className="h-7 w-7 text-primary" /></IconCircle> },
  ];
  return (
    <section id="features" className="container-page py-20 md:py-28">
      <Reveal className="text-center max-w-2xl mx-auto">
        <h2 className="font-display text-3xl md:text-5xl font-extrabold tracking-tight">
          Powerful <span className="text-primary">Features</span> to Get You Shortlisted
        </h2>
      </Reveal>
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-80px" }} variants={stagger} className="mt-12 grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {features.map((f, i) => (
          <motion.div key={i} variants={fadeUp} whileHover={{ y: -6 }} className="rounded-2xl border border-border bg-white p-6 text-center shadow-sm hover:shadow-[0_20px_40px_-20px_rgba(37,99,235,0.25)] hover:border-primary/30 transition-all">
            <h3 className="font-display text-base font-bold">{f.title}</h3>
            <p className="mt-2 text-xs text-muted-foreground leading-relaxed min-h-[3rem]">{f.desc}</p>
            <div className="mt-6 flex justify-center">{f.visual}</div>
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
function IconCircle({ children }: { children: React.ReactNode }) {
  return <div className="grid h-16 w-16 place-items-center rounded-full bg-primary/10">{children}</div>;
}

/* ============================================================
   DETAILED ANALYSIS
============================================================ */
function DetailedAnalysis() {
  const [tab, setTab] = useState("Overview");
  const tabs = ["Overview", "Keywords", "Skills", "Recruiter View", "Improvements", "Comparison"];
  return (
    <section className="container-page py-20 md:py-28">
      <div className="grid lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-center">
        <Reveal className="min-w-0">
          <h2 className="font-display text-3xl md:text-5xl font-extrabold tracking-tight leading-[1.1]">
            Detailed Analysis.<br />Actionable Insights.
          </h2>
          <p className="mt-5 text-muted-foreground leading-relaxed">
            Go beyond a single score. Understand how your resume lines up with the role, what a recruiter may notice, and which edits to make first.
          </p>
          <ul className="mt-6 space-y-3">
            {["In-depth ATS and keyword analysis", "Recruiter insights and recommendations", "Before vs After comparison", "Actionable improvement tips"].map(t => (
              <li key={t} className="flex items-center gap-3 text-sm">
                <span className="grid h-5 w-5 place-items-center rounded-full bg-primary/10 text-primary"><Check className="h-3 w-3" strokeWidth={3} /></span>
                {t}
              </li>
            ))}
          </ul>
          <Link to="/analyzer" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_12px_32px_-10px_rgba(37,99,235,0.65)] hover:bg-primary-dark hover:-translate-y-0.5 transition-all">
            Analyze My Resume Free <ArrowRight className="h-4 w-4" />
          </Link>
        </Reveal>

        <Reveal className="min-w-0" delay={0.1}>
          <div className="soft-card overflow-hidden">
            <div role="tablist" aria-label="Analysis examples" className="flex overflow-x-auto border-b border-border bg-secondary/40 px-2">
              {tabs.map(t => (
                <button key={t} type="button" role="tab" aria-selected={tab === t} aria-controls="analysis-tabpanel" onClick={() => setTab(t)} className={`relative whitespace-nowrap px-3 md:px-4 py-3 text-xs font-medium transition-colors ${tab === t ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                  {t}
                  {tab === t && <motion.span layoutId="tab-underline" className="absolute inset-x-2 bottom-0 h-0.5 bg-primary rounded-full" />}
                </button>
              ))}
            </div>
            <div id="analysis-tabpanel" role="tabpanel" aria-label={`${tab} example`} className="p-5 md:p-6">
              {tab === "Overview" && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <ScoreCard label="ATS Score" value="89/100" big color="#10b981" sub="A sample measure of resume structure and role fit." ring={<Ring value={89} size={68} stroke={6} color="#10b981" />} />
                    <ScoreCard label="Keyword Match" value="92%" color="#10b981" sub="Shows how closely resume language matches the job description." accent="Example match" ring={<Ring value={92} size={68} stroke={6} color="#10b981" />} />
                    <ScoreCard label="Recruiter View" value="Review" color="#2563eb" sub="See what may stand out during a quick resume scan." accent="Actionable notes" ring={<IconCircle><Award className="h-7 w-7 text-primary" /></IconCircle>} />
                  </div>
                  <p className="text-xs text-muted-foreground">Illustrative results only. Your analysis depends on the resume and role you provide.</p>
                </div>
              )}
              {tab === "Keywords" && (
                <div className="rounded-lg border border-border bg-card p-4">
                  <div className="mb-3 text-sm font-semibold">Compare the language in your resume with the job description</div>
                  <div className="grid gap-4 text-xs sm:grid-cols-3">
                    <KwCol title="Already included" color="emerald" items={["React.js", "Next.js", "JavaScript", "TypeScript", "HTML", "CSS"]} more="Matched terms are easier to spot." />
                    <KwCol title="Worth adding" color="red" items={["AWS", "Docker", "CI/CD", "Kubernetes", "GraphQL", "Jest"]} more="Add only skills you genuinely have." />
                    <KwCol title="Could be stronger" color="amber" items={["Leadership", "Communication", "Problem Solving", "Agile", "Testing"]} more="Support broad skills with examples." />
                  </div>
                </div>
              )}
              {tab === "Skills" && (
                <div className="rounded-lg border border-border bg-card p-5">
                  <h3 className="text-sm font-semibold">Make relevant skills easy to find</h3>
                  <p className="mt-1 text-xs text-muted-foreground">Group the skills you can demonstrate, then use the same clear wording as the role where it fits.</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {["React.js", "TypeScript", "Accessibility", "Testing", "Collaboration", "Product thinking"].map((skill, index) => (
                      <motion.span key={skill} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: index * 0.05 }} className={`rounded-md px-3 py-1.5 text-xs font-medium ${index < 3 ? "bg-success/10 text-success" : "bg-secondary text-secondary-foreground"}`}>{skill}</motion.span>
                    ))}
                  </div>
                </div>
              )}
              {tab === "Recruiter View" && (
                <div className="rounded-lg border border-border bg-card p-5">
                  <div className="flex items-center gap-3">
                    <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><Users className="h-5 w-5" /></div>
                    <div><h3 className="text-sm font-semibold">A quick first-read checklist</h3><p className="text-xs text-muted-foreground">Examples of the signals worth checking</p></div>
                  </div>
                  <ul className="mt-5 space-y-3 text-sm">
                    {["Is the target role clear in the opening section?", "Do your strongest achievements show measurable impact?", "Can someone scan your skills and recent experience quickly?"].map(item => <li key={item} className="flex gap-2"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-success" />{item}</li>)}
                  </ul>
                </div>
              )}
              {tab === "Improvements" && (
                <div className="rounded-lg border border-border bg-card p-5">
                  <h3 className="text-sm font-semibold">A practical order for your edits</h3>
                  <ol className="mt-4 space-y-3">
                    {["Bring the most relevant experience closer to the top.", "Rewrite broad responsibilities as specific outcomes.", "Add matching skills only where your experience supports them.", "Check that headings and dates are consistent and easy to scan."].map((item, index) => <li key={item} className="flex items-start gap-3 text-sm"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">{index + 1}</span>{item}</li>)}
                  </ol>
                </div>
              )}
              {tab === "Comparison" && (
                <div className="rounded-lg border border-border bg-card p-5">
                  <p className="mb-4 text-xs text-muted-foreground">Illustrative example of how focused, truthful edits can clarify a resume.</p>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="rounded-lg bg-secondary p-4"><div className="text-xs font-semibold text-muted-foreground">Before · general version</div><div className="mt-2 text-3xl font-bold">58<span className="text-sm font-medium text-muted-foreground"> / 100</span></div><p className="mt-2 text-xs text-muted-foreground">Relevant achievements and role keywords are harder to find.</p></div>
                    <div className="rounded-lg bg-success/10 p-4"><div className="text-xs font-semibold text-success">After · tailored version</div><div className="mt-2 text-3xl font-bold text-success">89<span className="text-sm font-medium"> / 100</span></div><p className="mt-2 text-xs text-muted-foreground">The role fit and evidence are clearer at a glance.</p></div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ScoreCard({ label, value, sub, ring, accent }: { label: string; value: string; big?: boolean; color?: string; sub: string; ring: React.ReactNode; accent?: string }) {
  return (
    <div className="rounded-xl border border-border bg-white p-4">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[10px] font-medium text-muted-foreground">{label}</div>
          <div className="mt-1 text-xl font-extrabold text-emerald-600">{value}</div>
          {accent && <div className="text-[10px] font-medium text-emerald-600 mt-0.5">{accent}</div>}
        </div>
        <div>{ring}</div>
      </div>
      <p className="mt-3 text-[10px] text-muted-foreground leading-relaxed">{sub}</p>
    </div>
  );
}
function KwCol({ title, color, items, more }: { title: string; color: "emerald" | "red" | "amber"; items: string[]; more: string }) {
  const dot = color === "emerald" ? "bg-emerald-500" : color === "red" ? "bg-red-500" : "bg-amber-500";
  return (
    <div>
      <div className="font-semibold text-[11px] mb-2">{title}</div>
      <ul className="space-y-1.5">
        {items.map(k => (
          <li key={k} className="flex items-center gap-1.5"><span className={`h-1.5 w-1.5 rounded-full ${dot}`} />{k}</li>
        ))}
      </ul>
      <div className="mt-2 text-[10px] text-muted-foreground">{more}</div>
    </div>
  );
}

/* ============================================================
   BEFORE / AFTER COMPARISON
============================================================ */
function Compare() {
  return (
    <section className="container-page pb-20 md:pb-28">
      <div className="grid lg:grid-cols-[0.6fr_1.4fr] gap-10 lg:gap-12 items-center">
        <Reveal>
          <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">See the Difference</h2>
          <p className="mt-3 text-muted-foreground">An illustrative example of tailoring a resume to one specific role.</p>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="grid md:grid-cols-[1fr_auto_1fr] items-stretch gap-4">
            <CompareCard title="Before Optimization" score="58/100" tone="bad" bullets={[
              "Missing important keywords",
              "Weak and generic content",
              "No achievement metrics",
              "Low match with job description",
            ]} />
            <div className="flex md:flex-col items-center justify-center">
              <div className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground font-bold shadow-[0_10px_24px_-8px_rgba(37,99,235,0.6)]">VS</div>
            </div>
            <CompareCard title="After Optimization" score="89/100" tone="good" bullets={[
              "All important keywords included",
              "Strong and targeted content",
              "Achievement metrics added",
              "High match with job description",
            ]} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
function CompareCard({ title, score, tone, bullets }: { title: string; score: string; tone: "good" | "bad"; bullets: string[] }) {
  const good = tone === "good";
  return (
    <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
      <div className="text-sm font-semibold">{title}</div>
      <div className="mt-2 flex items-baseline gap-2">
        <span className="text-xs text-muted-foreground">ATS Score</span>
        <span className={`text-2xl font-extrabold ${good ? "text-emerald-600" : "text-red-500"}`}>{score}</span>
      </div>
      <div className={`text-[10px] mt-1 ${good ? "text-emerald-600" : "text-red-500"}`}>{good ? "Great Score" : "Poor Score"}</div>
      <ul className="mt-4 space-y-2">
        {bullets.map(b => (
          <li key={b} className="flex items-start gap-2 text-xs">
            {good ? <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 mt-0.5" /> : <XCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />}
            <span>{b}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================================================
   TESTIMONIALS
============================================================ */
function CareerToolkit() {
  const tools = [
    { icon: FileCheck2, eyebrow: "01 · RESUME", title: "Make your experience count", desc: "Compare your resume with a job description and see where to focus next.", to: "/analyzer", action: "Analyze a resume" },
    { icon: FileText, eyebrow: "02 · COVER LETTER", title: "Tell a more personal story", desc: "Build a cover letter around the role, your background, and the tone you want.", to: "/cover-letter", action: "Write a cover letter" },
    { icon: MessageSquare, eyebrow: "03 · INTERVIEW", title: "Prepare for the conversation", desc: "Explore role-specific interview questions and practice thoughtful answers.", to: "/interview-prep", action: "Practice interview questions" },
  ];
  return (
    <section className="border-y border-border bg-secondary/40">
      <div className="container-page py-20 md:py-28">
        <Reveal className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-bold uppercase text-primary">A toolkit for the full application</span>
          <h2 className="mt-3 font-display text-3xl font-extrabold md:text-5xl">From first draft to interview day.</h2>
          <p className="mt-4 text-muted-foreground">Take the next useful step, whether you’re refining a resume, writing a cover letter, or getting ready to talk about your experience.</p>
        </Reveal>
        <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-60px" }} variants={stagger} className="mt-12 grid gap-4 md:grid-cols-3">
          {tools.map((tool) => (
            <motion.div key={tool.eyebrow} variants={fadeUp} whileHover={{ y: -5 }} className="group flex min-h-[260px] flex-col rounded-lg border border-border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
              <div className="flex items-center justify-between gap-3">
                <span className="text-[11px] font-bold uppercase text-muted-foreground">{tool.eyebrow}</span>
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary"><tool.icon className="h-5 w-5" /></span>
              </div>
              <h3 className="mt-6 text-xl font-bold">{tool.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{tool.desc}</p>
              <Link to={tool.to} className="mt-auto inline-flex items-center gap-2 pt-6 text-sm font-semibold text-primary">
                {tool.action}<ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ============================================================
   FAQ + CTA
============================================================ */
function FaqAndCta() {
  const faqs = [
    { q: "How accurate is the ATS score?", a: "Our ATS score uses the same parsing techniques as major ATS systems like Greenhouse, Lever, and Workday — giving you a highly accurate match probability." },
    { q: "Do I need to create an account to use ShortlistAI?", a: "No account needed. Upload your resume and get instant results — no email, no signup." },
    { q: "Is my resume stored on your server?", a: "Your resume is processed securely and never stored long-term. Privacy first." },
    { q: "Can I download my resume after optimization?", a: "Yes — export to PDF, DOCX, or copy as plain text instantly." },
    { q: "Is ShortlistAI really free?", a: "100% free, forever. No credit card, no hidden fees, no paywall." },
  ];
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  return (
    <section id="faq" className="container-page py-20 md:py-28">
      <div className="grid lg:grid-cols-[1.2fr_1fr] gap-10 lg:gap-12 items-start">
        <Reveal>
          <h2 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight text-center lg:text-left">Frequently Asked Questions</h2>
          <div className="mt-8 divide-y divide-border rounded-2xl border border-border bg-white shadow-sm">
            {faqs.map((f, i) => (
              <div key={i}>
                <button onClick={() => setOpenIdx(openIdx === i ? null : i)} className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium">
                  {f.q}
                  <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${openIdx === i ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {openIdx === i && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden">
                      <div className="px-5 pb-4 text-sm text-muted-foreground">{f.a}</div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </Reveal>
        <div id="pricing" />
        <Reveal delay={0.1}>
          <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-primary/[0.06] via-white to-white p-8 shadow-sm">
            <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-primary/10 blur-3xl" />
            <h3 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight leading-tight">Stop Sending Resumes<br />Into the Void.</h3>
            <p className="mt-3 text-sm text-muted-foreground">Optimize every application and increase your chances of getting shortlisted.</p>
            <Link to="/analyzer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-[0_12px_32px_-10px_rgba(37,99,235,0.65)] hover:bg-primary-dark hover:-translate-y-0.5 transition-all">
              Analyze Resume Free <ArrowRight className="h-4 w-4" />
            </Link>
            <div className="absolute bottom-4 right-4 opacity-70">
              <motion.div animate={{ y: [0, -6, 0] }} transition={{ repeat: Infinity, duration: 3, ease }}>
                <FileText className="h-20 w-20 text-primary/30" />
              </motion.div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ============================================================
   PAGE
============================================================ */
function LandingPage() {
  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-background text-foreground">
        <SiteNavbar />
        <main>
          <Hero />
          <Stats />
          <HowItWorks />
          <Features />
          <DetailedAnalysis />
          <Compare />
          <CareerToolkit />
          <FaqAndCta />
        </main>
        <SiteFooter />
        <EmailCaptureModal />
      </div>
    </MotionConfig>
  );
}

