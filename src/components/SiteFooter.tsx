import { Link } from "@tanstack/react-router";
import { Heart, Twitter, Linkedin, Instagram, Youtube, Github, ArrowUpRight } from "lucide-react";
import logo from "@/assets/logo.png";

const cols: { title: string; links: { label: string; to: string }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Resume Analyzer", to: "/analyzer" },
      { label: "Resume Builder", to: "/resume-builder" },
      { label: "Cover Letter Generator", to: "/cover-letter" },
      { label: "Interview Prep", to: "/interview-prep" },
      { label: "All Features", to: "/features" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "How It Works", to: "/how-it-works" },
      { label: "Blog", to: "/blog" },
      { label: "Resume Examples", to: "/resume-examples" },
      { label: "Career Tips", to: "/career-tips" },
      { label: "Help Center", to: "/help" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", to: "/about" },
      { label: "Contact Us", to: "/contact" },
      { label: "Privacy Policy", to: "/privacy" },
      { label: "Terms & Conditions", to: "/terms" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-secondary/30">
      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1.2fr]">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <img src={logo} alt="ShortlistAI" className="h-8 w-8" />
              <span className="font-display text-lg font-bold tracking-tight">Shortlist<span className="text-primary">AI</span></span>
            </Link>
            <p className="mt-4 text-sm text-muted-foreground max-w-xs">Helping job seekers get shortlisted with AI-powered resume optimization.</p>
            <div className="mt-5 flex items-center gap-3">
              {[Twitter, Linkedin, Instagram, Youtube, Github].map((I, i) => (
                <a key={i} href="#" className="grid h-9 w-9 place-items-center rounded-full border border-border bg-white text-muted-foreground hover:text-primary hover:border-primary/50 transition-colors">
                  <I className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
          {cols.map(c => (
            <div key={c.title}>
              <div className="text-sm font-semibold">{c.title}</div>
              <ul className="mt-4 space-y-2.5">
                {c.links.map(l => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1 group">
                      {l.label}<ArrowUpRight className="h-3 w-3 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="text-sm text-muted-foreground">
            <p className="inline-flex items-center gap-1">Made with <Heart className="h-3.5 w-3.5 fill-red-500 text-red-500" /> for job seekers worldwide.</p>
            <p className="mt-3">© 2026 ShortlistAI. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
