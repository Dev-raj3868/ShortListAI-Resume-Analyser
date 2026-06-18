import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/privacy")({
  head: () => ({ meta: [
    { title: "Privacy Policy — ShortlistAI" },
    { name: "description", content: "How ShortlistAI handles your resume, job descriptions, and personal data. Privacy-first by design." },
    { property: "og:title", content: "Privacy Policy — ShortlistAI" },
    { property: "og:description", content: "Privacy-first resume analysis." },
  ]}),
  component: () => (
    <PageShell eyebrow="Legal" title="Privacy Policy" intro="Last updated June 2026. Plain English. Your resume is yours.">
      <h2>What we collect</h2>
      <p>Resume text and job descriptions you paste into the analyzer are sent to our AI provider for analysis and immediately discarded. We do not store your resume on our servers.</p>
      <h2>What we don't do</h2>
      <ul>
        <li>We don't sell your data.</li>
        <li>We don't share your resume with recruiters or third parties.</li>
        <li>We don't require an account to use the analyzer.</li>
      </ul>
      <h2>Optional email</h2>
      <p>If you submit your email to our newsletter, we'll use it only to send the Shortlist Playbook and occasional product updates. Unsubscribe anytime.</p>
      <h2>Cookies & analytics</h2>
      <p>We use minimal first-party analytics to understand usage patterns. No cross-site tracking.</p>
      <h2>Contact</h2>
      <p>Questions? Email privacy@shortlistai.app.</p>
    </PageShell>
  ),
});
