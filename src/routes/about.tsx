import { createFileRoute, Link } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { ArrowRight } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({ meta: [
    { title: "About ShortlistAI — Our Mission to Help You Get Shortlisted" },
    { name: "description", content: "We're building the resume doctor every job seeker deserves. Learn the mission, the team, and why ShortlistAI is free forever." },
    { property: "og:title", content: "About ShortlistAI" },
    { property: "og:description", content: "The story behind the resume doctor that helps job seekers get more interviews." },
  ]}),
  component: () => (
    <PageShell eyebrow="About Us" title="We help job seekers get shortlisted — not just submit applications." intro="ShortlistAI was born from a simple frustration: thousands of qualified people get rejected by automated systems before a recruiter ever opens their resume.">
      <h2>Our mission</h2>
      <p>Make professional, ATS-aware resume optimization accessible to every job seeker on the planet — free, fast, and brutally honest.</p>
      <h2>What makes us different</h2>
      <ul>
        <li>No signup, no credit card, no paywall — ever.</li>
        <li>We diagnose <em>and</em> fix; not just score.</li>
        <li>Recruiter-grade insights powered by modern AI.</li>
        <li>Privacy first — your resume is processed in-browser whenever possible.</li>
      </ul>
      <h2>Why "free forever"?</h2>
      <p>Job hunting is already expensive — emotionally and financially. We believe the tool that helps you land interviews shouldn't be another bill.</p>
      <p className="mt-8"><Link to="/analyzer" className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground no-underline">Try the Analyzer <ArrowRight className="h-4 w-4" /></Link></p>
    </PageShell>
  ),
});
