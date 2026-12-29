import React from "react";
import { PenTool, Monitor, Code, Smartphone, Terminal, Clapperboard, Megaphone, Presentation, Palette, Users, BrainCircuit, Briefcase, Calculator, Headphones, HardHat, GraduationCap, Scale, Languages, FlaskConical, HeartPulse } from "lucide-react";
const styles = {

  "Software & Technology": [Code, "#e8edff", "#4657ba"],
  "AI, Data & Analytics": [BrainCircuit, "#f0e5fa", "#8644b9"],
  "Video, Photography & Audio": [Clapperboard, "#fce7ee", "#bb4773"],
  "Video, Animation & Audio": [Clapperboard, "#fce7ee", "#bb4773"],
  "Sales & Digital Marketing": [Megaphone, "#fff0e1", "#b86b20"],
  "Writing & Content": [PenTool, "#eef0ff", "#4355bd"],
  "Writing & Content Creation": [PenTool, "#eef0ff", "#4355bd"],
  "Business & Consulting": [Briefcase, "#f3e8fa", "#650b83"],
  "Business & Digital Consulting": [Briefcase, "#f3e8fa", "#650b83"],
  "Finance & Accounting": [Calculator, "#e3f3ee", "#238875"],
  "Admin & Customer Support": [Headphones, "#edf1ff", "#4965b5"],
  "Virtual Assistance & Customer Support": [Headphones, "#edf1ff", "#4965b5"],
  "Engineering & Architecture": [HardHat, "#fff3e5", "#b86b20"],
  "Human Resources & Recruitment": [Users, "#faedf5", "#a43b81"],
  "Education & Training": [GraduationCap, "#eee6fa", "#7341ad"],
  "Legal & Compliance": [Scale, "#edf0f8", "#4c5b8c"],
  "Languages & Translation": [Languages, "#e7f6f1", "#087e70"],
  "Science & Research": [FlaskConical, "#e8f1ff", "#3568ac"],
  "Healthcare & Life Sciences": [HeartPulse, "#fceef2", "#b54c69"],

  "Design & Creative": [Palette, "#f0e5fa", "#8644b9"],
  "Technology & Development": [Code, "#e3f3ee", "#238875"],
  "Business & Entrepreneurship": [Users, "#eee6fa", "#7341ad"],
  "Marketing & Growth": [Megaphone, "#fff0e1", "#c17a32"],
  "Media & Content Creation": [Clapperboard, "#fce7ee", "#bb4773"],
  "Graphic Design": [PenTool, "#f3e8fa", "#650b83"],
  "UI/UX Design": [Monitor, "#eef0ff", "#4355bd"],
  "Web Development": [Code, "#e7f6f1", "#087e70"],
  "Mobile App Development": [Smartphone, "#faedf5", "#a43b81"],
  "Programming & Tech": [Terminal, "#edf0f8", "#4c5b8c"],
  "Video Editing & Animation": [Clapperboard, "#fff3e5", "#b86b20"],
  "Social Media Design & Management": [Megaphone, "#fceef2", "#b54c69"],
  "Presentation Design": [Presentation, "#edf1ff", "#4965b5"],
  "Illustration & Digital Art": [Palette, "#f4edfc", "#8051b7"],
} as const;
export default function CategoryIcon({ name, compact = false }: { name: string; compact?: boolean }) {
  const [Icon, backgroundColor, color] = styles[name as keyof typeof styles] ?? [Users, "#f3e8fa", "#650b83"];
  return <span aria-hidden="true" className={`${compact ? "w-9 h-9" : "w-12 h-12"} shrink-0 rounded-xl inline-flex items-center justify-center`} style={{ backgroundColor, color }}><Icon size={compact ? 18 : 24} strokeWidth={1.7} /></span>;
}
