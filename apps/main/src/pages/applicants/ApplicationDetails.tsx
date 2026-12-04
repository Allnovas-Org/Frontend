import React, { ReactNode } from "react";
import { InfoBadge } from "./help";
import { Job } from "../../types";

interface ApplicationDetailsProps {
  job: Job;
}

const SectionTitle: React.FC<{ children: ReactNode }> = ({ children }) => (
  <h3 className='text-lg font-semibold mb-2 mt-6'>{children}</h3>
);

const ApplicationDetails: React.FC<ApplicationDetailsProps> = ({ job }) => (
  <div className='p-4 border border-input rounded-lg '>
    <div>
      <SectionTitle>
        {job.position} at {job.company}
      </SectionTitle>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-6 mb-6'>
        {job.experience && (
          <div className='flex flex-col'>
            <span className='font-semibold text-gray-700'>Experience</span>
            <span className='text-base text-gray-500 mt-2'>{job.experience}</span>
          </div>
        )}
        <div className='flex flex-col'>
          <span className='font-semibold text-gray-700'>Budget</span>
          <span className='text-base text-gray-500 mt-2'>{job.price}</span>
        </div>
        {job.delivery && (
          <div className='flex flex-col'>
            <span className='font-semibold text-gray-700'>Project duration</span>
            <span className='text-base text-gray-500 mt-2'>{job.delivery}</span>
          </div>
        )}
      </div>
    </div>

    <SectionTitle>About the Role</SectionTitle>
    <p className='text-gray-600 mb-6 whitespace-pre-wrap'>{job.description}</p>

    {job.responsibilities && (
      <>
        <SectionTitle>Responsibilities</SectionTitle>
        <p className='text-gray-600 mb-6 whitespace-pre-wrap'>
          {typeof job.responsibilities === "string"
            ? job.responsibilities
            : job.responsibilities.join("\n")}
        </p>
      </>
    )}

    {job.skills && job.skills.length > 0 && (
      <>
        <SectionTitle>Required Skills</SectionTitle>
        <div className='flex flex-wrap gap-2 mt-2 mb-4'>
          {job.skills.map((skill, idx) => (
            <InfoBadge key={`${skill}-${idx}`}>{skill}</InfoBadge>
          ))}
        </div>
      </>
    )}
  </div>
);

export default ApplicationDetails;
