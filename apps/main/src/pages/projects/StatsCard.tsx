import React from "react";
import { BriefcaseBusiness, Activity, CheckCircle, XCircle } from "lucide-react";

interface Props {
  label: string;
  value: string | number;
}

const StatsCard = ({ label, value }: Props) => {
  const Icon = label === "Active Jobs" ? Activity : label === "Completed Jobs" ? CheckCircle : label === "Cancelled Jobs" ? XCircle : BriefcaseBusiness;
  return (
    <div className='nova-project-stat' data-label={label}>
      <div className='nova-project-stat-icon'><Icon size={22} /></div>
      <p className='text-xl font-semibold'>{value}</p>
      <p className='text-sm text-gray-500'>{label}</p>
    </div>
  );
};

export default StatsCard;
