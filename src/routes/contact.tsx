import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/PageShell";
import { useState } from "react";
import { Mail, MessageSquare, Send, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({ meta: [
    { title: "Contact ShortlistAI — We're Here to Help" },
    { name: "description", content: "Questions, feedback, or partnership ideas? Reach the ShortlistAI team — we reply within 24 hours." },
    { property: "og:title", content: "Contact ShortlistAI" },
    { property: "og:description", content: "Get in touch with the ShortlistAI team." },
  ]}),
  component: ContactPage,
});

function ContactPage() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [err, setErr] = useState<string | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email) || form.message.trim().length < 10) {
      setErr("Please fill all fields with a valid email and message (10+ chars).");
      return;
    }
    setErr(null);
    try {
      const list = JSON.parse(localStorage.getItem("shortlistai_messages") || "[]");
      list.push({ ...form, at: new Date().toISOString() });
      localStorage.setItem("shortlistai_messages", JSON.stringify(list));
    } catch {}
    setSent(true);
  };
  return (
    <PageShell eyebrow="Contact" title="Let's talk." intro="Got a question, bug report, or feature request? Drop us a line — we read every message.">
      <div className="grid md:grid-cols-[1fr_1.3fr] gap-8 not-prose">
        <div className="space-y-4">
          <div className="flex items-start gap-3"><Mail className="h-5 w-5 text-primary mt-1" /><div><div className="font-semibold text-sm">Email</div><div className="text-sm text-muted-foreground">hello@shortlistai.app</div></div></div>
          <div className="flex items-start gap-3"><MessageSquare className="h-5 w-5 text-primary mt-1" /><div><div className="font-semibold text-sm">Response time</div><div className="text-sm text-muted-foreground">Within 24 hours, Mon–Fri</div></div></div>
        </div>
        <form onSubmit={submit} className="rounded-2xl border border-border bg-white p-6 shadow-sm space-y-4">
          {sent ? (
            <div className="text-center py-6">
              <CheckCircle2 className="h-10 w-10 text-emerald-500 mx-auto" />
              <div className="mt-3 font-semibold">Message sent!</div>
              <div className="text-sm text-muted-foreground mt-1">We'll get back to you shortly.</div>
            </div>
          ) : (
            <>
              <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your name" maxLength={80} className="w-full h-11 rounded-lg border border-border px-3 text-sm outline-none focus:border-primary" />
              <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@email.com" maxLength={120} className="w-full h-11 rounded-lg border border-border px-3 text-sm outline-none focus:border-primary" />
              <textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" maxLength={1000} rows={5} className="w-full rounded-lg border border-border px-3 py-2 text-sm outline-none focus:border-primary resize-y" />
              {err && <p className="text-xs text-red-500">{err}</p>}
              <button type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition">Send Message <Send className="h-4 w-4" /></button>
            </>
          )}
        </form>
      </div>
    </PageShell>
  );
}
