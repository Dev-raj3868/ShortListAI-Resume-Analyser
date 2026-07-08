import type { CoverLetterInput } from "./cover-letter.functions";

export function letterToPlainText(input: CoverLetterInput, body: string): string {
  const date = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
  const lines: string[] = [
    input.candidate.name,
    [input.candidate.email, input.candidate.phone].filter(Boolean).join(" | "),
    input.candidate.linkedin || "",
    "",
    date,
    "",
    input.job.hiringManager || "Hiring Manager",
    input.job.company,
    input.job.companyLocation || "",
    "",
    body,
  ];
  return lines.filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");
}

export async function downloadLetterPdf(input: CoverLetterInput, body: string) {
  const { jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "pt", format: "letter" });
  const margin = 56;
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  let y = margin;

  const write = (s: string, opts: { size?: number; bold?: boolean; color?: [number, number, number] } = {}) => {
    doc.setFont("helvetica", opts.bold ? "bold" : "normal");
    doc.setFontSize(opts.size ?? 11);
    doc.setTextColor(...(opts.color ?? [30, 41, 59]));
    const wrapped = doc.splitTextToSize(s, pageW - margin * 2) as string[];
    for (const line of wrapped) {
      if (y > pageH - margin) {
        doc.addPage();
        y = margin;
      }
      doc.text(line, margin, y);
      y += (opts.size ?? 11) * 1.35;
    }
  };

  write(input.candidate.name, { size: 20, bold: true });
  write([input.candidate.email, input.candidate.phone].filter(Boolean).join("  |  "), { size: 10, color: [100, 116, 139] });
  if (input.candidate.linkedin) write(input.candidate.linkedin, { size: 10, color: [100, 116, 139] });
  y += 10;
  write(new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), { size: 10, color: [100, 116, 139] });
  y += 6;
  write(input.job.hiringManager || "Hiring Manager", { size: 11 });
  write(input.job.company, { size: 11 });
  if (input.job.companyLocation) write(input.job.companyLocation, { size: 11 });
  y += 10;

  for (const para of body.split(/\n{2,}/)) {
    write(para.trim(), { size: 11 });
    y += 8;
  }

  doc.save(`${(input.candidate.name || "Cover_Letter").replace(/\s+/g, "_")}_Cover_Letter.pdf`);
}

export async function downloadLetterDocx(input: CoverLetterInput, body: string) {
  const { Document, Packer, Paragraph, TextRun, AlignmentType } = await import("docx");
  const paragraphs: InstanceType<typeof Paragraph>[] = [];
  paragraphs.push(new Paragraph({ children: [new TextRun({ text: input.candidate.name, bold: true, size: 36 })], alignment: AlignmentType.LEFT }));
  paragraphs.push(new Paragraph({ children: [new TextRun({ text: [input.candidate.email, input.candidate.phone].filter(Boolean).join("  |  "), size: 20, color: "64748B" })] }));
  if (input.candidate.linkedin) paragraphs.push(new Paragraph({ children: [new TextRun({ text: input.candidate.linkedin, size: 20, color: "64748B" })] }));
  paragraphs.push(new Paragraph({ text: "" }));
  paragraphs.push(new Paragraph({ children: [new TextRun({ text: new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }), size: 20 })] }));
  paragraphs.push(new Paragraph({ text: "" }));
  paragraphs.push(new Paragraph({ children: [new TextRun({ text: input.job.hiringManager || "Hiring Manager", size: 22 })] }));
  paragraphs.push(new Paragraph({ children: [new TextRun({ text: input.job.company, size: 22 })] }));
  if (input.job.companyLocation) paragraphs.push(new Paragraph({ children: [new TextRun({ text: input.job.companyLocation, size: 22 })] }));
  paragraphs.push(new Paragraph({ text: "" }));

  for (const para of body.split(/\n{2,}/)) {
    paragraphs.push(new Paragraph({ children: [new TextRun({ text: para.trim(), size: 22 })] }));
    paragraphs.push(new Paragraph({ text: "" }));
  }

  const doc = new Document({ sections: [{ children: paragraphs }] });
  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${(input.candidate.name || "Cover_Letter").replace(/\s+/g, "_")}_Cover_Letter.docx`;
  a.click();
  URL.revokeObjectURL(url);
}
