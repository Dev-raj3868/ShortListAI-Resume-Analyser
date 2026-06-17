import type { OptimizedResume } from "./analyzer.functions";

export function resumeToPlainText(r: OptimizedResume): string {
  const lines: string[] = [];
  lines.push(r.name);
  if (r.title) lines.push(r.title);
  if (r.contact) lines.push(r.contact);
  lines.push("");
  lines.push("SUMMARY");
  lines.push(r.summary);
  lines.push("");
  lines.push("SKILLS");
  lines.push(r.skills.join(" · "));
  lines.push("");
  lines.push("EXPERIENCE");
  for (const e of r.experience) {
    lines.push(`${e.role} — ${e.company} (${e.period})`);
    for (const b of e.bullets) lines.push(`  • ${b}`);
    lines.push("");
  }
  if (r.projects?.length) {
    lines.push("PROJECTS");
    for (const p of r.projects) {
      lines.push(`${p.name} — ${p.description}`);
      for (const b of p.bullets) lines.push(`  • ${b}`);
      lines.push("");
    }
  }
  if (r.education?.length) {
    lines.push("EDUCATION");
    for (const ed of r.education) lines.push(`${ed.degree} — ${ed.school} (${ed.period})`);
  }
  return lines.join("\n");
}

export async function downloadPdf(r: OptimizedResume) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const margin = 48;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  let y = margin;

  const ensure = (h: number) => {
    if (y + h > pageH - margin) {
      doc.addPage();
      y = margin;
    }
  };
  const text = (s: string, opts: { size?: number; bold?: boolean; color?: [number, number, number] } = {}) => {
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(opts.size ?? 10);
    doc.setTextColor(...(opts.color ?? [11, 18, 32]));
    const wrapped = doc.splitTextToSize(s, pageW - margin * 2);
    const lineH = (opts.size ?? 10) * 1.35;
    ensure(wrapped.length * lineH);
    doc.text(wrapped, margin, y);
    y += wrapped.length * lineH;
  };
  const heading = (s: string) => {
    y += 8;
    text(s, { size: 11, bold: true, color: [37, 99, 235] });
    doc.setDrawColor(230, 234, 242);
    doc.line(margin, y - 2, pageW - margin, y - 2);
    y += 4;
  };

  text(r.name, { size: 20, bold: true });
  if (r.title) text(r.title, { size: 11, color: [100, 116, 139] });
  if (r.contact) text(r.contact, { size: 9, color: [100, 116, 139] });

  heading("SUMMARY");
  text(r.summary);

  heading("SKILLS");
  text(r.skills.join(" · "));

  heading("EXPERIENCE");
  for (const e of r.experience) {
    text(`${e.role} — ${e.company}`, { bold: true });
    text(e.period, { size: 9, color: [100, 116, 139] });
    for (const b of e.bullets) text(`• ${b}`);
    y += 4;
  }

  if (r.projects?.length) {
    heading("PROJECTS");
    for (const p of r.projects) {
      text(`${p.name}`, { bold: true });
      text(p.description, { size: 9, color: [100, 116, 139] });
      for (const b of p.bullets) text(`• ${b}`);
      y += 4;
    }
  }

  if (r.education?.length) {
    heading("EDUCATION");
    for (const ed of r.education) text(`${ed.degree} — ${ed.school} (${ed.period})`);
  }

  doc.save(`${r.name.replace(/\s+/g, "_")}_Resume.pdf`);
}

export async function downloadDocx(r: OptimizedResume) {
  const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = await import("docx");
  const sections = [
    new Paragraph({ children: [new TextRun({ text: r.name, bold: true, size: 40 })], alignment: AlignmentType.LEFT }),
    new Paragraph({ children: [new TextRun({ text: r.title, size: 22, color: "64748B" })] }),
    new Paragraph({ children: [new TextRun({ text: r.contact, size: 18, color: "64748B" })] }),
    new Paragraph({ text: "Summary", heading: HeadingLevel.HEADING_2 }),
    new Paragraph({ children: [new TextRun({ text: r.summary, size: 22 })] }),
    new Paragraph({ text: "Skills", heading: HeadingLevel.HEADING_2 }),
    new Paragraph({ children: [new TextRun({ text: r.skills.join(" · "), size: 22 })] }),
    new Paragraph({ text: "Experience", heading: HeadingLevel.HEADING_2 }),
  ];
  for (const e of r.experience) {
    sections.push(new Paragraph({ children: [new TextRun({ text: `${e.role} — ${e.company}`, bold: true, size: 24 })] }));
    sections.push(new Paragraph({ children: [new TextRun({ text: e.period, italics: true, size: 20, color: "64748B" })] }));
    for (const b of e.bullets) sections.push(new Paragraph({ text: b, bullet: { level: 0 } }));
  }
  if (r.projects?.length) {
    sections.push(new Paragraph({ text: "Projects", heading: HeadingLevel.HEADING_2 }));
    for (const p of r.projects) {
      sections.push(new Paragraph({ children: [new TextRun({ text: p.name, bold: true, size: 24 })] }));
      sections.push(new Paragraph({ children: [new TextRun({ text: p.description, size: 22 })] }));
      for (const b of p.bullets) sections.push(new Paragraph({ text: b, bullet: { level: 0 } }));
    }
  }
  if (r.education?.length) {
    sections.push(new Paragraph({ text: "Education", heading: HeadingLevel.HEADING_2 }));
    for (const ed of r.education) {
      sections.push(new Paragraph({ children: [new TextRun({ text: `${ed.degree} — ${ed.school} (${ed.period})`, size: 22 })] }));
    }
  }

  const doc = new Document({ sections: [{ children: sections }] });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${r.name.replace(/\s+/g, "_")}_Resume.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
