import type { TemplateProps } from "../types";

export default function Harvard({ resume, font = "Merriweather" }: TemplateProps) {
  const { personal, summary, skills, experience, education, projects } = resume;
  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-black p-14" style={{ fontFamily: font }}>
      <div className="text-center">
        <h1 className="text-3xl font-bold">{personal.name}</h1>
        <div className="text-[11px] mt-1">{personal.location} • {personal.phone} • {personal.email} • {personal.linkedin}</div>
      </div>

      <H>Summary</H>
      <p className="text-[12px] leading-relaxed">{summary}</p>

      <H>Education</H>
      {education.map((ed, i) => (
        <div key={i} className="mb-2">
          <div className="flex justify-between text-[12px]"><span className="font-bold">{ed.school}</span><span>{ed.period}</span></div>
          <div className="text-[12px] italic">{ed.degree}{ed.details ? ` — ${ed.details}` : ""}</div>
        </div>
      ))}

      <H>Experience</H>
      {experience.map((e, i) => (
        <div key={i} className="mb-3">
          <div className="flex justify-between text-[12px]"><span className="font-bold">{e.company}</span><span>{e.period}</span></div>
          <div className="text-[12px] italic">{e.role}{e.location ? `, ${e.location}` : ""}</div>
          <ul className="mt-1 list-disc pl-5 text-[12px] space-y-0.5">{e.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>
        </div>
      ))}

      {projects.length > 0 && <><H>Projects</H>
      {projects.map((p, i) => <div key={i} className="text-[12px] mb-1"><b>{p.name}.</b> {p.description}</div>)}</>}

      <H>Skills & Interests</H>
      <p className="text-[12px]"><b>Skills:</b> {skills.join(", ")}</p>
    </div>
  );
}
function H({ children }: { children: React.ReactNode }) {
  return <h2 className="mt-5 mb-1 text-[13px] font-bold uppercase border-b border-black pb-0.5">{children}</h2>;
}
