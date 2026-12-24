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
};

const names = [
  "Alex Rowan", "Jordan Vale", "Emma Field",
  "Taylor Brook", "Morgan Lake", "Riley North",
  "Ada Hart", "Sam River", "Casey Reed",
  "Avery Lane", "Mika Park", "Robin West",
];

const statuses: FinancialStatus[] = [
  "Completed", "Completed", "Pending",
  "Processing", "Completed", "Failed",
  "Completed", "Refunded", "Completed",
  "Pending", "Completed", "Completed",
];

const descriptions: Record<FinancialCategory,string[]> = {
  Course: [
    "Frontend Development",
    "Product Design",
    "Data Analytics",
  ],
  Internship: [
    "Software Engineering Internship",
    "Product Design Internship",
    "Data Science Internship",
  ],
  Freelancer: [
    "Website Development",
    "Mobile App Design",
    "Brand Identity Project",
  ],
};

export const financialRecords: FinancialRecord[] =
  Array.from({length:48},(_,i)=>{
    const category =
      (["Course","Internship","Freelancer"] as const)[i%3];

    const name=names[i%names.length];

    return {
      id:`TXN-${2026001+i}`,
      name,
      email:`${name.toLowerCase().replaceAll(" ",".")}@example.test`,
      category,
      description:descriptions[category][Math.floor(i/3)%3],
      amount:15000+(i%9)*12500,
      date:`2026-${String(7+Math.floor(i/8)).padStart(2,"0")}-${String(2+(i%8)*3).padStart(2,"0")}`,
      status:statuses[i%statuses.length],
      method:["Bank Transfer","Card","Wallet"][Math.floor(i/3)%3],
      direction:category==="Freelancer"?"Debit":"Credit",
    };
  });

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
    maximumFractionDigits:0,
  }).format(value);
}
