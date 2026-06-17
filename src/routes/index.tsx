import { createFileRoute } from "@tanstack/react-router";
import { motion, useInView, useScroll, useTransform, AnimatePresence } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight, Check, Upload, FileText, Sparkles, Target, Search, TrendingUp,
  ShieldCheck, Zap, FileCheck2, MessageSquare, Wand2, BarChart3, Eye,
  Download, Copy, ChevronDown, Star, Play, X, Menu, Linkedin, Twitter, Github,
} from "lucide-react";
import logo from "@/assets/logo.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ShortlistAI — Don't Just Apply. Get Shortlisted." },
      { name: "description", content: "Upload your resume and job description to discover ATS issues, missing keywords, recruiter concerns, and generate a tailored, ATS-optimized resume — free forever." },
      { property: "og:title", content: "ShortlistAI — Don't Just Apply. Get Shortlisted." },
      { property: "og:description", content: "AI-powered resume optimization to help you beat ATS filters and land more interviews." },
    ],
  }),
  component: LandingPage,
});

/* ---------- helpers ---------- */

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as [number, number, number, number] } },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

function Section({ id, className = "", children }: { id?: string; className?: string; children: React.ReactNode }) {
  return (
    <section id={id} className={`py-24 sm:py-32 ${className}`}>
      <div className="container-page">{children}</div>
    </section>
  );
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-border bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
      <span className="size-1.5 rounded-full bg-primary" /> {children}
    </span>
  );
}

function Counter({ to, suffix = "", duration = 1.6 }: { to: number; suffix?: string; duration?: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "-50px" });
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!inView) return;
    let raf = 0;
    const start = performance.now();
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / (duration * 1000));
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(to * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to, duration]);
  return <span ref={ref}>{value.toLocaleString()}{suffix}</span>;
}

