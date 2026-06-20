import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, MessageSquare, ShieldCheck, Zap, MapPin, Clock, Send, CheckCircle2, Plus, Minus } from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";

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
  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />

      <section className="container-page pt-12 pb-12">
        <div className="grid gap-10 lg:grid-cols-2">
          {/* Left */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <span className="inline-flex rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-primary">Contact Us</span>
            <h1 className="mt-4 text-4xl sm:text-5xl font-bold tracking-tight leading-tight">
              We're Here to <br /> Help You <span className="text-primary">Succeed</span>
            </h1>
            <p className="mt-4 text-muted-foreground max-w-md">Have questions, feedback, or just want to say hello? We'd love to hear from you. Our team is always happy to help job seekers achieve their career goals.</p>
            <div className="mt-8 space-y-5">
              {[
                { icon: Zap, t: "Quick Response", d: "We typically respond within 24 hours" },
                { icon: Mail, t: "Helpful Support", d: "Get expert help for any issue or question" },
                { icon: ShieldCheck, t: "Privacy First", d: "Your data and privacy are always protected" },
              ].map(b => (
                <div key={b.t} className="flex items-start gap-3">
                  <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><b.icon className="size-5" /></div>
                  <div>
                    <div className="text-sm font-bold">{b.t}</div>
                    <div className="text-sm text-muted-foreground">{b.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right form */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
            <ContactForm />
          </motion.div>
        </div>
      </section>

      {/* Info cards */}
      <section className="container-page pb-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Mail, t: "Email Us", l1: "support@shortlistai.com", l2: "We reply within 24 hours" },
            { icon: MessageSquare, t: "Live Chat", l1: "Available on the website", l2: "Mon – Sun, 9 AM – 9 PM IST" },
            { icon: MapPin, t: "Our Location", l1: "Remote First", l2: "Serving job seekers worldwide" },
            { icon: Clock, t: "Working Hours", l1: "Mon – Sun, 9 AM – 9 PM IST", l2: "Always here to help" },
          ].map(c => (
            <motion.div key={c.t} whileHover={{ y: -4 }} className="rounded-2xl border border-border bg-white p-5 shadow-sm">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><c.icon className="size-5" /></div>
              <div className="mt-4 text-sm font-bold">{c.t}</div>
              <div className="mt-1 text-sm text-foreground/80">{c.l1}</div>
              <div className="text-xs text-muted-foreground">{c.l2}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ + still have questions */}
      <section className="container-page pb-16">
        <div className="grid gap-6 lg:grid-cols-2 rounded-3xl bg-secondary/40 p-6 sm:p-8">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Frequently Asked Questions</h2>
            <p className="mt-1 text-sm text-muted-foreground">Find quick answers to common questions.</p>
            <FAQList />
            <button className="mt-5 inline-flex items-center gap-2 rounded-lg border border-primary/30 bg-white px-4 py-2 text-sm font-semibold text-primary">View All FAQs →</button>
          </div>
          <div className="relative rounded-2xl bg-gradient-to-br from-primary/5 to-white border border-border p-6 grid place-items-center">
            <div className="text-7xl">✉️</div>
            <div className="mt-6 w-full rounded-2xl border border-border bg-white p-5 text-center">
              <div className="font-bold">Still have Questions?</div>
              <div className="mt-1 text-xs text-muted-foreground">Can't find the answer you're looking for?</div>
              <button className="mt-3 inline-flex items-center gap-2 rounded-lg border border-primary/40 bg-primary/5 px-4 py-2 text-sm font-semibold text-primary"><MessageSquare className="size-4" /> Start Live Chat</button>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}

function ContactForm() {
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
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
    } catch { /* ignore */ }
    setSent(true);
  };
  return (
    <form onSubmit={submit} className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-[0_30px_80px_-30px_rgba(37,99,235,0.25)]">
      <h2 className="text-xl font-bold">Send us a message</h2>
      <p className="mt-1 text-sm text-muted-foreground">Fill out the form below and we'll get back to you soon.</p>
      {sent ? (
        <div className="mt-6 text-center py-10">
          <CheckCircle2 className="h-12 w-12 text-emerald-500 mx-auto" />
          <div className="mt-3 font-bold">Message sent!</div>
          <div className="text-sm text-muted-foreground mt-1">We'll get back to you shortly.</div>
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          <Field label="Full Name"><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Your full name" maxLength={80} className="w-full h-11 rounded-xl border border-border bg-secondary/30 px-3 text-sm outline-none focus:border-primary focus:bg-white" /></Field>
          <Field label="Email Address"><input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="your.email@example.com" maxLength={120} className="w-full h-11 rounded-xl border border-border bg-secondary/30 px-3 text-sm outline-none focus:border-primary focus:bg-white" /></Field>
          <Field label="Subject"><input value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })} placeholder="How can we help you?" maxLength={120} className="w-full h-11 rounded-xl border border-border bg-secondary/30 px-3 text-sm outline-none focus:border-primary focus:bg-white" /></Field>
          <Field label="Message"><textarea value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} placeholder="Tell us more about your question or feedback..." maxLength={1000} rows={4} className="w-full rounded-xl border border-border bg-secondary/30 px-3 py-2 text-sm outline-none focus:border-primary focus:bg-white resize-y" /></Field>
          {err && <p className="text-xs text-rose-500">{err}</p>}
          <button type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 transition shadow-[0_10px_30px_-8px_rgba(37,99,235,0.6)]"><Send className="size-4" /> Send Message</button>
          <div className="text-center inline-flex items-center justify-center gap-1.5 text-xs text-muted-foreground w-full"><ShieldCheck className="size-3.5" /> We never share your information with anyone.</div>
        </div>
      )}
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold text-foreground/80">{label}</span>
      <div className="mt-1.5">{children}</div>
    </label>
  );
}

function FAQList() {
  const items = [
    { q: "How accurate is ShortlistAI analysis?", a: "Our AI is trained on thousands of resumes and job descriptions across industries to deliver recruiter-grade insights." },
    { q: "Is ShortlistAI really free?", a: "Yes — core analysis is free forever. No credit card, no signup required." },
    { q: "Do I need to create an account?", a: "No. You can analyze and download an optimized resume without an account." },
    { q: "Is my data stored or shared?", a: "Your resume is processed in real-time and never stored on our servers." },
    { q: "What file formats are supported?", a: "We support PDF and DOCX files up to 10MB." },
    { q: "Can I get a refund?", a: "Since the analyzer is free, there's nothing to refund. Premium add-ons offer a 7-day guarantee." },
  ];
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mt-5 space-y-2">
      {items.map((it, i) => (
        <div key={it.q} className="rounded-xl border border-border bg-white">
          <button onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
            <span className="text-sm font-medium">{it.q}</span>
            {open === i ? <Minus className="size-4 text-muted-foreground" /> : <Plus className="size-4 text-muted-foreground" />}
          </button>
          {open === i && <div className="px-4 pb-4 text-sm text-muted-foreground">{it.a}</div>}
        </div>
      ))}
    </div>
  );
}
