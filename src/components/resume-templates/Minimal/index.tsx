import type { TemplateProps } from "../types";

export default function Minimal({ resume, accent = "#111827", font = "Inter" }: TemplateProps) {
  const { personal, summary, skills, experience, education, projects } = resume;
  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-14" style={{ fontFamily: font }}>
      <h1 className="text-3xl font-bold" style={{ color: accent }}>{personal.name}</h1>
      <div className="text-sm text-slate-600">{personal.title}</div>
      <div className="mt-1 text-[11px] text-slate-500">{personal.email} · {personal.phone} · {personal.location} · {personal.linkedin}</div>
      <hr className="my-4" />

      <H>Summary</H>
      <p className="text-[12px] leading-relaxed text-slate-700">{summary}</p>

      <H>Skills</H>
      <p className="text-[12px] text-slate-700">{skills.join(" · ")}</p>

      <H>Experience</H>
      {experience.map((e, i) => (
        <div key={i} className="mb-3">
          <div className="flex justify-between text-[12px]"><span className="font-semibold">{e.role}, {e.company}</span><span className="text-slate-500">{e.period}</span></div>
          <ul className="mt-1 list-disc pl-5 text-[12px] text-slate-700 space-y-0.5">{e.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>
        </div>
      ))}

      {projects.length > 0 && <><H>Projects</H>
      {projects.map((p, i) => (
        <div key={i} className="mb-1 text-[12px]"><span className="font-semibold">{p.name}</span> — <span className="text-slate-600">{p.description}</span></div>
      ))}</>}

      <H>Education</H>
      {education.map((ed, i) => (
        <div key={i} className="text-[12px] flex justify-between"><span>{ed.degree}, {ed.school}</span><span className="text-slate-500">{ed.period}</span></div>
      ))}
    </div>
  );
}
function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-5 mb-1 text-[11px] font-semibold uppercase tracking-widest text-slate-500">{children}</h2>;
}
