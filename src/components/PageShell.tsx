import { useEffect } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { SiteNavbar } from "./SiteNavbar";
import { SiteFooter } from "./SiteFooter";

export function PageShell({ title, eyebrow, intro, children }: { title: string; eyebrow?: string; intro?: string; children?: React.ReactNode }) {
  const reduce = useReducedMotion();
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior }); }, []);
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <SiteNavbar />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border bg-gradient-to-b from-primary/[0.05] to-white">
          <div className="container-page py-16 md:py-24">
            <motion.div
              initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}
              className="max-w-3xl"
            >
              {eyebrow && <div className="inline-flex items-center rounded-full bg-primary/10 text-primary px-3 py-1 text-[11px] font-semibold">{eyebrow}</div>}
              <h1 className="mt-3 font-display text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">{title}</h1>
              {intro && <p className="mt-4 text-base md:text-lg text-muted-foreground leading-relaxed">{intro}</p>}
            </motion.div>
          </div>
        </section>
        <section className="container-page py-14 md:py-20">
          <motion.div
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            className="prose-page max-w-3xl"
          >
            {children}
          </motion.div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
