export type CompanyStatus = "Verified" | "Pending" | "Active" | "Inactive";

export type Company = {
  id: string;
  name: string;
  recruiter: string;
  email: string;
  hires: number;
  roles: number;
  performance: number;
  status: CompanyStatus;
  skills: string[];
};

export const companies: Company[] = [
  {id:"c1",name:"Northstar",recruiter:"James Vale",email:"james@example.test",hires:18,roles:12,performance:100,status:"Pending",skills:["React","UI/UX","Frontend"]},
  {id:"c2",name:"Payfield",recruiter:"Tony Reed",email:"tony@example.test",hires:25,roles:10,performance:85,status:"Active",skills:["Backend","DevOps"]},
  {id:"c3",name:"Squareleaf",recruiter:"Bruce Lane",email:"bruce@example.test",hires:15,roles:8,performance:100,status:"Verified",skills:["Mobile","UI/UX"]},
  {id:"c4",name:"Cloudline",recruiter:"Clark West",email:"clark@example.test",hires:30,roles:14,performance:100,status:"Inactive",skills:["Frontend","Backend"]},
  {id:"c5",name:"Orchard",recruiter:"Diana Park",email:"diana@example.test",hires:22,roles:9,performance:100,status:"Verified",skills:["UX Research","Design"]},
  {id:"c6",name:"Brightspace",recruiter:"Peter Hill",email:"peter@example.test",hires:28,roles:11,performance:58,status:"Verified",skills:["Data Science","AI"]},
  {id:"c7",name:"Noteworks",recruiter:"Bessie Rowan",email:"bessie@example.test",hires:18,roles:12,performance:92,status:"Verified",skills:["React","Node.js","Figma","Next.js"]},
  {id:"c8",name:"Studio Eight",recruiter:"Alex Brook",email:"alex@example.test",hires:10,roles:6,performance:72,status:"Pending",skills:["Design","React"]},
];

export type Vacancy = {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  status: "Hiring" | "Closed";
};

export const vacancies: Vacancy[] = [
  {id:"j1",title:"Senior Frontend Engineer",company:"Northstar",location:"Remote",type:"Full-time",salary:"$120K–150K",status:"Hiring"},
  {id:"j2",title:"Product Designer",company:"Payfield",location:"On-site",type:"Full-time",salary:"$80K–100K",status:"Hiring"},
  {id:"j3",title:"Backend Developer",company:"Cloudline",location:"Hybrid",type:"Contract",salary:"$90K–120K",status:"Closed"},
  {id:"j4",title:"Frontend Engineer",company:"Noteworks",location:"Remote",type:"Part-time",salary:"$40K–60K",status:"Hiring"},
  {id:"j5",title:"UI/UX Designer",company:"Orchard",location:"Remote",type:"Internship",salary:"$12K–18K",status:"Hiring"},
  {id:"j6",title:"Data Analyst",company:"Brightspace",location:"Hybrid",type:"Full-time",salary:"$65K–85K",status:"Hiring"},
  {id:"j7",title:"Mobile Developer",company:"Squareleaf",location:"Remote",type:"Contract",salary:"$70K–95K",status:"Hiring"},
  {id:"j8",title:"Design Intern",company:"Studio Eight",location:"On-site",type:"Internship",salary:"$10K–15K",status:"Hiring"},
];
