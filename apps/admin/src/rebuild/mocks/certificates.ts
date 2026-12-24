export type CertificateStatus =
  "Eligible"|"Issued"|"Pending Approval"|"Revoked";

export type CertificateRecord={
  id:string;
  name:string;
  email:string;
  course:string;
  category:string;
  tutor:string;
  progress:number|null;
  completed:string;
  status:CertificateStatus;
  issuedAt?:string;
  downloadAvailable?:boolean;
};
