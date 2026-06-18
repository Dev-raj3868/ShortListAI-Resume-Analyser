import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { ArrowRight, LifeBuoy } from "lucide-react";

const faqs = [
  { q: "Do I need an account?", a: "Nope. The analyzer works without signup, login, or email." },
  { q: "What file formats are supported?", a: "PDF and DOCX, up to 10MB." },
  { q: "How long does analysis take?", a: "Usually under 30 seconds." },
  { q: "Is my resume stored?", a: "We don't persist your resume. It's used for analysis and discarded." },
  { q: "Can I export?", a: "Yes — PDF, DOCX, and plain text from the optimized resume preview." },
  { q: "How do I report a bug?", a: "Email hello@shortlistai.app or use the Contact page." },
];

export const Route = createFileRoute("/help")({
  head: () => ({ meta: [
    { title: "Help Center — ShortlistAI" },
    { name: "description", content: "Answers to common questions about ShortlistAI's free resume analyzer." },
    { property: "og:title", content: "Help Center — ShortlistAI" },
    { property: "og:description", content: "Get answers fast." },
  ]}),
  component: () => (
    <PageShell eyebrow="Help Center" title="How can we help?" intro="Quick answers to the questions we hear most. Still stuck? Reach out anytime.">
      <div className="not-prose mb-4 inline-flex items-center gap-2 text-sm text-muted-foreground"><LifeBuoy className="h-4 w-4 text-primary" /> Support hub</div>
      <div className="not-prose space-y-3">
        {faqs.map(f => (
          <div key={f.q} className="rounded-xl border border-border bg-white p-5 shadow-sm">
            <div className="font-semibold text-sm">{f.q}</div>
            <p className="mt-1 text-sm text-muted-foreground">{f.a}</p>
          </div>
        ))}
        <Link to="/contact" className="not-prose mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">Contact Support <ArrowRight className="h-4 w-4" /></Link>
      </div>
    </PageShell>
  ),
});
