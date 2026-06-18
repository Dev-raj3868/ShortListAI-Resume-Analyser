import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

const tips = [
  { t: "Tailor every application", d: "A generic resume is a rejected resume. Run each job through the analyzer." },
  { t: "Lead bullets with verbs and numbers", d: "'Increased conversion 34%' beats 'Responsible for marketing'." },
  { t: "Use the exact JD vocabulary", d: "ATS scoring is brutally literal — match the job description's keywords." },
  { t: "One page (mostly)", d: "Under 8 years' experience? One page. Senior? Two max." },
  { t: "Quantify everything", d: "Even support roles: ticket volume, CSAT scores, response times." },
  { t: "Skip the photo & graphics", d: "ATS systems often can't parse them. Save it for LinkedIn." },
];

export const Route = createFileRoute("/career-tips")({
  head: () => ({ meta: [
    { title: "Career Tips — ShortlistAI" },
    { name: "description", content: "Bite-sized, recruiter-backed career and job search tips from the ShortlistAI team." },
    { property: "og:title", content: "Career Tips — ShortlistAI" },
    { property: "og:description", content: "Career tips that actually move the needle." },
  ]}),
  component: () => (
    <PageShell eyebrow="Career Tips" title="Small changes. Big interview gains." intro="Six rules we wish every job seeker followed before clicking submit.">
      <div className="not-prose grid sm:grid-cols-2 gap-4">
        {tips.map((x, i) => (
          <div key={i} className="rounded-2xl border border-border bg-white p-5 shadow-sm">
            <div className="font-display text-base font-bold">{x.t}</div>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{x.d}</p>
          </div>
        ))}
      </div>
    </PageShell>
  ),
});