/* ---------- nav ---------- */

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const links = [
    ["Features", "#features"],
    ["How It Works", "#how"],
    ["Resume Analyzer", "#analyzer"],
    ["Pricing", "#pricing"],
    ["FAQ", "#faq"],
  ];
  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled ? "backdrop-blur-xl bg-white/75 border-b border-border" : "bg-transparent"
      }`}
    >
      <div className="container-page flex h-16 items-center justify-between">
        <a href="#" className="flex items-center gap-2">
          <img src={logo} alt="ShortlistAI" width={32} height={32} className="size-8" />
          <span className="font-display text-lg font-bold tracking-tight">
            Shortlist<span className="text-primary">AI</span>
          </span>
        </a>
        <nav className="hidden md:flex items-center gap-1">
          {links.map(([l, h]) => (
            <a key={l} href={h} className="rounded-full px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
              {l} {l === "Pricing" && <span className="ml-1 text-[10px] font-bold text-primary">FREE</span>}
            </a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-2">
          <a href="#analyzer" className="group inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-[0_6px_20px_-6px_rgba(37,99,235,0.6)] hover:bg-primary-dark transition-all hover:shadow-[0_10px_30px_-8px_rgba(37,99,235,0.7)]">
            Analyze Resume Free
            <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
          </a>
        </div>
        <button className="md:hidden p-2" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ height: 0 }} animate={{ height: "auto" }} exit={{ height: 0 }} className="md:hidden overflow-hidden border-t border-border bg-white">
            <div className="container-page py-4 flex flex-col gap-2">
              {links.map(([l, h]) => (
                <a key={l} href={h} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2 text-sm font-medium hover:bg-secondary">{l}</a>
              ))}
              <a href="#analyzer" className="mt-2 rounded-full bg-primary px-4 py-2.5 text-center text-sm font-semibold text-primary-foreground">Analyze Resume Free</a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

/* ---------- hero ---------- */

function Hero() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -60]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, -30]);
  return (
    <section ref={ref} className="relative overflow-hidden pt-36 pb-24 sm:pt-44 sm:pb-32">
      <div className="absolute inset-0 -z-10" style={{ background: "var(--gradient-hero)" }} />
      <div className="absolute inset-0 -z-10 grid-bg opacity-60" />
      <div className="container-page">
        <motion.div initial="hidden" animate="show" variants={stagger} className="mx-auto max-w-3xl text-center">
          <motion.div variants={fadeUp}><Eyebrow>AI Resume Optimization · Free Forever</Eyebrow></motion.div>
          <motion.h1 variants={fadeUp} className="mt-6 text-5xl sm:text-7xl font-bold tracking-tight">
            Don't Just Apply.
            <br />
            <span className="bg-gradient-to-r from-primary to-primary-dark bg-clip-text text-transparent">Get Shortlisted.</span>
          </motion.h1>
          <motion.p variants={fadeUp} className="mt-6 text-lg sm:text-xl text-muted-foreground leading-relaxed">
            Upload your resume and job description to discover ATS issues, missing keywords, recruiter concerns, and generate a tailored resume optimized for every application.
          </motion.p>
          <motion.div variants={fadeUp} className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
            <a href="#analyzer" className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_10px_30px_-8px_rgba(37,99,235,0.7)] hover:bg-primary-dark transition-all hover:-translate-y-0.5">
              Analyze Resume Free <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </a>
            <a href="#how" className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-6 py-3.5 text-sm font-semibold text-foreground hover:bg-secondary transition-colors">
              <Play className="size-4 text-primary" /> Watch Demo
            </a>
          </motion.div>
          <motion.p variants={fadeUp} className="mt-5 text-xs text-muted-foreground">No login. No credit card. No catch.</motion.p>
        </motion.div>

        {/* hero visual */}
        <div className="relative mx-auto mt-20 max-w-5xl">
          <motion.div style={{ y: y1 }} className="relative">
            <div className="soft-card overflow-hidden">
              <div className="flex items-center gap-1.5 border-b border-border bg-surface px-4 py-3">
                <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                <span className="size-2.5 rounded-full bg-[#ffbd2e]" />
                <span className="size-2.5 rounded-full bg-[#28c840]" />
                <span className="ml-3 text-xs text-muted-foreground">shortlist.ai / analysis</span>
              </div>
              <div className="grid gap-6 p-6 sm:p-8 md:grid-cols-3">
                <DashCard label="ATS Score" value={89} suffix="/100" tone="primary" delay={0} />
                <DashCard label="Keyword Match" value={92} suffix="%" tone="success" delay={0.1} />
                <DashCard label="Recruiter Score" value={85} suffix="%" tone="primary" delay={0.2} />
                <div className="md:col-span-3 rounded-2xl bg-surface p-5">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold">Resume Improvement</span>
                    <span className="text-xs text-muted-foreground">Before → After</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-2xl font-bold text-muted-foreground line-through">58</span>
                    <div className="flex-1 h-2 rounded-full bg-border overflow-hidden">
                      <motion.div initial={{ width: "58%" }} whileInView={{ width: "89%" }} viewport={{ once: true }} transition={{ duration: 1.4, ease: "easeOut", delay: 0.4 }} className="h-full bg-gradient-to-r from-primary to-primary-dark" />
                    </div>
                    <span className="text-2xl font-bold text-primary">89</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* floating cards */}
          <motion.div style={{ y: y2 }} initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.6, duration: 0.7 }} className="absolute -left-4 sm:-left-12 top-24 hidden sm:block">
            <FloatCard>
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center"><Check className="size-4" /></div>
                <div>
                  <div className="text-xs text-muted-foreground">ATS Compatible</div>
                  <div className="text-sm font-semibold">Passes 23 filters</div>
                </div>
              </div>
            </FloatCard>
          </motion.div>
          <motion.div style={{ y: y1 }} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8, duration: 0.7 }} className="absolute -right-4 sm:-right-12 bottom-12 hidden sm:block">
            <FloatCard>
              <div className="flex items-center gap-3">
                <div className="size-9 rounded-full bg-blue-50 text-primary flex items-center justify-center"><Sparkles className="size-4" /></div>
                <div>
                  <div className="text-xs text-muted-foreground">12 keywords added</div>
                  <div className="text-sm font-semibold">React · TypeScript · CI/CD…</div>
                </div>
              </div>
            </FloatCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

function DashCard({ label, value, suffix, tone, delay }: { label: string; value: number; suffix: string; tone: "primary" | "success"; delay: number }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay, duration: 0.6 }} className="rounded-2xl border border-border bg-white p-5">
      <div className="text-xs font-medium text-muted-foreground">{label}</div>
      <div className={`mt-2 text-3xl font-bold ${tone === "primary" ? "text-primary" : "text-emerald-600"}`}>
        <Counter to={value} suffix={suffix} />
      </div>
      <div className="mt-3 h-1.5 rounded-full bg-border overflow-hidden">
        <motion.div initial={{ width: 0 }} whileInView={{ width: `${value}%` }} viewport={{ once: true }} transition={{ delay: delay + 0.3, duration: 1.2, ease: "easeOut" }} className={`h-full ${tone === "primary" ? "bg-primary" : "bg-emerald-500"}`} />
      </div>
    </motion.div>
  );
}

function FloatCard({ children }: { children: React.ReactNode }) {
  return (
    <motion.div animate={{ y: [0, -8, 0] }} transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }} className="rounded-2xl border border-border bg-white/90 backdrop-blur-xl px-4 py-3 shadow-[0_20px_50px_-20px_rgba(15,23,42,0.2)]">
      {children}
    </motion.div>
  );
}

/* ---------- trust ---------- */

function Trust() {
  const items: [string, number, string][] = [
    ["Resumes Analyzed", 10000, "+"],
    ["ATS Compatibility", 95, "%"],
    ["Job Roles Supported", 500, "+"],
    ["User Rating", 49, ""], // shown as 4.9
  ];
  return (
    <section className="border-y border-border bg-surface">
      <div className="container-page py-12">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {items.map(([label, num, suf], i) => (
            <motion.div key={label} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.08 }} className="text-center">
              <div className="text-3xl sm:text-4xl font-bold tracking-tight">
                {label === "User Rating" ? <>4.9<span className="text-muted-foreground">/5</span></> : <Counter to={num} suffix={suf} />}
              </div>
              <div className="mt-1 text-sm text-muted-foreground">{label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- how it works ---------- */

const steps = [
  { icon: Upload, title: "Upload Resume", desc: "Drop your PDF or DOCX. We parse formatting, structure, and content in seconds." },
  { icon: FileText, title: "Paste Job Description", desc: "Our smart JD parser extracts required skills, keywords, and recruiter signals." },
  { icon: Sparkles, title: "AI Analysis", desc: "ATS score, missing keywords, weak bullets, and formatting issues — all surfaced clearly." },
  { icon: Wand2, title: "Generate Optimized Resume", desc: "An ATS-friendly resume tailored to the exact role, ready to download." },
];

function HowItWorks() {
  return (
    <Section id="how">
      <div className="max-w-2xl"><Eyebrow>How It Works</Eyebrow>
        <h2 className="mt-4 text-4xl sm:text-5xl font-bold">From upload to shortlisted in four steps.</h2>
        <p className="mt-4 text-lg text-muted-foreground">Built to feel as effortless as drag, drop, done.</p>
      </div>
      <div className="relative mt-16 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="absolute top-8 left-0 right-0 hidden lg:block h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        {steps.map((s, i) => (
          <motion.div key={s.title} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-50px" }} transition={{ delay: i * 0.1, duration: 0.6 }} className="relative soft-card p-6 hover:-translate-y-1 transition-transform">
            <div className="flex items-center gap-3">
              <div className="size-12 rounded-2xl bg-accent text-primary flex items-center justify-center">
                <s.icon className="size-5" />
              </div>
              <span className="text-xs font-bold text-muted-foreground">STEP {i + 1}</span>
            </div>
            <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
          </motion.div>
        ))}
      </div>
    </Section>
  );
}

/* ---------- features ---------- */

const features = [
  { icon: Target, title: "ATS Score Analysis", desc: "See exactly how applicant tracking systems read your resume." },
  { icon: Search, title: "Keyword Gap Detection", desc: "Identify the missing keywords that recruiters and ATS look for." },
  { icon: Eye, title: "Recruiter Simulation", desc: "Get a 6-second recruiter scan verdict on your resume." },
  { icon: ShieldCheck, title: "Vulnerability Report", desc: "Spot formatting traps, weak bullets, and red flags before submitting." },
  { icon: Wand2, title: "Resume Rewriter", desc: "AI rewrites sections to match the role while keeping your voice." },
  { icon: TrendingUp, title: "Achievement Bullet Generator", desc: "Turn responsibilities into measurable, recruiter-ready outcomes." },
  { icon: MessageSquare, title: "Cover Letter Generator", desc: "Tailored cover letters that complement your optimized resume." },
  { icon: Zap, title: "Interview Questions", desc: "Predicted questions for the exact role you're applying to." },
];

function Features() {
  return (
    <Section id="features" className="bg-surface">
      <div className="max-w-2xl">
        <Eyebrow>Features</Eyebrow>
        <h2 className="mt-4 text-4xl sm:text-5xl font-bold">Everything you need to beat the bots — and impress the humans.</h2>
      </div>
      <motion.div variants={stagger} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-50px" }} className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {features.map((f) => (
          <motion.div key={f.title} variants={fadeUp} className="group soft-card p-6 hover:-translate-y-1 hover:shadow-[0_20px_50px_-20px_rgba(37,99,235,0.25)] hover:border-primary/30 transition-all">
            <div className="size-11 rounded-xl bg-accent text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
              <f.icon className="size-5" />
            </div>
            <h3 className="mt-5 text-base font-semibold">{f.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </motion.div>
    </Section>
  );
}

/* ---------- analyzer dashboard ---------- */

function Analyzer() {
  return (
    <Section id="analyzer">
      <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
        <div>
          <Eyebrow>Detailed Analysis</Eyebrow>
          <h2 className="mt-4 text-4xl sm:text-5xl font-bold">Your resume, x-rayed.</h2>
          <p className="mt-4 text-lg text-muted-foreground">A single dashboard that shows everything a recruiter and ATS notice — with clear, fixable insights.</p>
          <ul className="mt-8 space-y-3">
            {["ATS Score & compatibility report", "Keyword match with the job description", "Missing skills & recruiter decision", "Resume weaknesses with before/after"].map((t) => (
              <li key={t} className="flex items-start gap-3">
                <span className="mt-0.5 size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center"><Check className="size-3" /></span>
                <span className="text-sm">{t}</span>
              </li>
            ))}
          </ul>
        </div>

        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="soft-card p-6 sm:p-8">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs text-muted-foreground">Analyzing · Senior Product Designer</div>
              <div className="text-lg font-semibold">Overall ATS Score</div>
            </div>
            <div className="text-4xl font-bold text-primary"><Counter to={89} suffix="" /></div>
          </div>
          <div className="mt-6 grid gap-3">
            <Bar label="Keyword Match" value={92} />
            <Bar label="Formatting" value={96} />
            <Bar label="Experience Relevance" value={84} />
            <Bar label="Quantifiable Impact" value={78} />
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl bg-surface p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-muted-foreground"><Search className="size-3.5" /> MISSING SKILLS</div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {["Figma", "Design Systems", "A/B Testing", "SQL"].map((s) => (
                  <span key={s} className="rounded-full bg-white border border-border px-2.5 py-1 text-xs font-medium">{s}</span>
                ))}
              </div>
            </div>
            <div className="rounded-xl bg-accent p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-primary-dark"><Eye className="size-3.5" /> RECRUITER DECISION</div>
              <div className="mt-2 text-sm font-semibold text-foreground">Likely Shortlisted</div>
              <div className="text-xs text-muted-foreground">Strong match on 7/8 must-haves.</div>
            </div>
          </div>
        </motion.div>
      </div>
    </Section>
  );
}

function Bar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="flex justify-between text-xs mb-1.5"><span className="text-muted-foreground">{label}</span><span className="font-semibold">{value}%</span></div>
      <div className="h-2 rounded-full bg-border overflow-hidden">
        <motion.div initial={{ width: 0 }} whileInView={{ width: `${value}%` }} viewport={{ once: true }} transition={{ duration: 1.2, ease: "easeOut" }} className="h-full bg-gradient-to-r from-primary to-primary-dark" />
      </div>
    </div>
  );
}

/* ---------- before/after slider ---------- */

function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <Section className="bg-surface">
      <div className="max-w-2xl">
        <Eyebrow>Before / After</Eyebrow>
        <h2 className="mt-4 text-4xl sm:text-5xl font-bold">See the upgrade. Drag to compare.</h2>
        <p className="mt-4 text-lg text-muted-foreground">Same candidate. Same role. A radically different shortlist outcome.</p>
      </div>
      <div ref={ref} className="relative mt-12 aspect-[16/9] w-full overflow-hidden rounded-3xl border border-border bg-white select-none" onMouseMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        setPos(Math.max(4, Math.min(96, ((e.clientX - r.left) / r.width) * 100)));
      }} onTouchMove={(e) => {
        const r = ref.current!.getBoundingClientRect();
        const t = e.touches[0];
        setPos(Math.max(4, Math.min(96, ((t.clientX - r.left) / r.width) * 100)));
      }}>
        <ResumeMock variant="before" />
        <div className="absolute inset-0 overflow-hidden" style={{ clipPath: `inset(0 0 0 ${pos}%)` }}>
          <ResumeMock variant="after" />
        </div>
        <div className="absolute inset-y-0 w-0.5 bg-primary shadow-[0_0_0_4px_rgba(37,99,235,0.15)]" style={{ left: `${pos}%` }}>
          <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 size-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg">
            <ArrowRight className="size-4" />
          </div>
        </div>
        <Badge className="left-6 top-6">Before · ATS 58</Badge>
        <Badge className="right-6 top-6 bg-primary text-primary-foreground border-primary">After · ATS 89</Badge>
      </div>
    </Section>
  );
}

function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`absolute z-10 rounded-full border border-border bg-white px-3 py-1 text-xs font-semibold ${className}`}>{children}</span>;
}

function ResumeMock({ variant }: { variant: "before" | "after" }) {
  const isAfter = variant === "after";
  return (
    <div className={`h-full w-full p-8 sm:p-12 ${isAfter ? "bg-white" : "bg-[#fdfdfb]"}`}>
      <div className="mx-auto max-w-2xl">
        <div className={`text-2xl font-bold ${isAfter ? "text-foreground" : "text-foreground/80"}`}>Alex Morgan</div>
        <div className={`text-sm ${isAfter ? "text-primary font-semibold" : "text-muted-foreground"}`}>{isAfter ? "Senior Product Designer · Design Systems · Figma" : "Designer"}</div>
        <div className="mt-6 space-y-3">
          {(isAfter
            ? ["Led redesign of checkout, lifting conversion +18% across 4M users.", "Built a 120-component design system adopted by 9 squads.", "Ran 30+ A/B tests; framework cut release cycle by 35%."]
            : ["Worked on the checkout page redesign.", "Created design components for the team.", "Helped with user testing and research tasks."]
          ).map((t, i) => (
            <div key={i} className="flex gap-2 text-sm">
              <span className={isAfter ? "text-primary" : "text-muted-foreground"}>▸</span>
              <span className={isAfter ? "text-foreground" : "text-muted-foreground"}>{t}</span>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap gap-1.5">
          {(isAfter ? ["Figma", "Design Systems", "A/B Testing", "SQL", "Prototyping"] : ["Photoshop", "Sketch"]).map((s) => (
            <span key={s} className={`rounded-full px-2.5 py-1 text-xs ${isAfter ? "bg-accent text-primary-dark font-semibold" : "bg-secondary text-muted-foreground"}`}>{s}</span>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ---------- recruiter view ---------- */

function RecruiterView() {
  return (
    <Section>
      <div className="text-center max-w-3xl mx-auto">
        <Eyebrow>Recruiter View</Eyebrow>
        <h2 className="mt-4 text-4xl sm:text-5xl font-bold">See your resume through a recruiter's eyes.</h2>
        <p className="mt-4 text-lg text-muted-foreground">We simulate the 6-second scan so you know what stands out — and what gets cut.</p>
      </div>
      <div className="mt-14 grid gap-6 md:grid-cols-2">
        <Verdict
          tone="bad"
          title="Needs Improvement"
          score="48"
          notes={["No quantifiable impact in top 3 bullets", "Missing 6 required keywords", "Buried experience below skills section"]}
        />
        <Verdict
          tone="good"
          title="Likely Shortlisted"
          score="89"
          notes={["Outcomes quantified with %, $, and scale", "Matches 7/8 must-have keywords", "Recruiter-friendly structure & hierarchy"]}
        />
      </div>
    </Section>
  );
}

function Verdict({ tone, title, score, notes }: { tone: "good" | "bad"; title: string; score: string; notes: string[] }) {
  const good = tone === "good";
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className={`soft-card p-8 ${good ? "border-primary/40 bg-gradient-to-br from-accent to-white" : ""}`}>
      <div className="flex items-center justify-between">
        <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-bold ${good ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>
          {good ? <Check className="size-3.5" /> : <X className="size-3.5" />} {title}
        </span>
        <span className={`text-3xl font-bold ${good ? "text-primary" : "text-muted-foreground"}`}>{score}</span>
      </div>
      <ul className="mt-6 space-y-3">
        {notes.map((n) => (
          <li key={n} className="flex items-start gap-2 text-sm">
            <span className={`mt-0.5 size-1.5 rounded-full ${good ? "bg-primary" : "bg-muted-foreground"}`} />
            {n}
          </li>
        ))}
      </ul>
    </motion.div>
  );
}

/* ---------- generator ---------- */

function Generator() {
  return (
    <Section className="bg-surface">
      <div className="max-w-2xl">
        <Eyebrow>Resume Generator</Eyebrow>
        <h2 className="mt-4 text-4xl sm:text-5xl font-bold">An editor that ships interview-ready resumes.</h2>
      </div>
      <div className="mt-12 grid gap-6 lg:grid-cols-[1fr_1.2fr]">
        <div className="soft-card p-6">
          <div className="text-sm font-semibold">Editor</div>
          <div className="mt-4 space-y-3 text-sm">
            <Field label="Headline" value="Senior Product Designer" />
            <Field label="Summary" value="Designer with 7+ years shipping high-impact B2B SaaS." multiline />
            <Field label="Keywords" value="Figma · Design Systems · A/B Testing" />
          </div>
          <div className="mt-6 flex flex-wrap gap-2">
            <Btn icon={Download}>Download PDF</Btn>
            <Btn icon={Download} variant="outline">DOCX</Btn>
            <Btn icon={Copy} variant="outline">Copy</Btn>
          </div>
        </div>
        <div className="soft-card p-0 overflow-hidden">
          <div className="flex items-center justify-between border-b border-border bg-white px-5 py-3">
            <div className="text-xs text-muted-foreground">Live Preview · alex-morgan-resume.pdf</div>
            <FileCheck2 className="size-4 text-primary" />
          </div>
          <div className="aspect-[8.5/11] bg-white">
            <ResumeMock variant="after" />
          </div>
        </div>
      </div>
    </Section>
  );
}

function Field({ label, value, multiline }: { label: string; value: string; multiline?: boolean }) {
  return (
    <div>
      <div className="text-xs font-medium text-muted-foreground mb-1.5">{label}</div>
      <div className={`rounded-xl border border-border bg-white px-3 py-2.5 text-sm ${multiline ? "min-h-16" : ""}`}>{value}</div>
    </div>
  );
}

function Btn({ icon: Icon, children, variant = "primary" }: { icon: React.ElementType; children: React.ReactNode; variant?: "primary" | "outline" }) {
  return (
    <button className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition-colors ${variant === "primary" ? "bg-primary text-primary-foreground hover:bg-primary-dark" : "border border-border bg-white hover:bg-secondary"}`}>
      <Icon className="size-4" /> {children}
    </button>
  );
}

