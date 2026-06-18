import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Target, Search, Users, ShieldCheck, Wand2, FileText, MessageSquare, Award, ArrowRight } from "lucide-react";

const items = [
  { i: <Target className="h-5 w-5" />, t: "ATS Score Analysis", d: "Detailed score with breakdown and fixes." },
  { i: <Search className="h-5 w-5" />, t: "Keyword Gap Detection", d: "Find what's missing — and what's weak." },
  { i: <Users className="h-5 w-5" />, t: "Recruiter Simulation", d: "See your resume through a recruiter's eyes." },
  { i: <ShieldCheck className="h-5 w-5" />, t: "Vulnerability Report", d: "Identify weaknesses holding you back." },
  { i: <Wand2 className="h-5 w-5" />, t: "Resume Rewriter", d: "AI rewrites for clarity and impact." },
  { i: <Award className="h-5 w-5" />, t: "Achievement Bullets", d: "Tasks become measurable wins." },
  { i: <FileText className="h-5 w-5" />, t: "Cover Letter Generator", d: "Personalized letters in seconds." },
  { i: <MessageSquare className="h-5 w-5" />, t: "Interview Questions", d: "Role-specific Q&A practice." },
];

export const Route = createFileRoute("/features")({
  head: () => ({ meta: [
    { title: "Features — ShortlistAI" },
    { name: "description", content: "Every feature in ShortlistAI — ATS analysis, recruiter simulation, AI rewriter, cover letters, interview prep, and more." },
    { property: "og:title", content: "Features — ShortlistAI" },
    { property: "og:description", content: "Every feature, free." },
  ]}),
  component: () => (
    <PageShell eyebrow="Features" title="Everything you need to get shortlisted." intro="One free tool. Every job-hunt feature you've been paying for elsewhere.">
      <div className="not-prose grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {items.map((x, i) => (
          <div key={i} className="rounded-2xl border border-border bg-white p-5 shadow-sm hover:shadow-lg hover:-translate-y-0.5 transition-all">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">{x.i}</div>
            <div className="mt-3 font-semibold">{x.t}</div>
            <p className="text-sm text-muted-foreground mt-1">{x.d}</p>
          </div>
        ))}
      </div>
      <p className="mt-10"><Link to="/analyzer" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground no-underline">Try the Analyzer Free <ArrowRight className="h-4 w-4" /></Link></p>
    </PageShell>
  ),
});
