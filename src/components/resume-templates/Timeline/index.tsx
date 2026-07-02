import type { TemplateProps } from "../types";

export default function Timeline({ resume, accent = "#7c3aed", font = "Inter" }: TemplateProps) {
  const { personal, summary, skills, experience, education } = resume;
  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-12" style={{ fontFamily: font }}>
      <header>
        <h1 className="text-4xl font-extrabold">{personal.name}</h1>
        <div className="text-sm" style={{ color: accent }}>{personal.title}</div>
        <div className="mt-1 text-[11px] text-slate-500">{personal.email} · {personal.phone} · {personal.location}</div>
      </header>
      <p className="mt-4 text-[12px] leading-relaxed text-slate-700">{summary}</p>

      <h2 className="mt-6 mb-3 text-[12px] font-bold uppercase tracking-widest" style={{ color: accent }}>Experience</h2>
      <div className="relative pl-6">
        <div className="absolute left-2 top-1 bottom-1 w-0.5" style={{ background: accent + "30" }} />
        {experience.map((e, i) => (
          <div key={i} className="relative mb-4">
            <div className="absolute -left-[18px] top-1.5 h-3 w-3 rounded-full ring-2 ring-white" style={{ background: accent }} />
            <div className="flex justify-between text-[12.5px]"><span className="font-bold">{e.role}</span><span className="text-slate-500 text-[11px]">{e.period}</span></div>
            <div className="text-[11px] text-slate-600">{e.company}{e.location ? ` · ${e.location}` : ""}</div>
            <ul className="mt-1 list-disc pl-5 text-[12px] space-y-0.5">{e.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>
          </div>
        ))}
      </div>

      <h2 className="mt-4 mb-2 text-[12px] font-bold uppercase tracking-widest" style={{ color: accent }}>Education</h2>
      {education.map((ed, i) => <div key={i} className="text-[12px]"><b>{ed.degree}</b> — {ed.school} · {ed.period}</div>)}

      <h2 className="mt-4 mb-2 text-[12px] font-bold uppercase tracking-widest" style={{ color: accent }}>Skills</h2>
      <div className="flex flex-wrap gap-1.5">
        {skills.map(s => <span key={s} className="text-[11px] px-2 py-0.5 rounded-full" style={{ background: accent + "15", color: accent }}>{s}</span>)}
      </div>
    </div>
  );
}