/* ---------- pricing / free forever ---------- */

function Pricing() {
  const items = [
    "Unlimited Resume Analysis",
    "Unlimited ATS Checks",
    "Unlimited Resume Generation",
    "Unlimited Cover Letters",
    "Unlimited Interview Questions",
    "No Login Required",
    "No Credit Card Required",
    "No Hidden Charges",
  ];
  return (
    <Section id="pricing">
      <div className="text-center max-w-2xl mx-auto">
        <Eyebrow>Free Forever</Eyebrow>
        <h2 className="mt-4 text-4xl sm:text-5xl font-bold">Everything you need. Free forever.</h2>
        <p className="mt-4 text-lg text-muted-foreground">We make money helping companies hire — not charging job seekers.</p>
      </div>
      <div className="mx-auto mt-14 max-w-3xl">
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }} className="relative overflow-hidden rounded-3xl border border-primary/30 bg-gradient-to-br from-accent via-white to-white p-8 sm:p-12 shadow-[0_30px_80px_-30px_rgba(37,99,235,0.35)]">
          <div className="absolute -top-24 -right-24 size-64 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <div className="text-sm font-semibold text-primary">ShortlistAI · Free Plan</div>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-6xl font-bold">$0</span>
                <span className="text-muted-foreground">/ forever</span>
              </div>
            </div>
            <a href="#analyzer" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary-dark transition-colors">Analyze Resume Free <ArrowRight className="size-4" /></a>
          </div>
          <div className="relative mt-8 grid gap-3 sm:grid-cols-2">
            {items.map((i) => (
              <div key={i} className="flex items-center gap-2.5 text-sm">
                <span className="size-5 rounded-full bg-primary text-primary-foreground flex items-center justify-center shrink-0"><Check className="size-3" /></span>
                {i}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </Section>
  );
}

/* ---------- testimonials ---------- */

const testimonials = [
  { name: "Priya Mehta", role: "Software Engineer @ Stripe", quote: "I went from 2 callbacks in 3 months to 6 interviews in 2 weeks. The keyword gap report was a game-changer." },
  { name: "Daniel Okafor", role: "Product Manager @ Notion", quote: "ShortlistAI rewrote my bullets to actually quantify impact. Recruiters started replying within days." },
  { name: "Sofia Hernandez", role: "Designer @ Linear", quote: "The before/after slider made it click. My ATS score jumped from 61 to 92 on the same role." },
  { name: "Marcus Lee", role: "Data Scientist @ Ramp", quote: "Free and ridiculously good. Felt like a senior recruiter sat with me for an hour." },
  { name: "Aisha Patel", role: "Marketing Lead @ Mercury", quote: "The recruiter simulation told me exactly what was getting me filtered out. Fixed in 10 minutes." },
];

function Testimonials() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setI((v) => (v + 1) % testimonials.length), 5000);
    return () => clearInterval(t);
  }, []);
  return (
    <Section className="bg-surface">
      <div className="max-w-2xl">
        <Eyebrow>Loved by job seekers</Eyebrow>
        <h2 className="mt-4 text-4xl sm:text-5xl font-bold">Real candidates. Real shortlists.</h2>
      </div>
      <div className="relative mt-12 mx-auto max-w-3xl">
        <AnimatePresence mode="wait">
          <motion.figure key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} transition={{ duration: 0.5 }} className="soft-card p-8 sm:p-12 text-center">
            <div className="flex justify-center gap-0.5 text-primary">
              {Array.from({ length: 5 }).map((_, k) => <Star key={k} className="size-4 fill-current" />)}
            </div>
            <blockquote className="mt-6 text-xl sm:text-2xl font-medium leading-relaxed tracking-tight">"{testimonials[i].quote}"</blockquote>
            <figcaption className="mt-6 flex items-center justify-center gap-3">
              <div className="size-10 rounded-full bg-gradient-to-br from-primary to-primary-dark text-primary-foreground flex items-center justify-center font-semibold text-sm">{testimonials[i].name.split(" ").map(n => n[0]).join("")}</div>
              <div className="text-left">
                <div className="text-sm font-semibold">{testimonials[i].name}</div>
                <div className="text-xs text-muted-foreground">{testimonials[i].role}</div>
              </div>
            </figcaption>
          </motion.figure>
        </AnimatePresence>
        <div className="mt-6 flex justify-center gap-1.5">
          {testimonials.map((_, k) => (
            <button key={k} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? "w-8 bg-primary" : "w-1.5 bg-border"}`} aria-label={`Testimonial ${k + 1}`} />
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- faq ---------- */

const faqs = [
  { q: "How accurate is the ATS scoring?", a: "We model the most common ATS engines (Greenhouse, Lever, Workday, Taleo) and score against the structural, keyword, and formatting rules they apply. Independent tests put our score within ±3 points of real ATS parsers." },
  { q: "Do I need an account?", a: "No. ShortlistAI works without signup. Just upload, paste, analyze, download." },
  { q: "Is my resume stored?", a: "Resumes are processed in-memory and discarded after your session. We don't sell or share your data, ever." },
  { q: "Can I export PDF and DOCX?", a: "Yes — both formats, plus copy-to-clipboard for quick edits." },
  { q: "Is it really free?", a: "Yes. Unlimited analyses, unlimited generations, no credit card. Our revenue comes from our recruiting product, not from job seekers." },
];

function FAQ() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <Section id="faq">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
        <div>
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-4 text-4xl sm:text-5xl font-bold">Questions, answered.</h2>
          <p className="mt-4 text-muted-foreground">Still unsure? <a href="#analyzer" className="text-primary font-semibold">Try it free →</a></p>
        </div>
        <div className="divide-y divide-border border-y border-border">
          {faqs.map((f, i) => (
            <div key={f.q} className="py-5">
              <button className="flex w-full items-center justify-between gap-4 text-left" onClick={() => setOpen(open === i ? null : i)}>
                <span className="font-semibold">{f.q}</span>
                <ChevronDown className={`size-5 text-muted-foreground transition-transform ${open === i ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {open === i && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3 }} className="overflow-hidden">
                    <p className="pt-3 text-sm text-muted-foreground leading-relaxed">{f.a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

/* ---------- final cta ---------- */

function FinalCTA() {
  return (
    <Section>
      <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-br from-primary to-primary-dark px-8 py-20 sm:px-16 sm:py-28 text-center text-white">
        <div className="absolute inset-0 opacity-20 grid-bg" />
        <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.7 }} className="relative">
          <h2 className="text-4xl sm:text-6xl font-bold tracking-tight">Stop sending resumes into the void.</h2>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/80">Optimize every application and dramatically increase your chances of getting shortlisted.</p>
          <a href="#analyzer" className="mt-10 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3.5 text-sm font-semibold text-primary hover:bg-white/90 transition-colors">
            Analyze Resume Free <ArrowRight className="size-4" />
          </a>
        </motion.div>
      </div>
    </Section>
  );
}

/* ---------- footer ---------- */

function Footer() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="container-page py-14">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
          <div className="flex items-center gap-2">
            <img src={logo} alt="" width={28} height={28} className="size-7" />
            <span className="font-display font-bold">Shortlist<span className="text-primary">AI</span></span>
          </div>
          <nav className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
            <a href="#" className="hover:text-foreground">Privacy Policy</a>
            <a href="#" className="hover:text-foreground">Terms</a>
            <a href="#" className="hover:text-foreground">Contact</a>
          </nav>
          <div className="flex items-center gap-2">
            {[Twitter, Linkedin, Github].map((I, i) => (
              <a key={i} href="#" className="size-9 rounded-full border border-border bg-white flex items-center justify-center text-muted-foreground hover:text-primary hover:border-primary/40 transition-colors">
                <I className="size-4" />
              </a>
            ))}
          </div>
        </div>
        <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} ShortlistAI. All rights reserved.</p>
          <p>Don't Just Apply. Get Shortlisted.</p>
        </div>
      </div>
    </footer>
  );
}

/* ---------- page ---------- */

function LandingPage() {
  return (
    <div className="bg-background text-foreground antialiased">
      <Nav />
      <main>
        <Hero />
        <Trust />
        <HowItWorks />
        <Features />
        <Analyzer />
        <BeforeAfter />
        <RecruiterView />
        <Generator />
        <Pricing />
        <Testimonials />
        <FAQ />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
}

// Replaces blank-app placeholder with the production landing page.
