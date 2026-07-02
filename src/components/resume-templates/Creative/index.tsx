import type { TemplateProps } from "../types";

export default function Creative({ resume, accent = "#db2777", font = "Poppins" }: TemplateProps) {
  const { personal, summary, skills, experience, education, projects } = resume;
  return (
    <div className="w-[816px] min-h-[1056px] bg-white text-slate-900" style={{ fontFamily: font }}>
      <header className="p-10 text-white relative overflow-hidden" style={{ background: `linear-gradient(135deg, ${accent}, #1e3a8a)` }}>
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/10" />
        <div className="absolute -right-20 top-20 h-60 w-60 rounded-full bg-white/5" />
        <h1 className="text-5xl font-black tracking-tight">{personal.name}</h1>
        <div className="mt-1 text-lg opacity-95">{personal.title}</div>
        <div className="mt-3 text-[11px] opacity-90">{personal.email} · {personal.phone} · {personal.location} · {personal.linkedin}</div>
      </header>
      <div className="p-10">
        <H accent={accent}>Hello!</H>
        <p className="text-[12.5px] leading-relaxed">{summary}</p>

        <H accent={accent}>Skills</H>
        <div className="grid grid-cols-3 gap-2 text-[12px]">{skills.map(s => <div key={s} className="px-2 py-1 rounded-lg text-center font-medium" style={{ background: accent + "12", color: accent }}>{s}</div>)}</div>

        <H accent={accent}>Experience</H>
        {experience.map((e, i) => (
          <div key={i} className="mb-3 p-3 rounded-xl border" style={{ borderColor: accent + "30" }}>
            <div className="flex justify-between text-[12.5px]"><span className="font-bold" style={{ color: accent }}>{e.role}</span><span className="text-slate-500 text-[11px]">{e.period}</span></div>
            <div className="text-[11px] text-slate-600">{e.company}</div>
            <ul className="mt-1 list-disc pl-5 text-[12px] space-y-0.5">{e.bullets.map((b, k) => <li key={k}>{b}</li>)}</ul>
          </div>
        ))}
        {projects.length > 0 && <><H accent={accent}>Projects</H>
        {projects.map((p, i) => <div key={i} className="text-[12px] mb-1"><b>{p.name}</b> — {p.description}</div>)}</>}
        <H accent={accent}>Education</H>
        {education.map((ed, i) => <div key={i} className="text-[12px]">{ed.degree} — {ed.school} · {ed.period}</div>)}
      </div>
    </div>
  );
}
function H({ accent, children }: { accent: string; children: React.ReactNode }) {
  return <h2 className="mt-5 mb-2 text-[13px] font-bold uppercase tracking-widest" style={{ color: accent }}>{children}</h2>;
}
