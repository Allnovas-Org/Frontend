import React from "react";
import { Pencil, MapPin, Languages, Wallet, Briefcase, GraduationCap, Award, ThumbsUp } from "lucide-react";

export interface BasicInfoSectionData {
  location: string | null;
  languages: string[];
  averageHourlyRate: string | null;
  totalJobsCompleted: string | null;
  recommendations: string | null;
  education: string | null;
  educationDetail: string | null;
  certificationProvider: string | null;
  certification: string | null;
}

interface BasicInfoSectionProps {
  data: BasicInfoSectionData;
  isLoading?: boolean;
  languageError?: boolean;
  unavailableText?: string;
  additionalEducation?: Array<{ id: number; name: string; degree: string }>;
  onEdit?: () => void;
}

const BasicInfoSection: React.FC<BasicInfoSectionProps> = ({
  data,
  isLoading = false,
  languageError = false,
  unavailableText = "Unavailable for client accounts",
  additionalEducation = [],
  onEdit,
}) => {
  const unavailable = unavailableText;
  const languagesText = isLoading
    ? "Loading saved languages..."
    : languageError
      ? "Could not load saved languages"
      : data.languages.length > 0
        ? data.languages.join(", ")
        : "No saved language preferences";

  return (
  <div className='w-full bg-white border border-gray-100 rounded-2xl p-5 shadow-sm'>
    <h3 className='font-semibold text-gray-900 mb-5'>Professional information</h3>
    <div className='flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2'>
      <div>
        <p className='flex items-center gap-2 text-xs text-gray-500'><MapPin size={15} className='text-[#650b83]'/>Location</p>
        <p className='text-sm text-gray-900 font-medium'>
          {data.location || "Not provided"}
        </p>
      </div>
      {onEdit && <button type='button' onClick={onEdit} className='bg-gray-100 rounded-full p-2 text-gray-400 hover:text-gray-600 transition-colors'>
        <span className='sr-only'>Edit Basic Info</span>
        <Pencil size={14} />
      </button>}
    </div>
    <div className='mb-4'>
      <p className='flex items-center gap-2 text-xs text-gray-500'><Languages size={15} className='text-[#650b83]'/>Language</p>
      <p className='text-sm text-gray-900 font-medium'>{languagesText}</p>
    </div>
    <div className='mb-4'>
      <p className='flex items-center gap-2 text-xs text-gray-500'><Wallet size={15} className='text-[#650b83]'/>Hourly rate</p>
      <p className='text-sm text-gray-900 font-medium'>
        {data.averageHourlyRate || unavailable}
      </p>
    </div>
    <div className='mb-4'>
      <p className='flex items-center gap-2 text-xs text-gray-500'><Briefcase size={15} className='text-[#650b83]'/>Jobs completed</p>
      <p className='text-sm text-gray-900 font-medium'>
        {data.totalJobsCompleted || unavailable}
      </p>
    </div>
    <div className='mb-4'>
      <p className='flex items-center gap-2 text-xs text-gray-500'><ThumbsUp size={15} className='text-[#650b83]'/>Recommendations</p>
      <p className='text-sm text-gray-900 font-medium'>
        {data.recommendations || unavailable}
      </p>
    </div>
    <div className='mb-4'>
      <p className='flex items-center gap-2 text-xs text-gray-500'><GraduationCap size={15} className='text-[#650b83]'/>Education</p>
      <p className='text-sm text-gray-900 font-medium'>
        {data.education || unavailable}
      </p>
      {data.educationDetail && (
        <p className='text-xs text-gray-500'>{data.educationDetail}</p>
      )}
      {additionalEducation.map((entry) => (
        <div key={entry.id} className='mt-2'>
          <p className='text-sm text-gray-900 font-medium'>{entry.name}</p>
          <p className='text-xs text-gray-500'>{entry.degree}</p>
        </div>
      ))}
    </div>
    <div className='mb-4'>
      <p className='text-xs text-gray-500'>
        <Award size={15} className='inline mr-2 text-[#650b83]'/>{data.certificationProvider || "Certification"}
      </p>
      <p className='text-sm text-gray-900 font-medium'>
        {data.certification || unavailable}
      </p>
    </div>
  </div>
  );
};

export default BasicInfoSection;
