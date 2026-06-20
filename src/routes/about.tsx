import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Users, ShieldCheck, Target, UserCheck, TrendingUp, Heart, Lock, Sparkles, Award, Accessibility, Linkedin } from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "About ShortlistAI — Our Mission to Help You Get Shortlisted" },
    { name: "description", content: "We're building the resume doctor every job seeker deserves. Learn the mission, the team, and why ShortlistAI is free forever." },
    { property: "og:title", content: "About ShortlistAI" },
    { property: "og:description", content: "The story behind the resume doctor that helps job seekers get more interviews." },
  ]}),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />

      {/* Hero */}
      <section className="container-page pt-12 pb-16">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">About Us</span>
            <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight">
              We're on a mission to <br /><span className="text-primary">get you shortlisted.</span>
            </h1>
            <p className="mt-4 text-muted-foreground max-w-lg">ShortlistAI was built to eliminate the guesswork from resume writing. We help job seekers create ATS-optimized resumes that pass screening and impress recruiters.</p>
            <div className="mt-6 space-y-4">
              {[
                { icon: Users, title: "Trusted by 10,000+ job seekers", desc: "From freshers to professionals, people trust ShortlistAI to improve their careers." },
                { icon: ShieldCheck, title: "Privacy First & 100% Free", desc: "Your data is secure. We never store or share your personal information." },
              ].map(b => (
                <div key={b.title} className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><b.icon className="size-5" /></div>
                  <div>
                    <div className="text-sm font-bold">{b.title}</div>
                    <div className="text-sm text-muted-foreground">{b.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Dashboard mock */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }} className="relative">
            <div className="rounded-3xl border border-border bg-white p-5 shadow-[0_30px_80px_-30px_rgba(37,99,235,0.35)]">
              <div className="flex gap-1.5">
                <span className="size-2.5 rounded-full bg-rose-300" />
                <span className="size-2.5 rounded-full bg-amber-300" />
                <span className="size-2.5 rounded-full bg-emerald-300" />
              </div>
              <div className="mt-4 grid grid-cols-[40px_1fr] gap-4">
                <div className="flex flex-col gap-3 text-muted-foreground/60">
                  {[0,1,2,3,4].map(i => <div key={i} className="size-7 rounded-md bg-secondary" />)}
                </div>
                <div className="space-y-4">
                  <div className="grid grid-cols-[120px_1fr] items-center gap-4">
                    <CircleScore />
                    <div>
                      <div className="text-xs text-muted-foreground">ATS Score</div>
                      <div className="text-2xl font-bold text-emerald-500">89<span className="text-sm text-muted-foreground"> /100</span></div>
                      <div className="mt-2 h-1.5 w-full rounded-full bg-secondary overflow-hidden"><div className="h-full w-[89%] bg-emerald-500" /></div>
                      <div className="mt-1 text-[11px] text-emerald-600">Great! Your resume is ATS-friendly.</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl border border-border p-3">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Keyword Match</div>
                      <div className="mt-1 text-xl font-bold text-emerald-500">92%</div>
                      <div className="text-[11px] text-emerald-600">Excellent Match</div>
                      <div className="mt-2 h-1.5 rounded-full bg-secondary overflow-hidden"><div className="h-full w-[92%] bg-emerald-500" /></div>
                    </div>
                    <div className="rounded-xl border border-border p-3 relative overflow-hidden">
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">Shortlist Probability</div>
                      <div className="mt-1 text-xl font-bold text-primary">High</div>
                      <div className="text-[11px] text-muted-foreground">Great chance</div>
                      <svg viewBox="0 0 100 30" className="mt-2 w-full h-8"><path d="M0,22 C20,18 35,12 55,14 C75,16 88,5 100,2" fill="none" stroke="#2563EB" strokeWidth="1.5" /></svg>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute -right-6 -bottom-4 text-3xl">✈️</div>
          </motion.div>
        </div>
      </section>

      {/* Mission */}
      <section className="container-page pb-16">
        <div className="grid items-center gap-10 lg:grid-cols-2 rounded-3xl bg-secondary/40 p-6 sm:p-10">
          <div className="rounded-2xl overflow-hidden bg-white shadow-sm aspect-[4/3] grid place-items-center">
            <div className="grid place-items-center w-64 h-44 rounded-xl bg-gradient-to-br from-primary/10 to-secondary border border-border">
              <Sparkles className="size-10 text-primary" />
              <div className="mt-3 font-display font-bold text-lg">Shortlist<span className="text-primary">AI</span></div>
            </div>
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Our Mission</span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight">Helping You Stand Out in a Competitive World</h2>
            <p className="mt-3 text-muted-foreground">Every day, millions of resumes are submitted and most are never seen by a human. Our mission is simple: help you create a resume that gets noticed, gets past ATS, and gets you shortlisted.</p>
            <div className="mt-6 grid sm:grid-cols-3 gap-5">
              {[
                { icon: Target, t: "Beat the ATS", d: "Optimize your resume to pass automated screenings." },
                { icon: UserCheck, t: "Impress Recruiters", d: "Showcase your skills, impact, and achievements." },
                { icon: TrendingUp, t: "Advance Your Career", d: "More interviews, better opportunities, faster." },
              ].map(c => (
                <div key={c.t}>
                  <div className="grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary"><c.icon className="size-5" /></div>
                  <div className="mt-2 text-sm font-bold">{c.t}</div>
                  <div className="text-xs text-muted-foreground">{c.d}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="container-page py-12 text-center">
        <span className="text-[11px] font-bold uppercase tracking-wider text-primary">What We Believe In</span>
        <h2 className="mt-2 text-3xl font-bold tracking-tight">Our Values</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            { icon: Heart, t: "Empathy", d: "We understand the struggles job seekers face." },
            { icon: ShieldCheck, t: "Integrity", d: "We are transparent and prioritize your trust." },
            { icon: Sparkles, t: "Excellence", d: "We are committed to building the best tools possible." },
            { icon: Lock, t: "Privacy", d: "Your data belongs to you. Always." },
            { icon: Accessibility, t: "Accessibility", d: "Powerful career tools, free for everyone." },
          ].map(v => (
            <motion.div key={v.t} whileHover={{ y: -4 }} className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <div className="mx-auto grid h-10 w-10 place-items-center rounded-full bg-primary/10 text-primary"><v.icon className="size-5" /></div>
              <div className="mt-3 text-sm font-bold">{v.t}</div>
              <div className="mt-1 text-xs text-muted-foreground">{v.d}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Stats */}
      <section className="container-page py-6">
        <div className="rounded-3xl bg-secondary/50 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: Users, n: "10,000+", l: "Resumes Analyzed" },
            { icon: ShieldCheck, n: "95%", l: "ATS Compatibility" },
            { icon: Award, n: "500+", l: "Job Roles Supported" },
            { icon: Sparkles, n: "4.9/5", l: "User Rating" },
          ].map(s => (
            <div key={s.l} className="flex items-center gap-3">
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-primary/10 text-primary"><s.icon className="size-6" /></div>
              <div>
                <div className="text-2xl font-bold">{s.n}</div>
                <div className="text-xs text-muted-foreground">{s.l}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Team */}
      <section className="container-page py-16 text-center">
        <span className="text-[11px] font-bold uppercase tracking-wider text-primary">The Team</span>
        <h2 className="mt-2 text-3xl font-bold tracking-tight">Built for Job Seekers, By People Who Care</h2>
        <p className="mt-3 text-muted-foreground max-w-xl mx-auto">We're a small team of builders, designers, and career enthusiasts who believe everyone deserves a fair shot at their dream job.</p>
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { n: "Aman Verma", r: "Founder & CEO", c: "#bfdbfe" },
            { n: "Priya Sharma", r: "Product & Design", c: "#fde68a" },
            { n: "Rohit Singh", r: "Tech Lead", c: "#a7f3d0" },
            { n: "Neha Patel", r: "Content & Strategy", c: "#fbcfe8" },
          ].map(m => (
            <div key={m.n} className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <div className="mx-auto h-24 w-24 rounded-full" style={{ background: `radial-gradient(circle at 30% 30%, ${m.c}, #fff)` }} />
              <div className="mt-3 text-sm font-bold">{m.n}</div>
              <div className="text-xs text-muted-foreground">{m.r}</div>
              <Link to="/contact" className="mt-3 inline-grid h-7 w-7 place-items-center rounded-md bg-primary/10 text-primary mx-auto"><Linkedin className="size-3.5" /></Link>
            </div>
          ))}
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function CircleScore() {
  const c = 2 * Math.PI * 38;
  const offset = c - 0.89 * c;
  return (
    <div className="relative size-24">
      <svg viewBox="0 0 100 100" className="size-full -rotate-90">
        <circle cx="50" cy="50" r="38" stroke="#e2e8f0" strokeWidth="8" fill="none" />
        <circle cx="50" cy="50" r="38" stroke="#10b981" strokeWidth="8" fill="none" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset} />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-lg font-bold">89</div>
    </div>
  );
}
