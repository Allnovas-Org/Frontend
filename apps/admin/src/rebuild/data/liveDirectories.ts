import {
  learningOverview,
  learningStudentRecord,
  collectLearningRows
} from "./liveLearningOverview";
import { useFinancialData } from "../../services/useFinancialData";
import { fetchAdminUsers, type AdminUser } from "../../services/adminUsersApi";
import { fetchAdminClients, type AdminClient } from "../../services/adminClientsApi";
import { fetchAdminFreelancers, type AdminFreelancer } from "../../services/adminFreelancersApi";
import { fetchAdminJobs, type AdminJob } from "../../services/adminJobsApi";
import type { Student, Freelancer } from "../mocks/people";
import type { Company, Vacancy } from "../mocks/recruiters";

type Page<T> = { count: number; next: string | null; results: T[] };
type Identified = { id: string | number };

// Existing list endpoints default to 20 rows. Bound directory reads and fail
// explicitly rather than showing incomplete totals or silently truncating.
async function collect<T extends Identified>(load: (page: number) => Promise<Page<T>>): Promise<T[]> {
  const first = await load(1);
  if (first.count > 1000) throw new Error("Directory exceeds the current 1,000-record integration limit. Server-side filtering is required.");
  const rows = [...first.results];
  const pages = Math.ceil(first.count / 20);
  if (first.next && first.results.length !== 20) throw new Error("Unexpected directory page size.");
  for (let page=2; page<=pages; page+=4) {
    const batch = await Promise.all(Array.from({length:Math.min(4,pages-page+1)},(_,i)=>load(page+i)));
    for (const result of batch) {
      if (result.count !== first.count) throw new Error("Directory changed while loading. Please retry.");
      rows.push(...result.results);
    }
  }
  if (rows.length !== first.count || new Set(rows.map(row => String(row.id))).size !== rows.length) {
    throw new Error("Directory changed while loading. Please retry.");
  }
  return rows;
}
const name = (a?: string | null,b?: string | null,fallback?: string | null) =>
  [a,b].filter(Boolean).join(" ").trim() || fallback || "Unnamed account";
export function studentRecord(u: AdminUser): Student {
  return { id: String(u.id), name: name(u.first_name,u.last_name,u.username || u.email), email:u.email,
    path:"Not available", progress:null, status:u.is_active?"Active":"Inactive",
    joined: new Date(u.created_at).toLocaleDateString("en-GB") };
}
export function freelancerRecord(u: AdminFreelancer): Freelancer {
  const skills = Array.isArray(u.skills) ? u.skills : typeof u.skills === "string" ? u.skills.split(",").map(x=>x.trim()).filter(Boolean) : [];
  return { id:String(u.id), name:name(u.first_name,u.last_name,u.email), email:u.email || "—",
    skill:u.title || skills[0] || "Not available", category:"Not available", projects:null, earning:null,
    status:u.is_active?"Active":"Inactive", skills, bio:u.bio || u.shbio || undefined };
}
export function companyRecord(u: AdminClient): Company {
  const recruiter = name(u.first_name,u.last_name,u.username || u.email);
  return { id:String(u.id),name:u.company_name || recruiter,recruiter,email:u.email || "—",recruiterEmail:u.email || "—",
    hires:null,roles:null,performance:null,status:u.is_active?"Active":"Inactive",skills:[],clientType:u.client_type || null };
}
export function vacancyRecord(j: AdminJob): Vacancy {
  return {id:String(j.id),title:j.title,company:j.company_name || j.client_name || j.client_email || "Not available",
    location:"Not available",type:"Not available",salary:`${j.currency} ${j.budget}`,
    status:j.status.toLowerCase()==="open"?"Hiring":j.status.toLowerCase()==="closed"?"Closed":j.status,
  };
}
export function useLiveStudents() {
  return useFinancialData(signal=>collectLearningRows(page=>learningOverview.students(page,signal)).then(rows=>rows.map(learningStudentRecord)), "students-live");
}
export function useLiveFreelancers() {
  return useFinancialData(signal=>collect(page=>fetchAdminFreelancers({search:"",active:"",page,signal})).then(rows=>rows.map(freelancerRecord)), "freelancers-live");
}
export function useLiveCompanies() {
  return useFinancialData(signal=>collect(page=>fetchAdminClients({search:"",page,signal})).then(rows=>rows.map(companyRecord)), "clients-live");
}
export function useLiveJobs() {
  return useFinancialData(signal=>collect(page=>fetchAdminJobs({search:"",status:"",page,signal})).then(rows=>rows.map(vacancyRecord)), "jobs-live");
}
