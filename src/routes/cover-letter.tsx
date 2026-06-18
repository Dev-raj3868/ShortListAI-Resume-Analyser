import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/cover-letter")({
  head: () => ({ meta: [
    { title: "AI Cover Letter Generator — ShortlistAI" },
    { name: "description", content: "Generate a personalized, recruiter-friendly cover letter in under 30 seconds — free." },
    { property: "og:title", content: "AI Cover Letter Generator — ShortlistAI" },
    { property: "og:description", content: "Personalized cover letters, instantly." },
  ]}),
  component: () => (
    <PageShell eyebrow="Cover Letter" title="Personalized cover letters in 30 seconds." intro="Paste a job description, drop in your resume, and get a tailored cover letter that sounds like you — not a template.">
      <h2>What you get</h2>
      <ul>
        <li>3-paragraph structure recruiters actually read</li>
        <li>Matched tone (formal, friendly, enthusiastic)</li>
        <li>Specific references to the role and company</li>
        <li>Editable, copy-ready output</li>
      </ul>
      <p><Link to="/analyzer" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground no-underline">Try it free <ArrowRight className="h-4 w-4" /></Link></p>
    </PageShell>
  ),
});
