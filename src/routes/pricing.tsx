import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Tag, ShieldCheck, Award, Lock, Headphones, X } from "lucide-react";
import { SiteNavbar } from "@/components/SiteNavbar";
import { SiteFooter } from "@/components/SiteFooter";

export const Route = createFileRoute("/pricing")({
  head: () => ({ meta: [
    { title: "Pricing — ShortlistAI" },
    { name: "description", content: "Simple, transparent pricing. Free forever core analyzer with paid plans for unlimited resumes, cover letters, and AI interview coaching." },
    { property: "og:title", content: "ShortlistAI Pricing — Free Forever Plan Included" },
    { property: "og:description", content: "Choose the plan that's right for you. Monthly or yearly billing, save up to 40%." },
  ]}),
  component: PricingPage,
});

type Plan = {
  name: string; tag: string; price: { m: number; y: number }; cta: string; popular?: boolean;
  features: string[]; ctaStyle: "outline" | "solid";
};

const plans: Plan[] = [
  { name: "Free", tag: "Perfect for trying out our basic features.", price: { m: 0, y: 0 }, cta: "Get Started", ctaStyle: "outline",
    features: ["1 Resume Analysis / month", "AI Resume Score", "Basic Suggestions", "1 Cover Letter / month", "Basic Interview Questions (5)"] },
  { name: "Starter", tag: "Everything you need to build a strong resume.", price: { m: 9.99, y: 7.99 }, cta: "Start 7-Day Free Trial", ctaStyle: "outline",
    features: ["Unlimited Resume Analysis", "AI Resume Score & Insights", "Unlimited Resumes", "Unlimited Cover Letters", "Interview Questions (Unlimited)", "Basic Interviews Prep", "Email Support"] },
  { name: "Pro", tag: "Advanced tools to boost your chances and stand out.", price: { m: 19.99, y: 15.99 }, cta: "Start 7-Day Free Trial", ctaStyle: "solid", popular: true,
    features: ["Everything in Starter", "ATS Optimized Resumes", "Advanced AI Suggestions", "Cover Letter Generator (Unlimited)", "Interview Prep with AI Coach", "Mock Interviews", "Priority Support"] },
  { name: "Team", tag: "Perfect for teams and career coaches.", price: { m: 49.99, y: 39.99 }, cta: "Contact Sales", ctaStyle: "outline",
    features: ["Everything in Pro", "Team Collaboration", "Shared Templates", "Bulk Resume Analysis", "Priority Support", "Account Manager"] },
];

const compare = [
  { label: "Resume Analysis", values: ["1 / month", "Unlimited", "Unlimited", "Unlimited"] },
  { label: "AI Resume Score", values: [true, true, true, true] },
  { label: "ATS Optimization", values: [false, true, true, true] },
  { label: "Cover Letter Generator", values: ["1 / month", "Unlimited", "Unlimited", "Unlimited"] },
  { label: "Interview Questions", values: ["5 / month", "Unlimited", "Unlimited", "Unlimited"] },
  { label: "AI Interview Coach", values: [false, false, true, true] },
  { label: "Mock Interviews", values: [false, false, true, true] },
  { label: "Support", values: ["Email", "Email", "Priority", "Priority + Manager"] },
];

function PricingPage() {
  const [yearly, setYearly] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <SiteNavbar />
      <main className="container-page py-12 sm:py-16">
        <div className="text-center max-w-2xl mx-auto">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary"><Tag className="size-3.5" /> Simple, Transparent Pricing</span>
          <h1 className="mt-4 text-3xl sm:text-5xl font-bold tracking-tight">Choose the plan that's right for you</h1>
          <p className="mt-3 text-muted-foreground">All plans come with powerful features to help you get hired faster.</p>
          <div className="mt-6 inline-flex items-center rounded-full border border-border bg-white p-1 shadow-sm">
            <button onClick={() => setYearly(false)} className={`px-5 py-2 text-sm font-semibold rounded-full transition ${!yearly ? "bg-secondary" : "text-muted-foreground"}`}>Monthly</button>
            <button onClick={() => setYearly(true)} className={`inline-flex items-center gap-2 px-5 py-2 text-sm font-semibold rounded-full transition ${yearly ? "bg-primary/10 text-primary" : "text-muted-foreground"}`}>
              Yearly <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] text-emerald-700">Save up to 40%</span>
            </button>
          </div>
        </div>

        <section className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((p, i) => {
            const price = yearly ? p.price.y : p.price.m;
            return (
              <motion.div key={p.name} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.4, delay: i * 0.05 }}
                className={`relative rounded-3xl bg-white p-6 sm:p-7 shadow-sm border ${p.popular ? "border-primary ring-4 ring-primary/10" : "border-border"}`}>
                {p.popular && <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-md bg-primary px-3 py-1 text-[10px] font-bold tracking-wider text-primary-foreground">MOST POPULAR</div>}
                <h3 className="text-xl font-bold">{p.name}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground min-h-[42px]">{p.tag}</p>
                <div className="mt-5 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold tracking-tight">${price}</span>
                  <span className="text-sm text-muted-foreground">{price === 0 ? "/ forever" : "/ month"}</span>
                </div>
                {yearly && price > 0 && <div className="mt-1 text-xs text-muted-foreground">${(price * 12).toFixed(2)} billed yearly <span className="line-through ml-1">${(p.price.m * 12).toFixed(2)}</span></div>}
                {!yearly && price === 0 && <div className="mt-1 text-xs text-transparent">.</div>}
                <button className={`mt-5 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${p.ctaStyle === "solid" ? "bg-primary text-primary-foreground hover:bg-primary/90 shadow-md" : "border border-primary/30 bg-primary/5 text-primary hover:bg-primary/10"}`}>{p.cta}</button>
                <ul className="mt-6 space-y-2.5">
                  {p.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-sm"><Check className="size-4 text-emerald-500 shrink-0 mt-0.5" /><span>{f}</span></li>
                  ))}
                </ul>
              </motion.div>
            );
          })}
        </section>

        <section className="mt-12 rounded-3xl border border-border bg-white p-4 sm:p-6 shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[640px]">
            <thead>
              <tr className="text-left">
                <th className="py-3 px-3 font-bold">Compare all features</th>
                {plans.map(p => <th key={p.name} className="py-3 px-3 font-semibold text-muted-foreground">{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {compare.map((row, i) => (
                <tr key={row.label} className={i % 2 ? "bg-secondary/20" : ""}>
                  <td className="py-3 px-3 font-medium">{row.label}</td>
                  {row.values.map((v, j) => (
                    <td key={j} className="py-3 px-3 text-muted-foreground">
                      {typeof v === "boolean" ? (v ? <Check className="size-4 text-emerald-500" /> : <span className="text-muted-foreground/50">—</span>) : v}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4 rounded-3xl border border-border bg-white p-6 shadow-sm">
          {[
            { i: Lock, t: "100% Secure Checkout", d: "Your payment information is always safe and encrypted." },
            { i: Award, t: "7-Day Money Back Guarantee", d: "Not satisfied? Get a full refund within 7 days." },
            { i: X, t: "Cancel Anytime", d: "You can upgrade, downgrade or cancel anytime." },
            { i: Headphones, t: "Trusted by Thousands", d: "Join 10,000+ job seekers who landed their dream jobs." },
          ].map(b => (
            <div key={b.t} className="flex items-start gap-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary"><b.i className="size-5" /></div>
              <div>
                <div className="text-sm font-bold">{b.t}</div>
                <div className="text-xs text-muted-foreground mt-0.5">{b.d}</div>
              </div>
            </div>
          ))}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
