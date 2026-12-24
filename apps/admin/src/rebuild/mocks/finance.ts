export type FinancialCategory =
  | "Course"
  | "Internship"
  | "Freelancer";

export type FinancialStatus =
  | "Completed"
  | "Pending"
  | "Processing"
  | "Failed"
  | "Refunded";

export type FinancialRecord = {
  id: string;
  name: string;
  email: string;
  category: FinancialCategory;
  description: string;
  amount: number;
  date: string;
  status: FinancialStatus;
  method: string;
  direction: "Credit" | "Debit";
  verifiedAt?: string;
  allocation?: {gross:number;tutor:number;commission:number;fee:number;net:number};
};

export const financialRecords: FinancialRecord[] = [];

export const financialStatuses: FinancialStatus[] = [
  "Completed",
  "Pending",
  "Processing",
  "Failed",
  "Refunded",
];

export const statusColors: Record<FinancialStatus,string> = {
  Completed:"#15966a",
  Pending:"#d7a323",
  Processing:"#3184d8",
  Failed:"#dc5050",
  Refunded:"#8b5bd1",
};

export function money(value:number){
  return new Intl.NumberFormat("en-NG",{
    style:"currency",
    currency:"NGN",
    minimumFractionDigits:2,
    maximumFractionDigits:2,
  }).format(value);
}
