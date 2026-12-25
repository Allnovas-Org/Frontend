import {
  learningOverview,
  collectLearningRows
} from "./liveLearningOverview";
import { adminLearningApi } from "../../services/adminLearningApi";
import type { Course, Tutor } from "../mocks/courses";
type Row = Record<string, unknown>;
const text = (v: unknown) => typeof v === "string" && v.trim() ? v : "Not available";
async function collect(load: (page:number)=>Promise<unknown>):Promise<Row[]> {
  const rows:Row[]=[]; let expected:number|undefined;
  for(let page=1;page<=40;page++) {
    const result=await load(page) as {count?:unknown;results?:unknown};
    if (!result || typeof result.count!=="number" || !Number.isSafeInteger(result.count) || result.count<0 || result.count>1000 || !Array.isArray(result.results)) throw new Error("Invalid or oversized review queue.");
    if(expected!==undefined && result.count!==expected) throw new Error("Queue changed while loading. Retry.");
    expected=result.count;
    for(const row of result.results) {
      if(!row || typeof row!=="object" || !["number","string"].includes(typeof row.id)) throw new Error("Invalid queue record.");
      rows.push(row);
    }
    if(rows.length===expected && new Set(rows.map(r=>String(r.id))).size===rows.length) return rows;
    if(!result.results.length || rows.length>=expected) throw new Error("Inconsistent queue. Retry.");
  }
  throw new Error("Review queue exceeds retrieval limit.");
}

export async function loadCourses(
  signal: AbortSignal
): Promise<Course[]> {
  const rows = await collectLearningRows(
    page => learningOverview.courses(page, signal)
  );

  return rows.map(row => ({
    id: String(row.id),
    name: row.title,
    tutorId: String(row.tutor),
    category: row.category || "Uncategorized",
    enrollments: row.enrollment_count,
    price: row.is_free ? 0 :
      row.price === null ? null : Number(row.price),
    status: (
      row.status === "published" ? "Published" :
      row.status === "under_review" ? "Pending Review" :
      row.status === "draft" ? "Draft" :
      row.status === "rejected" ? "Rejected" :
      row.status === "corrections_required" ? "Corrections required" :
      row.status
    ) as Course["status"],
    updated: row.updated_at.slice(0, 10),
    description: row.short_description,
    duration: `${row.duration_hours} hours`,
  }));
}

export async function loadTutors(signal:AbortSignal):Promise<Tutor[]> {
  const statuses=["submitted","approved","rejected","corrections_required"] as const;
  const rows:Tutor[]=[];
  for(const status of statuses) {
    const records=await collect(page=>adminLearningApi.tutorApplications(status,page,signal));
    for(const row of records) {
      if(row.status!==status) throw new Error("Tutor queue changed. Retry.");
      rows.push({id:String(row.id),name:[row.first_name,row.last_name].filter(v=>typeof v==="string"&&v.trim()).join(" ")||"Unnamed applicant",email:"Not available",specialty:text(row.professional_title),courses:typeof row.published_courses==="number"?row.published_courses:null,students:typeof row.unique_learners==="number"?row.unique_learners:null,status:status==="approved"?"Approved":status==="submitted"?"Pending":status==="rejected"?"Rejected":"Corrections required",active:typeof row.account_active==="boolean"?row.account_active:null,bio:typeof row.biography==="string"&&row.biography.trim()?row.biography:"Not provided"});
    }
  }
  if(new Set(rows.map(r=>r.id)).size!==rows.length) throw new Error("Tutor queue changed. Retry.");
  return rows;
}
