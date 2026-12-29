export type CompanyStatus = "Verified" | "Pending" | "Active" | "Inactive";

export type Company = {
  id: string;
  name: string;
  recruiter: string;
  email: string;
  recruiterEmail: string;
  hires: number | null;
  roles: number | null;
  performance: number | null;
  status: CompanyStatus;
  skills: string[];
  clientType?: string | null;
};

export const companies: Company[] = [
  {id:"c1",name:"Northstar Studio",recruiter:"James Vale",email:"hello@northstar.example.test",recruiterEmail:"james.vale@example.test",hires:18,roles:12,performance:100,status:"Verified",skills:["React","UI/UX","Frontend"]},
  {id:"c2",name:"Payfield",recruiter:"Tony Reed",email:"talent@payfield.example.test",recruiterEmail:"tony.reed@example.test",hires:25,roles:10,performance:85,status:"Pending",skills:["Backend","DevOps"]},
  {id:"c3",name:"Squareleaf",recruiter:"Bruce Lane",email:"careers@squareleaf.example.test",recruiterEmail:"bruce.lane@example.test",hires:15,roles:8,performance:90,status:"Active",skills:["Mobile","UI/UX"]},
  {id:"c4",name:"Cloudline",recruiter:"Clark West",email:"people@cloudline.example.test",recruiterEmail:"clark.west@example.test",hires:30,roles:14,performance:92,status:"Active",skills:["Frontend","Backend"]},
  {id:"c5",name:"Orchard",recruiter:"Diana Park",email:"hiring@orchard.example.test",recruiterEmail:"diana.park@example.test",hires:22,roles:9,performance:88,status:"Verified",skills:["UX Research","Design"]},
  {id:"c6",name:"Brightspace",recruiter:"Peter Hill",email:"jobs@brightspace.example.test",recruiterEmail:"peter.hill@example.test",hires:28,roles:11,performance:78,status:"Inactive",skills:["Data Science","AI"]},
  {id:"c7",name:"Noteworks",recruiter:"Bessie Rowan",email:"careers@noteworks.example.test",recruiterEmail:"bessie.rowan@example.test",hires:18,roles:12,performance:92,status:"Verified",skills:["React","Node.js","Figma","Next.js"]},
  {id:"c8",name:"Studio Eight",recruiter:"Alex Brook",email:"talent@studioeight.example.test",recruiterEmail:"alex.brook@example.test",hires:10,roles:6,performance:72,status:"Pending",skills:["Design","React"]},
];

export type Vacancy = {
  id: string;
  title: string;
  company: string;
  location: string;
  type: string;
  salary: string;
  status: string;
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
