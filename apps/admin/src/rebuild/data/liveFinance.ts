import { adminLearningApi } from "../../services/adminLearningApi";
import type { FinancialRecord } from "../mocks/finance";

function object(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("Invalid financial response.");
  return value as Record<string, unknown>;
}
function text(value: unknown): string {
  if (typeof value !== "string" || !value.trim()) throw new Error("Missing financial record field.");
  return value;
}
function integer(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value)) throw new Error("Invalid financial amount or count.");
  return value;
}
function scope(row: Record<string, unknown>) {
  if (row.environment !== "test" || row.currency !== "NGN") throw new Error("Unexpected financial reporting scope.");
}
export function mapPayment(value: unknown): FinancialRecord {
  const row = object(value); scope(row);
  if (row.type !== "course_payment" || row.status !== "verified" || row.direction !== "inflow") throw new Error("Unexpected payment type or status.");
  const verified = text(row.verified_at);
  if (!Number.isFinite(Date.parse(verified))) throw new Error("Invalid verification date.");
  const gross = integer(row.gross_minor);
  if (gross <= 0) throw new Error("Invalid gross payment.");
  return {id:text(row.id), name:`Student ${text(row.student_id)}`, email:"Not provided", category:"Course", description:`${text(row.course_title)} · ${text(row.stage)}`, amount:gross/100, date:new Date(verified).toISOString().slice(0,10), status:"Completed", method:"Paystack test",direction:"Credit", verifiedAt:verified,
    allocation:{gross, tutor:integer(row.tutor_earnings_minor), commission:integer(row.commission_minor), fee:integer(row.collection_fee_minor), net:integer(row.platform_net_minor)}};
}
export async function loadPayments(signal: AbortSignal) {
  const rows: FinancialRecord[] = [];
  let count = 0;
  for(let page=1;page<=40;page++) {
    const result=object(await adminLearningApi.financialTransactions(page,"","",signal));
    const total=integer(result.count);
    if(total<0 || total>1000) throw new Error("Payment directory exceeds the 1,000-record limit; server-side filters are required.");
    if(page===1) count=total;
    if(count!==total || !Array.isArray(result.results)) throw new Error("Payment directory changed; retry.");
    rows.push(...result.results.map(mapPayment));
    if(result.next===null) {
      if(rows.length!==count || new Set(rows.map(r=>r.id)).size!==count) throw new Error("Incomplete payment directory; retry.");
      return rows;
    }
    if(typeof result.next!=="string" || result.results.length!==25) throw new Error("Invalid payment pagination.");
  }
  throw new Error("Incomplete payment directory; retry.");
}
export async function loadStatistics(signal: AbortSignal) {
  const row=object(await adminLearningApi.financialStatistics(signal)); scope(row);
  if(row.reporting_scope!=="verified_course_test_payments") throw new Error("Unexpected reporting scope.");
  return {gross:integer(row.gross_minor),tutor:integer(row.tutor_earnings_minor),commission:integer(row.commission_minor),net:integer(row.platform_net_minor),count:integer(row.transaction_count)};
}
export async function loadHistory(signal: AbortSignal) {
  const row=object(await adminLearningApi.financialHistory(signal)); scope(row);
  if(row.period!=="monthly" || !Array.isArray(row.results)) throw new Error("Invalid payment history.");
  return row.results.map(value=>{
    const r=object(value); const month=text(r.month);
    if(!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) throw new Error("Invalid reporting month.");
    return {month,gross:integer(r.gross_minor),net:integer(r.platform_net_minor),tutor:integer(r.tutor_earnings_minor),commission:integer(r.commission_minor)};
  });
}
