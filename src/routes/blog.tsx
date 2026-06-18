import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { ArrowUpRight } from "lucide-react";

const posts = [
  { slug: "ats-keywords", title: "The 12 ATS Keywords Recruiters Actually Search For", excerpt: "Stop guessing. Here are the role-specific terms that move your resume to the top of the stack.", read: "6 min read" },
  { slug: "rewrite-bullets", title: "Rewrite Weak Bullets Using the XYZ Formula", excerpt: "Turn 'Responsible for X' into achievement-driven impact statements recruiters can't ignore.", read: "4 min read" },
  { slug: "cover-letter-2026", title: "The 3-Paragraph Cover Letter That Still Works in 2026", excerpt: "Modern templates that respect recruiters' time and showcase your strongest signal.", read: "5 min read" },
  { slug: "ghosted", title: "Why You're Getting Ghosted (and How to Fix It)", excerpt: "Six diagnostic checks to run on every resume before you click apply.", read: "7 min read" },
];

export const Route = createFileRoute("/blog")({
  head: () => ({ meta: [
    { title: "ShortlistAI Blog — Resume, ATS & Career Insights" },
    { name: "description", content: "Practical, recruiter-tested guides on resumes, ATS, cover letters, and the modern job hunt." },
    { property: "og:title", content: "ShortlistAI Blog" },
    { property: "og:description", content: "Resume and career insights backed by data." },
  ]}),
  component: () => (
    <PageShell eyebrow="Blog" title="Get shortlisted. Read smarter." intro="Field-tested tips, ATS deep dives, and recruiter perspectives — short, practical, and free.">
      <div className="not-prose grid sm:grid-cols-2 gap-5">
        {posts.map(p => (
          <Link key={p.slug} to="/blog" className="group rounded-2xl border border-border bg-white p-6 shadow-sm hover:shadow-[0_20px_40px_-20px_rgba(37,99,235,0.25)] hover:border-primary/30 transition-all">
            <div className="text-[11px] font-semibold text-primary uppercase tracking-wider">{p.read}</div>
            <h3 className="mt-2 font-display text-lg font-bold leading-snug">{p.title}</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.excerpt}</p>
            <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-primary">Read article <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" /></div>
          </Link>
        ))}
      </div>
    </PageShell>
  ),
});
