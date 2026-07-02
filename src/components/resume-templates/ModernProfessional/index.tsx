import type { TemplateProps } from "../types";

export default function ModernProfessional({ resume, accent = "#2563EB", font = "Inter" }: TemplateProps) {
  const { personal, summary, skills, experience, education, projects, certifications } = resume;
  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-[#0b1220] p-12" style={{ fontFamily: font }}>
      <header className="border-b-2 pb-4" style={{ borderColor: accent }}>
        <h1 className="text-4xl font-extrabold tracking-tight">{personal.name}</h1>
        <div className="mt-1 text-sm font-semibold" style={{ color: accent }}>{personal.title}</div>
        <div className="mt-2 text-[11px] text-slate-600 flex flex-wrap gap-x-3 gap-y-1">
          <span>{personal.email}</span><span>·</span><span>{personal.phone}</span><span>·</span>
          <span>{personal.location}</span><span>·</span><span>{personal.linkedin}</span>
          {personal.website && <><span>·</span><span>{personal.website}</span></>}
        </div>
      </header>

      <Section title="Summary" accent={accent}><p className="text-[12px] leading-relaxed">{summary}</p></Section>

      <Section title="Skills" accent={accent}>
        <div className="flex flex-wrap gap-1.5">
          {skills.map(s => (
            <span key={s} className="px-2 py-0.5 rounded text-[11px] font-medium" style={{ background: accent + "15", color: accent }}>{s}</span>
          ))}
        </div>
      </Section>

      <Section title="Experience" accent={accent}>
        {experience.map((e, i) => (
          <div key={i} className="mb-3">
            <div className="flex justify-between items-baseline">
              <div className="font-bold text-[13px]">{e.role} · <span className="font-semibold">{e.company}</span></div>
              <div className="text-[11px] text-slate-500">{e.period}</div>
            </div>
            {e.location && <div className="text-[11px] text-slate-500">{e.location}</div>}
            <ul className="mt-1 list-disc pl-5 space-y-0.5 text-[12px]">
              {e.bullets.map((b, k) => <li key={k}>{b}</li>)}
            </ul>
          </div>
        ))}
      </Section>

      {projects.length > 0 && (
        <Section title="Projects" accent={accent}>
          {projects.map((p, i) => (
            <div key={i} className="mb-2">
              <div className="font-semibold text-[12px]">{p.name}</div>
              <div className="text-[11px] text-slate-600">{p.description}</div>
            </div>
          ))}
        </Section>
      )}

      <Section title="Education" accent={accent}>
        {education.map((ed, i) => (
          <div key={i} className="flex justify-between text-[12px]">
            <div><span className="font-semibold">{ed.degree}</span> — {ed.school}{ed.details ? ` · ${ed.details}` : ""}</div>
            <div className="text-slate-500 text-[11px]">{ed.period}</div>
          </div>
        ))}
      </Section>

      {certifications.length > 0 && (
        <Section title="Certifications" accent={accent}>
          <ul className="list-disc pl-5 text-[12px]">{certifications.map(c => <li key={c}>{c}</li>)}</ul>
        </Section>
      )}
    </div>
  );
}

function Section({ title, accent, children }: { title: string; accent: string; children: React.ReactNode }) {
  return (
    <section className="mt-4">
      <h2 className="text-[11px] font-bold tracking-[0.15em] uppercase pb-1 border-b" style={{ color: accent, borderColor: accent + "40" }}>{title}</h2>
      <div className="mt-2">{children}</div>
    </section>
  );
}
