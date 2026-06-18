import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { FileText } from "lucide-react";

const samples = [
  { role: "Software Engineer", tag: "Tech", score: 92 },
  { role: "Product Manager", tag: "Product", score: 89 },
  { role: "Data Scientist", tag: "Data", score: 91 },
  { role: "UX Designer", tag: "Design", score: 88 },
  { role: "Marketing Manager", tag: "Marketing", score: 87 },
  { role: "Financial Analyst", tag: "Finance", score: 90 },
];

export const Route = createFileRoute("/resume-examples")({
  head: () => ({ meta: [
    { title: "Resume Examples — ShortlistAI" },
    { name: "description", content: "ATS-optimized resume examples across tech, product, design, marketing, finance, and more." },
    { property: "og:title", content: "Resume Examples — ShortlistAI" },
    { property: "og:description", content: "Real-world, ATS-friendly resume samples." },
  ]}),
  component: () => (
    <PageShell eyebrow="Resume Examples" title="Resumes that get shortlisted." intro="Browse role-specific templates we've tested against modern ATS systems. Use them as a baseline, then run yours through the analyzer.">
      <div className="not-prose grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {samples.map(s => (
          <div key={s.role} className="rounded-2xl border border-border bg-white p-5 shadow-sm hover:shadow-lg transition-all">
            <div className="aspect-[3/4] rounded-xl bg-secondary/40 grid place-items-center mb-4">
              <FileText className="h-12 w-12 text-primary/40" />
            </div>
            <div className="flex items-center justify-between">
              <div>
                <div className="font-semibold text-sm">{s.role}</div>
                <div className="text-[11px] text-muted-foreground">{s.tag}</div>
              </div>
              <div className="rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-600">{s.score}/100</div>
            </div>
          </div>
        ))}
      </div>
    </PageShell>
  ),
});
