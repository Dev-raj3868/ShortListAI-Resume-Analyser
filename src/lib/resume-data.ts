export interface ResumeData {
  personal: {
    name: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    website: string;
  };
  summary: string;
  skills: string[];
  experience: Array<{ role: string; company: string; period: string; location?: string; bullets: string[] }>;
  education: Array<{ degree: string; school: string; period: string; details?: string }>;
  projects: Array<{ name: string; description: string; bullets: string[] }>;
  certifications: string[];
  languages: string[];
}

export const sampleResume: ResumeData = {
  personal: {
    name: "John Doe",
    title: "Senior Frontend Developer",
    email: "john.doe@email.com",
    phone: "+1 (415) 555-0132",
    location: "San Francisco, CA",
    linkedin: "linkedin.com/in/johndoe",
    website: "johndoe.dev",
  },
  summary:
    "Frontend Developer with 5+ years of experience shipping performant, accessible React and Next.js applications. Led design-system rewrites, cut bundle size by 42%, and mentored engineers across 3 product squads.",
  skills: [
    "React", "Next.js", "TypeScript", "JavaScript (ES6+)",
    "Tailwind CSS", "Node.js", "GraphQL", "REST APIs",
    "AWS", "Docker", "Jest", "Playwright",
  ],
  experience: [
    {
      role: "Senior Frontend Developer",
      company: "TechNova Inc.",
      period: "Jan 2022 — Present",
      location: "San Francisco, CA",
      bullets: [
        "Led migration of legacy SPA to Next.js 14 App Router, cutting LCP by 38%.",
        "Built shared design system used by 6 product teams, reducing UI bugs by 55%.",
        "Mentored 4 mid-level engineers; ran weekly architecture reviews.",
      ],
    },
    {
      role: "Frontend Developer",
      company: "Brightloop",
      period: "Jun 2019 — Dec 2021",
      location: "Remote",
      bullets: [
        "Shipped 20+ features across a React + TypeScript SaaS dashboard.",
        "Introduced Playwright E2E suite covering 85% of critical user flows.",
      ],
    },
  ],
  education: [
    {
      degree: "B.Sc. Computer Science",
      school: "University of California, Berkeley",
      period: "2015 — 2019",
      details: "GPA 3.8 · Dean's List",
    },
  ],
  projects: [
    {
      name: "Portfolio Website",
      description: "Personal site built with Next.js, Tailwind and Framer Motion.",
      bullets: ["100/100 Lighthouse score", "Deployed on Vercel Edge"],
    },
  ],
  certifications: ["AWS Certified Developer", "Meta Front-End Developer"],
  languages: ["English (Native)", "Spanish (Professional)"],
};

export function buildResumeFromForm(f: Partial<ResumeData["personal"]> & { headline?: string; summary?: string }): ResumeData {
  const base = { ...sampleResume };
  return {
    ...base,
    personal: {
      name: f.name || base.personal.name,
      title: f.title || f.headline || base.personal.title,
      email: f.email || base.personal.email,
      phone: f.phone || base.personal.phone,
      location: f.location || base.personal.location,
      linkedin: f.linkedin || base.personal.linkedin,
      website: f.website || base.personal.website,
    },
    summary: f.summary || base.summary,
  };
}
