import type { TemplateProps } from "../types";

export default function Tech({ resume, accent = "#10b981", font = "JetBrains Mono, monospace" }: TemplateProps) {
  const { personal, summary, skills, experience, education, projects } = resume;
  return (
    <div className="w-[816px] min-h-[1056px] bg-[#0b1220] text-slate-100 p-12" style={{ fontFamily: font }}>
      <div className="text-[11px]" style={{ color: accent }}>~/resume · {personal.name.toLowerCase().replace(/\s+/g, "-")}.md</div>
      <h1 className="text-4xl font-bold mt-1">{personal.name}</h1>
      <div className="text-sm text-slate-400"># {personal.title}</div>
      <div className="mt-1 text-[11px] text-slate-500">{personal.email} · {personal.phone} · {personal.location} · {personal.linkedin}</div>

      <H accent={accent}>## about</H>
      <p className="text-[12px] leading-relaxed text-slate-300">{summary}</p>

      <H accent={accent}>## stack</H>
      <div className="flex flex-wrap gap-1.5">
        {skills.map(s => <span key={s} className="text-[11px] px-2 py-0.5 rounded" style={{ background: accent + "20", color: accent, border: `1px solid ${accent}40` }}>{s}</span>)}
      </div>

      <H accent={accent}>## experience</H>
      {experience.map((e, i) => (
        <div key={i} className="mb-3">
          <div className="text-[12.5px]"><span style={{ color: accent }}>▶</span> <span className="font-bold">{e.role}</span> <span className="text-slate-400">@ {e.company}</span> <span className="text-slate-500 text-[11px]">— {e.period}</span></div>
          <ul className="mt-1 pl-5 text-[12px] space-y-0.5 text-slate-300">{e.bullets.map((b, k) => <li key={k}>- {b}</li>)}</ul>
        </div>
      ))}

      {projects.length > 0 && <><H accent={accent}>## projects</H>
      {projects.map((p, i) => <div key={i} className="text-[12px] mb-1 text-slate-300"><span style={{ color: accent }}>·</span> <b>{p.name}</b> — {p.description}</div>)}</>}

      <H accent={accent}>## education</H>
      {education.map((ed, i) => <div key={i} className="text-[12px] text-slate-300">- {ed.degree}, {ed.school} ({ed.period})</div>)}
    </div>
  );
}
function H({ accent, children }: { accent: string; children: React.ReactNode }) {
  return <h2 className="mt-5 mb-2 text-[13px] font-semibold" style={{ color: accent }}>{children}</h2>;
}
