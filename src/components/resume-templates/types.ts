import type { ResumeData } from "@/lib/resume-data";

export interface TemplateProps {
  resume: ResumeData;
  accent?: string;
  font?: string;
}

export type TemplateComponent = React.FC<TemplateProps>;
