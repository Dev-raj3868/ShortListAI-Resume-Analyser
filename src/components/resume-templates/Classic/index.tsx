import type { TemplateProps } from "../types";

export default function Classic({ resume, accent = "#1f2937", font = "Georgia" }: TemplateProps) {
  const { personal, summary, skills, experience, education, certifications } = resume;
  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900 p-14" style={{ fontFamily: font }}>
      <header className="text-center">
        <h1 className="text-4xl font-serif font-bold" style={{ color: accent }}>{personal.name}</h1>
        <div className="mt-1 text-sm italic text-slate-700">{personal.title}</div>
        <div className="mt-2 text-[11px] text-slate-600">{personal.email} | {personal.phone} | {personal.location} | {personal.linkedin}</div>
        <hr className="mt-3 border-t-2" style={{ borderColor: accent }} />
      </header>

      <H accent={accent}>Objective</H>
      <p className="text-[12px] leading-relaxed">{summary}</p>

      <H accent={accent}>Skills</H>
      <p className="text-[12px]">{skills.join(" • ")}</p>

      <H accent={accent}>Work Experience</H>
      {experience.map((e, i) => (
        <div key={i} className="mb-3">
          <div className="flex justify-between text-[12.5px]"><span className="font-bold">{e.role} — {e.company}</span><span className="italic">{e.period}</span></div>
          <ul className="mt-1 list-disc pl-5 text-[12px] space-y-0.5">{e.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>
        </div>
      ))}

      <H accent={accent}>Education</H>
      {education.map((ed, i) => (
        <div key={i} className="text-[12px]">{ed.degree}, {ed.school} — <i>{ed.period}</i></div>
      ))}

      {certifications.length > 0 && <><H accent={accent}>Certifications</H><ul className="list-disc pl-5 text-[12px]">{certifications.map(c => <li key={c}>{c}</li>)}</ul></>}
    </div>
  );
}
function H({ accent, children }: { accent: string; children: React.ReactNode }) {
  return <h2 className="mt-4 mb-1 text-[13px] font-bold uppercase tracking-wider" style={{ color: accent }}>{children}</h2>;
}
