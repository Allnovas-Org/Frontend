export type CertificateStatus =
  "Eligible"|"Issued"|"Pending Approval"|"Revoked";

export type CertificateRecord={
  id:string;
  name:string;
  email:string;
  course:string;
  category:string;
  tutor:string;
  progress:number;
  completed:string;
  status:CertificateStatus;
  issuedAt?:string;
};

const names=[
  "Alex Rowan","Olivia Field","Liam Brook",
  "Sophia Lane","Emma Vale","Jordan Park",
  "Taylor Reed","Mika Hart","Sam West","Ada River"
];

const courses=[
  ["UI/UX Fundamentals","UI/UX Design"],
  ["Data Science Essentials","Data Analytics"],
  ["Introduction to Python","Programming"],
  ["Graphic Design Basics","Design"]
];

export const initialCertificates:CertificateRecord[]=
  names.map((name,index)=>({
    id:`DEMO-CERT-${1001+index}`,
    name,
    email:`${name.toLowerCase().replaceAll(" ",".")}@example.test`,
    course:courses[index%4][0],
    category:courses[index%4][1],
    tutor:"Preview Tutor",
    progress:index%3===0?100:75+index*2,
    completed:`2026-12-${String(index+1).padStart(2,"0")}`,
    status:index%3===0?"Eligible":index%3===1?"Issued":"Pending Approval",
    issuedAt:index%3===1?"2026-12-10":undefined
  }));
