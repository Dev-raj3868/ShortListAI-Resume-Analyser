import type { TemplateProps } from "../types";

export default function Executive({ resume, accent = "#0f172a", font = "Merriweather" }: TemplateProps) {
  const { personal, summary, skills, experience, education, certifications } = resume;
  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-14" style={{ fontFamily: font }}>
      <header className="text-center border-b-4 pb-4" style={{ borderColor: accent }}>
        <h1 className="text-5xl font-black tracking-wide uppercase" style={{ color: accent }}>{personal.name}</h1>
        <div className="mt-2 text-[13px] tracking-[0.25em] uppercase text-slate-600">{personal.title}</div>
        <div className="mt-3 text-[11px] text-slate-500">
          {personal.email} • {personal.phone} • {personal.location} • {personal.linkedin}
        </div>
      </header>

      <H accent={accent}>Executive Summary</H>
      <p className="text-[12.5px] leading-relaxed">{summary}</p>

      <H accent={accent}>Core Competencies</H>
      <div className="grid grid-cols-3 gap-x-6 gap-y-1 text-[12px]">
        {skills.map(s => <div key={s}>▪ {s}</div>)}
      </div>

      <H accent={accent}>Professional Experience</H>
      {experience.map((e, i) => (
        <div key={i} className="mb-3">
          <div className="flex justify-between">
            <div className="font-bold text-[13.5px] uppercase" style={{ color: accent }}>{e.company}</div>
            <div className="text-[11px] text-slate-500">{e.period}</div>
          </div>
          <div className="italic text-[12px] text-slate-700">{e.role}{e.location ? ` — ${e.location}` : ""}</div>
          <ul className="mt-1 list-disc pl-5 text-[12px] space-y-0.5">{e.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>
        </div>
      ))}

      <H accent={accent}>Education</H>
      {education.map((ed, i) => (
        <div key={i} className="text-[12px]"><span className="font-semibold">{ed.degree}</span>, {ed.school} <span className="text-slate-500">({ed.period})</span></div>
      ))}

      {certifications.length > 0 && <>
        <H accent={accent}>Certifications</H>
        <div className="text-[12px]">{certifications.join(" • ")}</div>
      </>}
    </div>
  );
}

function H({ accent, children }: { accent: string; children: React.ReactNode }) {
  return <h2 className="mt-5 mb-2 text-[13px] tracking-[0.2em] font-bold uppercase pb-1 border-b" style={{ color: accent, borderColor: accent }}>{children}</h2>;
}
