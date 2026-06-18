import { useEffect, useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { Sparkles, Mail, X, CheckCircle2, ArrowRight } from "lucide-react";

const STORAGE_KEY = "shortlistai_lead_modal_v1";

export function EmailCaptureModal() {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem(STORAGE_KEY)) return;
    let shown = false;
    const trigger = () => {
      if (shown) return;
      shown = true;
      setOpen(true);
    };
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total > 0 && window.scrollY / total > 0.65) trigger();
    };
    const timer = window.setTimeout(trigger, 45000);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const close = () => {
    setOpen(false);
    try { localStorage.setItem(STORAGE_KEY, "1"); } catch {}
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const v = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
      setError("Enter a valid email address.");
      return;
    }
    setError(null);
    try {
      const list = JSON.parse(localStorage.getItem("shortlistai_leads") || "[]");
      list.push({ email: v, at: new Date().toISOString() });
      localStorage.setItem("shortlistai_leads", JSON.stringify(list));
      localStorage.setItem(STORAGE_KEY, "1");
    } catch {}
    setSubmitted(true);
    setTimeout(() => setOpen(false), 1800);
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          transition={{ duration: reduce ? 0 : 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm"
          onClick={close}
        >
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 24, scale: 0.96 }}
            transition={{ duration: reduce ? 0 : 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative w-full max-w-md rounded-2xl bg-white shadow-[0_30px_80px_-20px_rgba(15,23,42,0.35)] overflow-hidden"
            onClick={e => e.stopPropagation()}
          >
            <div className="absolute -top-20 -right-20 h-52 w-52 rounded-full bg-primary/15 blur-3xl" />
            <button onClick={close} aria-label="Close" className="absolute top-3 right-3 z-10 grid h-8 w-8 place-items-center rounded-full text-muted-foreground hover:bg-secondary transition-colors">
              <X className="h-4 w-4" />
            </button>
            <div className="relative p-7 sm:p-8">
              {submitted ? (
                <div className="text-center py-6">
                  <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                    <CheckCircle2 className="h-7 w-7" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">You're on the list!</h3>
                  <p className="mt-2 text-sm text-muted-foreground">We'll send shortlisting tips and product updates.</p>
                </div>
              ) : (
                <>
                  <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-[11px] font-semibold">
                    <Sparkles className="h-3 w-3" /> Free Career Toolkit
                  </div>
                  <h3 className="mt-4 font-display text-2xl font-extrabold tracking-tight leading-tight">
                    Get the Shortlist Playbook
                  </h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Join 10,000+ job seekers. Weekly resume tips, ATS hacks, and early access to new features — straight to your inbox.
                  </p>
                  <form onSubmit={submit} className="mt-5 space-y-3">
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <input
                        type="email" required value={email} onChange={e => setEmail(e.target.value)}
                        placeholder="you@email.com" maxLength={120}
                        className="w-full h-12 rounded-xl border border-border bg-white pl-10 pr-4 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition"
                      />
                    </div>
                    {error && <p className="text-xs text-red-500">{error}</p>}
                    <button type="submit" className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-sm font-semibold text-primary-foreground shadow-[0_12px_32px_-10px_rgba(37,99,235,0.65)] hover:bg-primary/90 hover:-translate-y-0.5 transition-all">
                      Get Free Access <ArrowRight className="h-4 w-4" />
                    </button>
                    <p className="text-[11px] text-center text-muted-foreground">No spam. Unsubscribe anytime.</p>
                  </form>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
