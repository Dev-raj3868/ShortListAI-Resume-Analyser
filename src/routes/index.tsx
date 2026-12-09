import { createFileRoute, Link } from "@tanstack/react-router";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useInView,
  useReducedMotion,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  BriefcaseBusiness,
  Check,
  CheckCircle2,
  ChevronDown,
  CircleHelp,
  ClipboardCheck,
  FileCheck2,
  FileText,
  Gauge,
  Instagram,
  Linkedin,
  Mail,
  Menu,
  MessageSquareText,
  Pencil,
  Search,
  ShieldAlert,
  Sparkles,
  Star,
  Target,
  Upload,
  WandSparkles,
  X,
} from "lucide-react";
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import logo from "@/assets/logo.png";
import dashboardImage from "@/assets/shortlistai-dashboard-hero.asset.json";
import { sampleResume } from "@/lib/resume-data";
import type { TemplateProps } from "@/components/resume-templates/types";
import ModernProfessional from "@/components/resume-templates/ModernProfessional";
import Executive from "@/components/resume-templates/Executive";
import Tech from "@/components/resume-templates/Tech";
import Harvard from "@/components/resume-templates/Harvard";
import Minimal from "@/components/resume-templates/Minimal";
import Creative from "@/components/resume-templates/Creative";
import { EmailCaptureModal } from "@/components/EmailCaptureModal";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ShortlistAI — Don't Just Apply. Get Shortlisted." },
      {
        name: "description",
        content:
          "Make every application more intentional with resume analysis, role-specific improvements, and tools for your next career move.",
      },
      { property: "og:title", content: "ShortlistAI — Don't Just Apply. Get Shortlisted." },
      {
        property: "og:description",
        content:
          "Make every application more intentional with resume analysis, role-specific improvements, and tools for your next career move.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LandingPage,
});

const ease = [0.22, 1, 0.36, 1] as const;
const heroStagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.08 } },
};
const rise = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.55, ease } },
};

