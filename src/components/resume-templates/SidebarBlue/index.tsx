import type { TemplateProps } from "../types";

export default function SidebarBlue({ resume, accent = "#2563EB", font = "Inter" }: TemplateProps) {
  return <Sidebar resume={resume} accent={accent} font={font} />;
}

export function Sidebar({ resume, accent, font }: TemplateProps & { accent: string; font: string }) {
  const { personal, summary, skills, experience, education, certifications, languages } = resume;
  const initials = personal.name.split(" ").map(p => p[0]).join("").slice(0, 2).toUpperCase();
  return (
    <div className="w-[816px] min-h-[1056px] grid grid-cols-[280px_1fr] bg-white" style={{ fontFamily: font }}>
      <aside className="text-white p-8" style={{ background: accent }}>
        <div className="grid h-24 w-24 place-items-center rounded-full bg-white/20 text-2xl font-bold">{initials}</div>
        <div className="mt-4">
          <div className="text-xl font-bold">{personal.name}</div>
          <div className="text-xs opacity-90 mt-0.5">{personal.title}</div>
        </div>
        <Block title="Contact">
          <div className="space-y-1">
            <div>{personal.email}</div>
            <div>{personal.phone}</div>
            <div>{personal.location}</div>
            <div>{personal.linkedin}</div>
            {personal.website && <div>{personal.website}</div>}
          </div>
        </Block>
        <Block title="Skills"><ul className="space-y-0.5">{skills.map(s => <li key={s}>• {s}</li>)}</ul></Block>
        {languages.length > 0 && <Block title="Languages"><ul>{languages.map(l => <li key={l}>{l}</li>)}</ul></Block>}
        {certifications.length > 0 && <Block title="Certifications"><ul className="space-y-0.5">{certifications.map(c => <li key={c}>• {c}</li>)}</ul></Block>}
      </aside>
      <main className="p-10 text-slate-900">
        <H accent={accent}>Profile</H>
        <p className="text-[12px] leading-relaxed">{summary}</p>
        <H accent={accent}>Experience</H>
        {experience.map((e, i) => (
          <div key={i} className="mb-3">
            <div className="font-bold text-[13px]">{e.role}</div>
            <div className="text-[11px] text-slate-500">{e.company} · {e.period}{e.location ? ` · ${e.location}` : ""}</div>
            <ul className="mt-1 list-disc pl-5 text-[12px] space-y-0.5">{e.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>
          </div>
        ))}
        <H accent={accent}>Education</H>
        {education.map((ed, i) => (
          <div key={i} className="text-[12px] mb-1"><b>{ed.degree}</b> — {ed.school} <span className="text-slate-500">({ed.period})</span></div>
        ))}
      </main>
    </div>
  );
}
function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <div className="mt-5 text-[11px]"><div className="uppercase tracking-widest font-bold text-white/80 pb-1 border-b border-white/30 mb-2">{title}</div>{children}</div>;
}
function H({ accent, children }: { accent: string; children: React.ReactNode }) {
  return <h2 className="mt-4 mb-2 text-[12px] font-bold uppercase tracking-widest pb-1 border-b" style={{ color: accent, borderColor: accent + "40" }}>{children}</h2>;
}
