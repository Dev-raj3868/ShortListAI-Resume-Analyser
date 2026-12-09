import { escapeHtml } from "./html-escape";

type PrintCandidate = {
  name: string;
  email: string;
  phone: string;
};

type PrintJob = {
  company: string;
  hiringManager?: string;
  companyLocation?: string;
};

export function buildCoverLetterPrintHtml(
  candidate: PrintCandidate,
  job: PrintJob,
  body: string,
  dateLabel = new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }),
): string {
  const contact = [candidate.email, candidate.phone].filter(Boolean).map(escapeHtml).join(" · ");
  const recipient = escapeHtml(job.hiringManager || "Hiring Manager");
  const location = job.companyLocation ? `<br/>${escapeHtml(job.companyLocation)}` : "";

  return `<html><head><title>Cover Letter</title><style>body{font-family:Georgia,serif;padding:48px;max-width:720px;margin:auto;color:#0b1220;line-height:1.6}h1{font-size:26px;margin:0}small{color:#64748b}hr{border:0;border-top:1px solid #e6eaf2;margin:16px 0}p{white-space:pre-wrap}</style></head><body><h1>${escapeHtml(candidate.name)}</h1><small>${contact}</small><hr/><small>${escapeHtml(dateLabel)}</small><p>${recipient}<br/>${escapeHtml(job.company)}${location}</p><p>${escapeHtml(body)}</p></body></html>`;
}