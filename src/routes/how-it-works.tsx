import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { Upload, FileText, Sparkles, Award, ArrowRight } from "lucide-react";

const steps = [
  { n: 1, i: <Upload className="h-5 w-5" />, t: "Upload your resume", d: "Drop a PDF or DOCX — we parse it in-browser." },
  { n: 2, i: <FileText className="h-5 w-5" />, t: "Paste the job description", d: "Paste the JD you're targeting." },
  { n: 3, i: <Sparkles className="h-5 w-5" />, t: "AI analysis", d: "Get ATS score, gaps, recruiter view, and rewrite suggestions." },
  { n: 4, i: <Award className="h-5 w-5" />, t: "Download optimized resume", d: "Export PDF, DOCX, or copy as text. Apply with confidence." },
];

export const Route = createFileRoute("/how-it-works")({
  head: () => ({ meta: [
    { title: "How It Works — ShortlistAI" },
    { name: "description", content: "Four steps from rejected resume to shortlist-worthy. No signup needed." },
    { property: "og:title", content: "How It Works — ShortlistAI" },
    { property: "og:description", content: "From upload to optimized resume in 2 minutes." },
  ]}),
  component: () => (
    <PageShell eyebrow="How It Works" title="From rejected to shortlisted in 4 steps." intro="No signup. No credit card. Just upload, analyze, and apply with a resume that finally gets through.">
      <div className="not-prose space-y-4">
        {steps.map(s => (
          <div key={s.n} className="flex items-start gap-4 rounded-2xl border border-border bg-white p-5 shadow-sm">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground font-bold">{s.n}</div>
            <div className="min-w-0">
              <div className="flex items-center gap-2 font-semibold">{s.i} {s.t}</div>
              <p className="mt-1 text-sm text-muted-foreground">{s.d}</p>
            </div>
          </div>
        ))}
        <Link to="/analyzer" className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Try it free <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </PageShell>
  ),
});
