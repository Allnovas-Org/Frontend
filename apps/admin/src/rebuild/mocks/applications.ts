export type ApplicationStage =
  | "Applied"
  | "Review"
  | "Interview"
  | "Offer"
  | "Rejected";

export type Application = {
  id: string;
  name: string;
  profession: string;
  role: string;
  kind: "Student" | "Freelancer";
  company: string;
  email: string;
  applied: string;
  status: ApplicationStage;
  assigned: string | null;
  skills: string[];
  bio: string;
  notes: string[];
};

const people = [
  ["Alex Rowan","UI/UX Designer","Frontend Developer","Northstar Lagos"],
  ["Emma Field","Graphic Designer","Mobile Developer","Creative Hub"],
  ["Liam Park","Product Designer","Backend Developer","Innovate Studio"],
  ["Olivia Lane","Web Designer","Data Analyst","Design Studio"],
  ["Ava Reed","Interaction Designer","Data Scientist","Creative Labs"],
  ["Sophia Vale","UX Researcher","Full Stack Developer","Design Factory"],
  ["Mason Brook","Motion Designer","Cloud Engineer","Digital Creations"],
  ["Isabella West","Content Strategist","AI Developer","Pixel Studio"],
  ["Lucas Hart","Design Lead","Systems Analyst","NextGen Studio"],
  ["Charlotte Hill","Creative Director","Network Engineer","Design Hub"],
  ["Jordan Lake","Product Designer","UI/UX Design Intern","Northstar"],
  ["Taylor Bay","Developer","Frontend Engineer","Payfield"],
  ["Morgan River","Researcher","UX Researcher","Orchard"],
  ["Riley North","Developer","Software Engineer","Cloudline"],
  ["Casey Stone","Graphic Designer","Brand Designer","Studio Eight"],
  ["Avery Green","Content Writer","Content Specialist","Brightspace"],
];

const stages: ApplicationStage[] = [
  "Review","Applied","Interview","Rejected","Offer",
  "Rejected","Interview","Offer","Interview","Offer"
];

export const initialApplications: Application[] = people.map(
  ([name,profession,role,company], index) => ({
    id: `APP-${1001+index}`,
    name,
    profession,
    role,
    company,
    kind: index < 10 ? "Student" : "Freelancer",
    email: `${name.toLowerCase().replaceAll(" ",".")}@example.test`,
    applied: `2026-11-${String(index+1).padStart(2,"0")}`,
    status: stages[index%stages.length],
    assigned: index%3===1 ? null : ["Admin A.","Admin B.","Admin C."][index%3],
    skills: ["Communication","Problem Solving",profession],
    bio: `Fictional preview applicant with an interest in ${profession.toLowerCase()} and professional development.`,
    notes: index%3===0 ? ["Initial application reviewed."] : [],
  })
);