function Reveal({
  children,
  className,
  delay = 0,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, margin: "-48px" });
  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={visible ? "show" : "hidden"}
      variants={{
        hidden: { opacity: 0, y: 22 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, delay, ease } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

function HomeNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const links = [
    { label: "Features", to: "/features" },
    { label: "Resume Analyzer", to: "/analyzer" },
    { label: "Resume Builder", to: "/resume-builder" },
    { label: "Cover Letter", to: "/cover-letter" },
    { label: "Interview Prep", to: "/interview-prep" },
    { label: "Pricing", to: "/pricing" },
    { label: "About", to: "/about" },
  ] as const;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-all ${
        scrolled ? "border-border bg-background/95 shadow-sm backdrop-blur-xl" : "border-transparent bg-background/80 backdrop-blur-lg"
      }`}
    >
      <div className="container-page mx-auto flex h-[68px] max-w-[1440px] items-center justify-between gap-5 lg:h-[76px]">
        <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label="ShortlistAI home">
          <img src={logo} alt="" width={34} height={34} className="h-[34px] w-[34px]" />
          <span className="font-display text-[19px] font-extrabold tracking-tight text-foreground">
            Shortlist<span className="text-home-primary">AI</span>
          </span>
        </Link>
        <nav className="hidden items-center gap-4 xl:flex 2xl:gap-6" aria-label="Main navigation">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className="whitespace-nowrap text-[12px] font-semibold text-foreground/75 transition-colors hover:text-home-primary 2xl:text-[13px]"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <Link
          to="/analyzer"
          className="group hidden shrink-0 items-center gap-2 rounded-lg bg-home-primary px-4 py-3 text-xs font-bold text-home-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:shadow-md xl:inline-flex"
        >
          Analyze Resume Free <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </Link>
        <button
          type="button"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-border text-foreground xl:hidden"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden border-t border-border bg-background xl:hidden"
            aria-label="Mobile navigation"
          >
            <div className="container-page mx-auto flex max-w-[1440px] flex-col gap-1 py-3">
              {links.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground/80 hover:bg-secondary"
                >
                  {link.label}
                </Link>
              ))}
              <Link
                to="/analyzer"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-home-primary px-4 py-3 text-sm font-semibold text-home-primary-foreground"
              >
                Analyze Resume Free <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}

function Hero() {
  const reduce = useReducedMotion();
  return (
    <section className="relative isolate overflow-hidden border-b border-border bg-background">
      <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_76%_34%,var(--home-glow),transparent_44%)]" />
      <div className="container-page mx-auto grid max-w-[1440px] items-center gap-10 py-10 sm:py-14 lg:grid-cols-[0.86fr_1.14fr] lg:gap-9 lg:py-[68px] xl:gap-14">
        <motion.div initial="hidden" animate="show" variants={heroStagger} className="relative z-10">
          <motion.div variants={rise} className="inline-flex items-center gap-2 rounded-full border border-home-primary/20 bg-home-tint px-3.5 py-2 text-[11px] font-bold text-home-primary sm:text-xs">
            <Sparkles className="h-3.5 w-3.5" />
            A clearer path from application to interview
          </motion.div>
          <motion.h1 variants={rise} className="mt-5 max-w-[650px] font-display text-[2.7rem] font-extrabold leading-[1.03] tracking-[-0.045em] text-foreground sm:text-5xl lg:text-[3.55rem] xl:text-[4.1rem]">
            Don’t Just Apply.
            <br />
            <span className="text-home-primary">Get Shortlisted.</span>
          </motion.h1>
          <motion.p variants={rise} className="mt-5 max-w-[570px] text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
            Upload your resume and a job description to see your fit, find missing keywords, and focus your next edits before you apply.
          </motion.p>
          <motion.div variants={rise} className="mt-7 flex flex-wrap items-center gap-3">
            <Link to="/analyzer" className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-home-primary px-5 py-3 text-sm font-bold text-home-primary-foreground shadow-md transition hover:-translate-y-0.5 hover:shadow-lg">
              Analyze Resume Free <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <a href="#how" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-home-primary/30 bg-card px-5 py-3 text-sm font-bold text-home-primary transition hover:bg-home-tint">
              <span className="grid h-5 w-5 place-items-center rounded-full border border-current"><ArrowRight className="h-3 w-3" /></span>
              See How It Works
            </a>
          </motion.div>
          <motion.div variants={rise} className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-3">
            <div className="flex items-center gap-2" aria-label="Illustrative sample rating of 4.9 out of 5">
              <span className="flex items-center gap-0.5 text-home-primary" aria-hidden="true">
                {Array.from({ length: 5 }, (_, index) => <Star key={index} className="h-4 w-4 fill-current" />)}
              </span>
              <span className="text-sm font-extrabold text-foreground">4.9/5</span>
              <span className="rounded-full bg-secondary px-2 py-1 text-[9px] font-semibold text-muted-foreground">Sample rating</span>
            </div>
            <span className="hidden h-8 w-px bg-border sm:block" />
            <div className="flex max-w-[240px] items-start gap-2 text-xs leading-5 text-muted-foreground">
              <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" />
              Resume analysis, builder, cover letters, and interview prep in one place.
            </div>
          </motion.div>
          <motion.div variants={rise} className="mt-5 flex flex-wrap gap-x-4 gap-y-2 text-[11px] font-medium text-muted-foreground">
            {["PDF & DOCX support", "Role-specific insights", "Practical next steps"].map((item) => (
              <span key={item} className="inline-flex items-center gap-1.5"><CheckCircle2 className="h-3.5 w-3.5 text-success" />{item}</span>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduce ? 0 : 20, scale: reduce ? 1 : 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: reduce ? 0 : 0.75, delay: reduce ? 0 : 0.18, ease }}
          className="relative min-w-0"
        >
          <div className="absolute -inset-2 -z-10 rounded-[28px] bg-home-panel blur-xl sm:-inset-3" />
          <div className="overflow-hidden rounded-[20px] border border-home-primary/15 bg-card p-1.5 shadow-[0_24px_70px_-30px_var(--home-shadow)] sm:rounded-[24px] sm:p-2">
            <img
              src={dashboardImage.url}
              alt="ShortlistAI sample dashboard with ATS score, keyword match, recruiter score, resume improvement, and missing keyword panels"
              width={1755}
              height={896}
              fetchPriority="high"
              className="block h-auto w-full rounded-[15px] object-contain sm:rounded-[18px]"
            />
          </div>
          <div className="pointer-events-none absolute -bottom-4 left-4 hidden items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 shadow-lg sm:flex lg:left-0 xl:left-5">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-success/10 text-success"><CheckCircle2 className="h-4 w-4" /></span>
            <span><span className="block text-[11px] font-bold text-foreground">A clearer application</span><span className="block text-[10px] text-muted-foreground">Sample dashboard preview</span></span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

function CompanyStrip() {
  const companies = ["Google", "Microsoft", "amazon", "Adobe", "Infosys", "TCS", "accenture", "IBM", "Meta", "NETFLIX"];
  return (
    <section className="container-page mx-auto max-w-[1440px] py-5 sm:py-7" aria-label="Example employers">
      <div className="grid items-center gap-4 rounded-2xl border border-border bg-card px-5 py-4 sm:px-7 lg:grid-cols-[1.05fr_3fr]">
        <p className="max-w-[260px] text-xs font-semibold leading-5 text-muted-foreground">Build a more focused application for the teams you want to join.</p>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 text-base font-extrabold tracking-tight text-foreground/65 sm:text-lg">
          {companies.map((company, index) => <span key={company} className={index === 2 || index === 6 || index === 9 ? "font-black tracking-[-0.05em]" : ""}>{company}</span>)}
        </div>
        <p className="text-[10px] text-muted-foreground lg:col-start-2">Examples of employers candidates may explore; no company affiliation is implied.</p>
      </div>
    </section>
  );
}

const problemCards = [
  { icon: LayersIcon, title: "Rejected by ATS", desc: "A resume can be overlooked when its structure is difficult for screening systems to read.", tag: "Screening fit" },
  { icon: Search, title: "Missing Keywords", desc: "Important role language may be absent or hard to find in your experience.", tag: "Role alignment" },
  { icon: FileText, title: "Generic Resume", desc: "A one-size-fits-all story may not make your most relevant work stand out.", tag: "Tailoring" },
  { icon: ClipboardCheck, title: "Wrong Formatting", desc: "Inconsistent headings and crowded layouts can make details harder to scan.", tag: "Readability" },
];

function LayersIcon({ className }: { className?: string }) {
  return <BarChart3 className={className} />;
}

function Problems() {
  return (
    <section className="container-page mx-auto max-w-[1440px] py-8 sm:py-11">
      <Reveal className="mx-auto max-w-2xl text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-home-primary">A better first impression starts here</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Why Good Resumes Get Missed</h2>
        <p className="mt-2 text-sm text-muted-foreground">Small gaps can make the right experience harder to notice.</p>
      </Reveal>
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={heroStagger} className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {problemCards.map((item) => (
          <motion.article key={item.title} variants={rise} whileHover={{ y: -3 }} className="rounded-xl border border-border bg-card p-4 shadow-sm transition-shadow hover:shadow-md sm:p-5">
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-home-tint text-home-primary"><item.icon className="h-5 w-5" /></span>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-[9px] font-bold text-muted-foreground">{item.tag}</span>
            </div>
            <h3 className="mt-3 text-sm font-extrabold text-foreground">{item.title}</h3>
            <p className="mt-1.5 text-xs leading-5 text-muted-foreground">{item.desc}</p>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}

const features = [
  { icon: FileCheck2, title: "Resume Analyzer", desc: "Compare your resume with a role and find focused improvements.", to: "/analyzer" },
  { icon: FileText, title: "Resume Builder", desc: "Create a professional resume with flexible, ATS-aware templates.", to: "/resume-builder" },
  { icon: Mail, title: "Cover Letter Generator", desc: "Draft a role-specific letter that connects your experience to the job.", to: "/cover-letter" },
  { icon: MessageSquareText, title: "Interview Prep", desc: "Explore role-related prompts and prepare thoughtful responses.", to: "/interview-prep" },
  { icon: Gauge, title: "ATS Score", desc: "See a structured score and the areas that influence it.", to: "/analyzer" },
  { icon: Target, title: "Keyword Gap Analysis", desc: "Spot relevant terms to consider where they match your real skills.", to: "/analyzer" },
];

function Features() {
  return (
    <section id="features" className="container-page mx-auto max-w-[1440px] py-9 sm:py-12">
      <Reveal className="text-center">
        <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-home-primary">One practical career toolkit</p>
        <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Everything You Need to Get <span className="text-home-primary">Shortlisted</span></h2>
      </Reveal>
      <motion.div initial="hidden" whileInView="show" viewport={{ once: true, margin: "-40px" }} variants={heroStagger} className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {features.map((feature) => (
          <motion.article key={feature.title} variants={rise} whileHover={{ y: -4 }} className="flex min-h-[205px] flex-col items-center rounded-xl border border-border bg-card p-4 text-center shadow-sm transition hover:border-home-primary/30 hover:shadow-md">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-home-tint text-home-primary"><feature.icon className="h-5 w-5" /></span>
            <h3 className="mt-3 text-sm font-extrabold text-foreground">{feature.title}</h3>
            <p className="mt-1.5 flex-1 text-[11px] leading-[1.55] text-muted-foreground">{feature.desc}</p>
            <Link to={feature.to} className="mt-3 inline-flex items-center gap-1 rounded-lg border border-home-primary/25 px-3 py-2 text-[10px] font-bold text-home-primary transition hover:bg-home-tint">
              Learn More <ArrowRight className="h-3 w-3" />
            </Link>
          </motion.article>
        ))}
      </motion.div>
    </section>
  );
}

const workflow = [
  { icon: Upload, title: "Upload Resume", desc: "Start with a PDF or DOCX." },
  { icon: FileText, title: "Add the Job", desc: "Paste a role description." },
  { icon: Sparkles, title: "Review Analysis", desc: "See fit and keyword gaps." },
  { icon: Pencil, title: "Improve Your Story", desc: "Focus on useful edits." },
  { icon: Mail, title: "Create a Cover Letter", desc: "Connect your experience." },
  { icon: ArrowDown, title: "Download & Apply", desc: "Export and take the next step." },
];

function HowItWorks() {
  return (
    <section id="how" className="border-y border-border bg-home-tint/55">
      <div className="container-page mx-auto max-w-[1440px] py-9 sm:py-12">
        <Reveal className="text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-home-primary">Simple steps, useful direction</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">How It Works</h2>
          <p className="mt-2 text-sm text-muted-foreground">Move from a first draft to a more intentional application.</p>
        </Reveal>
        <div className="mt-7 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
          {workflow.map((step, index) => (
            <Reveal key={step.title} delay={index * 0.04}>
              <article className="relative flex h-full min-h-[155px] flex-col items-center rounded-xl border border-border bg-card p-4 text-center shadow-sm">
                <span className="absolute -top-3 left-1/2 grid h-7 w-7 -translate-x-1/2 place-items-center rounded-full border border-home-primary/20 bg-card text-xs font-extrabold text-home-primary">{index + 1}</span>
                <span className="mt-2 grid h-10 w-10 place-items-center rounded-xl bg-home-tint text-home-primary"><step.icon className="h-5 w-5" /></span>
                <h3 className="mt-3 text-xs font-extrabold text-foreground">{step.title}</h3>
                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{step.desc}</p>
                {index < workflow.length - 1 && <ArrowRight className="absolute -right-[13px] top-1/2 z-10 hidden h-5 w-5 -translate-y-1/2 text-home-primary xl:block" />}
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const sampleScores = [
  { label: "Recruiter Score", value: 94 },
  { label: "Keyword Match", value: 91 },
  { label: "Formatting", value: 88 },
  { label: "Readability", value: 90 },
];

function AtsShowcase() {
  return (
    <section className="container-page mx-auto max-w-[1440px] py-10 sm:py-14">
      <div className="grid items-center gap-7 lg:grid-cols-[0.72fr_1.28fr] lg:gap-10">
        <Reveal>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-home-primary">See your ATS analysis in action</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Know What to Work on Next</h2>
          <p className="mt-3 max-w-lg text-sm leading-6 text-muted-foreground">Get a clearer view of structure, role fit, and potential improvements—then decide which edits make sense for your experience.</p>
          <Link to="/analyzer" className="mt-5 inline-flex items-center gap-2 rounded-lg bg-home-primary px-4 py-3 text-sm font-bold text-home-primary-foreground shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            Try Resume Analyzer <ArrowRight className="h-4 w-4" />
          </Link>
          <p className="mt-3 text-[10px] text-muted-foreground">Illustrative analysis snapshot. Actual results vary with the resume and job description.</p>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="grid gap-3 rounded-2xl border border-border bg-card p-3 shadow-[0_18px_50px_-32px_var(--home-shadow)] sm:grid-cols-[1.1fr_0.9fr] sm:p-4">
            <div className="rounded-xl border border-border bg-background p-4">
              <div className="flex items-center justify-between gap-2">
                <div><p className="text-[10px] font-bold uppercase tracking-wide text-muted-foreground">Example results</p><h3 className="mt-1 text-sm font-extrabold text-foreground">Overall ATS Score</h3></div>
                <span className="rounded-full bg-secondary px-2 py-1 text-[9px] font-bold text-muted-foreground">Sample</span>
              </div>
              <div className="mt-5 grid items-center gap-4 sm:grid-cols-[132px_1fr]">
                <ScoreRing value={89} />
                <div className="space-y-3">
                  {sampleScores.map((item) => <ScoreBar key={item.label} label={item.label} value={item.value} />)}
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <div className="rounded-xl border border-destructive/15 bg-destructive/5 p-3.5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-destructive"><ShieldAlert className="h-4 w-4" /> Potential gaps (example)</div>
                <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">Some role terms may be missing. Add only skills and tools you can genuinely support.</p>
                <div className="mt-2 flex flex-wrap gap-1.5">{["Docker", "AWS", "CI/CD"].map((term) => <span key={term} className="rounded-full bg-card px-2.5 py-1 text-[10px] font-bold text-foreground">{term}</span>)}</div>
              </div>
              <div className="rounded-xl border border-success/15 bg-success/5 p-3.5">
                <div className="flex items-center gap-2 text-xs font-extrabold text-success"><CheckCircle2 className="h-4 w-4" /> Checks to keep</div>
                <p className="mt-1.5 text-[11px] leading-5 text-muted-foreground">Clear sections, consistent dates, and readable experience examples.</p>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

function ScoreRing({ value }: { value: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true });
  return (
    <div ref={ref} className="relative mx-auto grid h-32 w-32 place-items-center">
      <svg viewBox="0 0 120 120" className="absolute inset-0 -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r="50" fill="none" stroke="var(--border)" strokeWidth="9" />
        <motion.circle cx="60" cy="60" r="50" fill="none" stroke="var(--success)" strokeWidth="9" strokeLinecap="round" strokeDasharray={314} initial={{ strokeDashoffset: 314 }} animate={visible ? { strokeDashoffset: 314 - 314 * (value / 100) } : {}} transition={{ duration: 1.15, ease }} />
      </svg>
      <span className="text-center"><strong className="block font-display text-3xl font-extrabold tracking-tight text-foreground">{value}</strong><span className="text-[10px] font-semibold text-muted-foreground">/100 · sample</span></span>
    </div>
  );
}

function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-[10px]"><span className="font-semibold text-foreground">{label}</span><span className="font-bold text-muted-foreground">{value}%</span></div>
      <div className="h-1.5 overflow-hidden rounded-full bg-secondary"><motion.div initial={{ width: 0 }} whileInView={{ width: `${value}%` }} viewport={{ once: true }} transition={{ duration: 0.8, ease }} className="h-full rounded-full bg-success" /></div>
    </div>
  );
}

const featuredTemplates: Array<{
  name: string;
  category: string;
  ats: number;
  accent: string;
  component: ComponentType<TemplateProps>;
}> = [
  { name: "Modern", category: "Professional", ats: 99, accent: "#2563EB", component: ModernProfessional },
  { name: "Classic", category: "Professional", ats: 96, accent: "#1F2937", component: Executive },
  { name: "Developer", category: "Developer", ats: 93, accent: "#10B981", component: Tech },
  { name: "Harvard", category: "Student", ats: 99, accent: "#111827", component: Harvard },
  { name: "Minimal", category: "Professional", ats: 97, accent: "#111827", component: Minimal },
  { name: "Creative", category: "Creative", ats: 88, accent: "#DB2777", component: Creative },
];

function ResumeThumbnail({ template, scale = 0.2 }: { template: (typeof featuredTemplates)[number]; scale?: number }) {
  const Preview = template.component;
  return (
    <div className="relative h-[225px] overflow-hidden rounded-t-xl border-b border-border bg-secondary/60">
      <div className="absolute left-1/2 top-2 origin-top" style={{ transform: `translateX(-50%) scale(${scale})` }}>
        <Preview resume={sampleResume} accent={template.accent} />
      </div>
      <span className="absolute bottom-2 right-2 rounded-full border border-border bg-card px-2 py-1 text-[9px] font-bold text-muted-foreground">Sample resume</span>
    </div>
  );
}

function ResumeTemplates() {
  const [selected, setSelected] = useState<(typeof featuredTemplates)[number] | null>(null);
  useEffect(() => {
    if (!selected) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [selected]);

  return (
    <section className="border-y border-border bg-home-tint/45">
      <div className="container-page mx-auto max-w-[1440px] py-9 sm:py-12">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <Reveal>
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-home-primary">Built to be easy to scan</p>
            <h2 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Professional Resume Templates</h2>
            <p className="mt-2 text-sm text-muted-foreground">Explore real layouts from the ShortlistAI resume builder.</p>
          </Reveal>
          <Link to="/resume-builder" className="inline-flex items-center gap-2 self-start rounded-lg border border-home-primary/25 bg-card px-4 py-2.5 text-xs font-bold text-home-primary transition hover:bg-home-tint sm:self-auto">
            View All Templates <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="mt-6 flex flex-wrap gap-2" aria-label="Template categories">
          {["All Templates", "Developer", "Student", "Executive", "Professional", "Creative"].map((category, index) => (
            <span key={category} className={`rounded-full border px-3 py-1.5 text-[10px] font-bold ${index === 0 ? "border-home-primary bg-home-primary text-home-primary-foreground" : "border-border bg-card text-muted-foreground"}`}>{category}</span>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {featuredTemplates.map((template, index) => (
            <Reveal key={template.name} delay={index * 0.03}>
              <article className="overflow-hidden rounded-xl border border-border bg-card shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                <ResumeThumbnail template={template} />
                <div className="p-3">
                  <div className="flex items-start justify-between gap-2"><div><h3 className="text-xs font-extrabold text-foreground">{template.name}</h3><p className="mt-0.5 text-[9px] text-muted-foreground">{template.category}</p></div><span className="rounded-full bg-success/10 px-2 py-1 text-[9px] font-bold text-success">ATS {template.ats}</span></div>
                  <p className="mt-2 text-[9px] leading-4 text-muted-foreground">Template compatibility estimate, not a hiring guarantee.</p>
                  <button type="button" onClick={() => setSelected(template)} className="mt-2 inline-flex w-full items-center justify-center gap-1 rounded-md border border-home-primary/25 py-2 text-[10px] font-bold text-home-primary transition hover:bg-home-tint">
                    Preview <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {selected && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[80] flex items-center justify-center bg-foreground/45 p-3 backdrop-blur-sm sm:p-6" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}>
            <motion.div initial={{ opacity: 0, y: 16, scale: 0.985 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 12 }} role="dialog" aria-modal="true" aria-label={`${selected.name} sample resume preview`} className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-2xl">
              <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-3 sm:px-6">
                <div><h3 className="text-sm font-extrabold text-foreground">{selected.name} template</h3><p className="text-[10px] text-muted-foreground">Sample resume content shown for layout preview.</p></div>
                <button type="button" onClick={() => setSelected(null)} aria-label="Close template preview" className="grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground hover:bg-secondary"><X className="h-4 w-4" /></button>
              </div>
              <div className="overflow-auto bg-secondary/50 p-3 sm:p-6"><div className="mx-auto w-fit rounded-sm shadow-lg"><selected.component resume={sampleResume} accent={selected.accent} /></div></div>
              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-3 sm:px-6">
                <span className="text-[10px] text-muted-foreground">Example name and experience are demo content.</span>
                <Link to="/resume-builder" onClick={() => setSelected(null)} className="inline-flex items-center gap-2 rounded-lg bg-home-primary px-4 py-2.5 text-xs font-bold text-home-primary-foreground">Open Resume Builder <ArrowRight className="h-4 w-4" /></Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

const demoStats = [
  { icon: BriefcaseBusiness, value: 10000, suffix: "+", label: "Resumes Optimized" },
  { icon: FileCheck2, value: 250000, suffix: "+", label: "Applications Improved" },
  { icon: Award, value: 92, suffix: "%", label: "Average ATS Score" },
  { icon: Star, value: 49, suffix: "/5", label: "Sample Rating", decimal: true },
];

function DemoCounter({ value, suffix, decimal = false }: { value: number; suffix: string; decimal?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const started = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / 1100);
      setCurrent(Math.round(value * (1 - Math.pow(1 - progress, 3))));
      if (progress < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);
  return <span ref={ref}>{decimal ? (current / 10).toFixed(1) : current.toLocaleString()}{suffix}</span>;
}

function DemoStats() {
  return (
    <section className="container-page mx-auto max-w-[1440px] py-7 sm:py-9">
      <div className="overflow-hidden rounded-2xl border border-home-primary/10 bg-home-tint px-4 py-4 sm:px-7 sm:py-5">
        <p className="mb-4 text-center text-[10px] font-bold uppercase tracking-[0.12em] text-muted-foreground">Illustrative demo metrics · replace with verified results before publishing claims</p>
        <div className="grid grid-cols-2 gap-y-5 md:grid-cols-4 md:gap-y-0">
          {demoStats.map((item, index) => (
            <div key={item.label} className={`flex items-center justify-center gap-3 ${index > 0 ? "md:border-l md:border-home-primary/15" : ""}`}>
              <item.icon className="h-6 w-6 shrink-0 text-home-primary" />
              <div><div className="font-display text-xl font-extrabold leading-none text-foreground sm:text-2xl"><DemoCounter value={item.value} suffix={item.suffix} decimal={item.decimal} /></div><div className="mt-1 text-[10px] text-muted-foreground">{item.label}</div></div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const demoTestimonials = [
  { name: "Maya R.", role: "Software Engineer", quote: "The role comparison helped me decide which parts of my experience to bring forward.", rating: "Sample testimonial · demo profile" },
  { name: "Jordan P.", role: "Data Analyst", quote: "The keyword suggestions gave me a useful checklist without writing my story for me.", rating: "Sample testimonial · demo profile" },
  { name: "Anika S.", role: "Graduate Student", quote: "I found a clean resume layout and had a much clearer starting point for applications.", rating: "Sample testimonial · demo profile" },
];

function Testimonials() {
  return (
    <section className="container-page mx-auto max-w-[1440px] py-8 sm:py-11">
      <div className="grid gap-5 lg:grid-cols-[0.58fr_1.42fr] lg:items-center">
        <Reveal>
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-home-primary">A more focused job search</p>
          <h2 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">Made for the Next Step</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">These cards are illustrative examples, not verified customer reviews.</p>
        </Reveal>
        <div className="grid gap-3 md:grid-cols-3">
          {demoTestimonials.map((testimonial) => (
            <Reveal key={testimonial.name}>
              <article className="h-full rounded-xl border border-border bg-card p-4 shadow-sm">
                <div className="flex items-center gap-1 text-home-primary" aria-label="Illustrative five-star rating">{Array.from({ length: 5 }, (_, index) => <Star key={index} className="h-3 w-3 fill-current" />)}</div>
                <p className="mt-3 text-xs leading-5 text-foreground/85">“{testimonial.quote}”</p>
                <div className="mt-4 border-t border-border pt-3"><p className="text-xs font-extrabold text-foreground">{testimonial.name} <span className="font-normal text-muted-foreground">· demo</span></p><p className="mt-0.5 text-[10px] text-muted-foreground">{testimonial.role}</p><p className="mt-2 text-[9px] font-semibold text-home-primary">{testimonial.rating}</p></div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const faqs = [
  { question: "How does the ATS analysis work?", answer: "ShortlistAI compares the resume content and structure you provide with the job description, then presents a score and areas to review. It is guidance—not a prediction of an employer's hiring decision." },
  { question: "Which resume file types can I use?", answer: "The analyzer supports PDF and DOCX uploads. You can also paste a job description to compare your resume against a specific role." },
  { question: "Can I edit the generated resume or letter?", answer: "Yes. The resume builder and cover-letter tools let you review and revise generated content before exporting it." },
  { question: "Does a higher score guarantee an interview?", answer: "No. Scores are illustrative guidance and cannot guarantee that an ATS, recruiter, or employer will select an application." },
  { question: "Can I use a different template?", answer: "Yes. Open the resume builder to browse available templates and customize your resume." },
  { question: "What should I do with missing keyword suggestions?", answer: "Only include a suggested skill or term when it accurately reflects your experience. Use examples from your work to support relevant skills." },
];

function FaqSection() {
  const [openItems, setOpenItems] = useState<number[]>([0]);
  const toggle = (index: number) => setOpenItems((items) => items.includes(index) ? items.filter((item) => item !== index) : [...items, index]);
  return (
    <section id="faq" className="border-y border-border bg-home-tint/40">
      <div className="container-page mx-auto grid max-w-[1440px] gap-7 py-9 sm:py-12 lg:grid-cols-[0.7fr_1.3fr]">
        <Reveal>
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-card text-home-primary shadow-sm"><CircleHelp className="h-5 w-5" /></span>
          <h2 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">Frequently Asked Questions</h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">A few details to help you get started with ShortlistAI.</p>
          <Link to="/help" className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-home-primary">Visit the Help Center <ArrowRight className="h-3.5 w-3.5" /></Link>
        </Reveal>
        <div className="grid content-start gap-2 sm:grid-cols-2">
          {faqs.map((item, index) => {
            const isOpen = openItems.includes(index);
            const panelId = `homepage-faq-${index}`;
            return (
              <div key={item.question} className="self-start overflow-hidden rounded-xl border border-border bg-card shadow-sm">
                <button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => toggle(index)} className="flex min-h-[54px] w-full items-center justify-between gap-3 px-4 py-3 text-left text-xs font-bold text-foreground">
                  {item.question}<ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && <motion.div id={panelId} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden"><p className="px-4 pb-4 text-[11px] leading-5 text-muted-foreground">{item.answer}</p></motion.div>}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="container-page mx-auto max-w-[1440px] py-7 sm:py-9">
      <div className="relative overflow-hidden rounded-2xl border border-home-primary/15 bg-home-tint px-5 py-6 sm:px-8 lg:px-10">
        <div className="pointer-events-none absolute -right-10 -top-16 h-48 w-48 rounded-full bg-home-primary/10 blur-3xl" />
        <div className="relative grid items-center gap-5 lg:grid-cols-[1.05fr_1fr_auto]">
          <h2 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-foreground sm:text-3xl">Your Next Interview Starts<br className="hidden sm:block" /> With a <span className="text-home-primary">Better Resume.</span></h2>
          <p className="max-w-md text-sm leading-6 text-muted-foreground">Take a focused next step with a resume analysis or a clean, tailored resume draft.</p>
          <div className="flex flex-wrap gap-2">
            <Link to="/analyzer" className="inline-flex items-center justify-center gap-2 rounded-lg bg-home-primary px-4 py-3 text-xs font-bold text-home-primary-foreground shadow-sm transition hover:-translate-y-0.5">Analyze Resume Free <ArrowRight className="h-4 w-4" /></Link>
            <Link to="/resume-builder" className="inline-flex items-center justify-center gap-2 rounded-lg border border-home-primary/30 bg-card px-4 py-3 text-xs font-bold text-home-primary transition hover:bg-home-tint"><FileText className="h-4 w-4" /> Resume Builder</Link>
          </div>
        </div>
      </div>
    </section>
  );
}

const footerGroups = [
  { title: "Features", links: [{ label: "Resume Analyzer", to: "/analyzer" }, { label: "Resume Builder", to: "/resume-builder" }, { label: "Cover Letter", to: "/cover-letter" }, { label: "Interview Prep", to: "/interview-prep" }, { label: "ATS Score", to: "/analyzer" }] },
  { title: "Resources", links: [{ label: "How It Works", to: "/how-it-works" }, { label: "Resume Examples", to: "/resume-examples" }, { label: "Career Tips", to: "/career-tips" }, { label: "Help Center", to: "/help" }] },
  { title: "Company", links: [{ label: "About Us", to: "/about" }, { label: "Contact Us", to: "/contact" }, { label: "Pricing", to: "/pricing" }] },
  { title: "Legal", links: [{ label: "Privacy Policy", to: "/privacy" }, { label: "Terms & Conditions", to: "/terms" }] },
];

function HomeFooter() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="container-page mx-auto max-w-[1440px] py-8 sm:py-10">
        <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,1fr)]">
          <div>
            <Link to="/" className="inline-flex items-center gap-2"><img src={logo} alt="" width={30} height={30} className="h-[30px] w-[30px]" /><span className="font-display text-base font-extrabold tracking-tight text-foreground">Shortlist<span className="text-home-primary">AI</span></span></Link>
            <p className="mt-3 max-w-[240px] text-xs leading-5 text-muted-foreground">Don't Just Apply. Get Shortlisted. Make your next career move with more clarity.</p>
            <div className="mt-4 flex items-center gap-2" aria-label="Social profile destinations have not been provided">
              <span className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground" title="Social profile link not provided"><Linkedin className="h-3.5 w-3.5" /></span>
              <span className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground" title="Social profile link not provided"><Instagram className="h-3.5 w-3.5" /></span>
              <span className="grid h-8 w-8 place-items-center rounded-full border border-border text-muted-foreground" title="Social profile link not provided"><X className="h-3.5 w-3.5" /></span>
            </div>
          </div>
          {footerGroups.map((group) => (
            <div key={group.title}>
              <h3 className="text-xs font-extrabold text-foreground">{group.title}</h3>
              <ul className="mt-3 space-y-2">
                {group.links.map((link) => <li key={link.label}><Link to={link.to} className="text-[11px] text-muted-foreground transition hover:text-home-primary">{link.label}</Link></li>)}
              </ul>
            </div>
          ))}
          <div>
            <h3 className="text-xs font-extrabold text-foreground">Stay in the Loop</h3>
            <p className="mt-3 text-[11px] leading-5 text-muted-foreground">Career guidance, product updates, and practical job-search ideas.</p>
            <Link to="/career-tips" className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-home-primary/25 px-3 py-2 text-[10px] font-bold text-home-primary transition hover:bg-home-tint">Explore Career Tips <ArrowRight className="h-3 w-3" /></Link>
          </div>
        </div>
        <div className="mt-7 flex flex-col gap-2 border-t border-border pt-4 text-[10px] text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>© 2026 ShortlistAI. All rights reserved.</span>
          <span>Sample metrics and testimonials are illustrative; replace with verified information.</span>
        </div>
      </div>
    </footer>
  );
}

function LandingPage() {
  return (
    <MotionConfig reducedMotion="user" transition={{ duration: 0.35, ease }}>
      <div className="home-page min-h-screen bg-background text-foreground">
        <HomeNavbar />
        <main>
          <Hero />
          <CompanyStrip />
          <Problems />
          <Features />
          <HowItWorks />
          <AtsShowcase />
          <ResumeTemplates />
          <DemoStats />
          <Testimonials />
          <FaqSection />
          <FinalCta />
        </main>
        <HomeFooter />
        <EmailCaptureModal />
      </div>
    </MotionConfig>
  );
}