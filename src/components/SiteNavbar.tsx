import { Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowRight, Menu, X } from "lucide-react";
import logo from "@/assets/logo.png";

export function SiteNavbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const links: { to: string; href?: string; label: string; badge?: string }[] = [
    { to: "/features", label: "Features" },
    { to: "/how-it-works", label: "How It Works" },
    { to: "/analyzer", label: "Resume Analyzer" },
    { to: "/interview-prep", label: "Interview Prep" },
    { to: "/pricing", label: "Pricing", badge: "Free Forever" },
    { to: "/", href: "/#faq", label: "FAQ" },
    { to: "/about", label: "About" },
    { to: "/contact", label: "Contact" },
  ];
  return (
    <header className={`sticky top-0 z-50 transition-all ${scrolled ? "bg-white/85 backdrop-blur-xl border-b border-border" : "bg-white/60 backdrop-blur-md"}`}>
      <div className="container-page flex h-16 items-center justify-between md:h-20">
        <Link to="/" className="flex items-center gap-2 min-w-0">
          <img src={logo} alt="ShortlistAI" className="h-8 w-8 shrink-0" />
          <span className="font-display text-lg font-bold tracking-tight truncate">Shortlist<span className="text-primary">AI</span></span>
        </Link>
        <nav className="hidden lg:flex items-center gap-7">
          {links.map(l => (
            l.href ? (
              <a key={l.label} href={l.href} className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors flex items-center gap-2">
                {l.label}
                {l.badge && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">{l.badge}</span>}
              </a>
            ) : (
              <Link key={l.label} to={l.to!} className="text-sm font-medium text-foreground/70 hover:text-foreground transition-colors flex items-center gap-2">
                {l.label}
                {l.badge && <span className="rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">{l.badge}</span>}
              </Link>
            )
          ))}
        </nav>
        <div className="hidden lg:block">
          <Link to="/analyzer" className="group inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-[0_8px_24px_-8px_rgba(37,99,235,0.6)] hover:bg-primary/90 transition-all hover:-translate-y-0.5">
            Analyze Resume Free
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>
        <button onClick={() => setOpen(v => !v)} className="lg:hidden p-2 -mr-2" aria-label="Menu">
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.2 }} className="lg:hidden overflow-hidden border-t border-border bg-white">
            <div className="container-page py-4 flex flex-col gap-1">
              {links.map(l => (
                l.href ? (
                  <a key={l.label} href={l.href} onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium text-foreground/80">{l.label}</a>
                ) : (
                  <Link key={l.label} to={l.to!} onClick={() => setOpen(false)} className="py-2.5 text-sm font-medium text-foreground/80">{l.label}</Link>
                )
              ))}
              <Link to="/analyzer" onClick={() => setOpen(false)} className="mt-2 inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground">
                Analyze Resume Free <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
