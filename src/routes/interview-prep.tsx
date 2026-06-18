import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, MessageSquare } from "lucide-react";

const cats = ["Behavioral", "System Design", "Coding", "Product Sense", "Leadership", "Culture Fit"];

export const Route = createFileRoute("/interview-prep")({
  head: () => ({ meta: [
    { title: "Interview Prep — ShortlistAI" },
    { name: "description", content: "Role-specific interview questions, answer frameworks, and AI mock practice — free." },
    { property: "og:title", content: "Interview Prep — ShortlistAI" },
    { property: "og:description", content: "Practice with role-specific questions." },
  ]}),
  component: () => (
    <PageShell eyebrow="Interview Prep" title="Walk in prepared. Walk out hired." intro="Question banks, answer frameworks, and AI-driven mock interviews tailored to the role you're applying for.">
      <div className="not-prose grid sm:grid-cols-3 gap-3 mb-8">
        {cats.map(c => (
          <div key={c} className="rounded-xl border border-border bg-white p-4 shadow-sm flex items-center gap-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-primary/10 text-primary"><MessageSquare className="h-4 w-4" /></div>
            <div className="text-sm font-semibold">{c}</div>
          </div>
        ))}
      </div>
      <p><Link to="/analyzer" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground no-underline">Get role-specific questions <ArrowRight className="h-4 w-4" /></Link></p>
    </PageShell>
  ),
});
