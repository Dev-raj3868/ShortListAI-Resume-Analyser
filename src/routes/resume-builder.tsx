import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, Wand2, FileCheck2, Sparkles } from "lucide-react";

export const Route = createFileRoute("/resume-builder")({
  head: () => ({ meta: [
    { title: "AI Resume Builder — ShortlistAI" },
    { name: "description", content: "Build an ATS-optimized resume from scratch with AI. Free, fast, and recruiter-friendly." },
    { property: "og:title", content: "AI Resume Builder — ShortlistAI" },
    { property: "og:description", content: "Build a winning resume in minutes." },
  ]}),
  component: () => (
    <PageShell eyebrow="Resume Builder" title="Build a recruiter-ready resume in minutes." intro="Drop in your experience, pick a layout, and let AI handle the wording — every section is ATS-tested by default.">
      <div className="not-prose grid sm:grid-cols-3 gap-4 mb-10">
        {[{i: <Wand2 className="h-5 w-5"/>, t: "AI rewrites", d: "Achievement-driven bullets generated for you."},
          {i: <FileCheck2 className="h-5 w-5"/>, t: "ATS-safe layouts", d: "Clean, parseable templates only."},
          {i: <Sparkles className="h-5 w-5"/>, t: "JD-aware", d: "Tailor to any job description instantly."}].map((x,i)=>(
          <div key={i} className="rounded-2xl border border-border bg-white p-5 shadow-sm">
            <div className="grid h-10 w-10 place-items-center rounded-lg bg-primary/10 text-primary">{x.i}</div>
            <div className="mt-3 font-semibold">{x.t}</div>
            <p className="text-sm text-muted-foreground mt-1">{x.d}</p>
          </div>
        ))}
      </div>
      <p>The builder uses the same engine as our analyzer. Today the fastest path to a great resume is: upload what you have, fix the gaps, export.</p>
      <p><Link to="/analyzer" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground no-underline">Start with the Analyzer <ArrowRight className="h-4 w-4" /></Link></p>
    </PageShell>
  ),
});
