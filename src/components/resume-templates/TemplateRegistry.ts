import ModernProfessional from "./ModernProfessional";
import Executive from "./Executive";
import Minimal from "./Minimal";
import Harvard from "./Harvard";
import Classic from "./Classic";
import SidebarBlue from "./SidebarBlue";
import SidebarGreen from "./SidebarGreen";
import Timeline from "./Timeline";
import Creative from "./Creative";
import Tech from "./Tech";
import type { TemplateComponent } from "./types";

export type TemplateCategory = "Professional" | "Executive" | "Creative" | "Student" | "Developer" | "Sidebar" | "Timeline";

export interface TemplateMeta {
  id: string;
  name: string;
  component: TemplateComponent;
  ats: number;
  badge?: string;
  categories: TemplateCategory[];
  popularity: number;
  defaultAccent: string;
}

export const templates: TemplateMeta[] = [
  { id: "modern", name: "Modern Professional", component: ModernProfessional, ats: 99, badge: "🏆 Recruiter Favorite", categories: ["Professional"], popularity: 100, defaultAccent: "#2563EB" },
  { id: "executive", name: "Executive", component: Executive, ats: 98, badge: "📈 Best for Experienced", categories: ["Executive", "Professional"], popularity: 92, defaultAccent: "#0f172a" },
  { id: "minimal", name: "Minimal", component: Minimal, ats: 97, badge: "⭐ ATS 97/100", categories: ["Professional"], popularity: 88, defaultAccent: "#111827" },
  { id: "harvard", name: "Harvard", component: Harvard, ats: 99, badge: "🎓 Best for Students", categories: ["Student", "Professional"], popularity: 84, defaultAccent: "#000000" },
  { id: "classic", name: "Classic", component: Classic, ats: 96, categories: ["Professional"], popularity: 76, defaultAccent: "#1f2937" },
  { id: "sidebar-blue", name: "Sidebar Blue", component: SidebarBlue, ats: 94, badge: "💼 Best for Engineers", categories: ["Sidebar", "Professional"], popularity: 90, defaultAccent: "#2563EB" },
  { id: "sidebar-green", name: "Sidebar Green", component: SidebarGreen, ats: 94, categories: ["Sidebar"], popularity: 72, defaultAccent: "#059669" },
  { id: "timeline", name: "Timeline", component: Timeline, ats: 92, categories: ["Timeline", "Creative"], popularity: 68, defaultAccent: "#7c3aed" },
  { id: "creative", name: "Creative", component: Creative, ats: 88, badge: "🎨 Design roles", categories: ["Creative"], popularity: 64, defaultAccent: "#db2777" },
  { id: "tech", name: "Tech Resume", component: Tech, ats: 93, badge: "💻 Best for Developers", categories: ["Developer", "Creative"], popularity: 82, defaultAccent: "#10b981" },
];

export function getTemplate(id: string): TemplateMeta {
  return templates.find(t => t.id === id) ?? templates[0];
}
