import type { TemplateProps } from "../types";
import { Sidebar } from "../SidebarBlue";

export default function SidebarGreen({ resume, accent = "#059669", font = "Inter" }: TemplateProps) {
  return <Sidebar resume={resume} accent={accent} font={font} />;
}
