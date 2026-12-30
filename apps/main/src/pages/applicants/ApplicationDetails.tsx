import React, { ReactNode } from "react";
import { InfoBadge } from "./help";
import { Job } from "../../types";

interface ApplicationDetailsProps {
  job: Job;
}

const SectionTitle: React.FC<{ children: ReactNode }> = ({ children }) => (
  <h3 className='nova-proposal-section-title'>{children}</h3>
);

const ApplicationDetails: React.FC<ApplicationDetailsProps> = ({ job }) => (
  <div className='nova-proposal-card nova-proposal-overview'>
    <div>
      <SectionTitle>
        {job.position}
      </SectionTitle>

      <div className='nova-proposal-metrics'>
        {job.experience && (
          <div className='nova-proposal-metric'>
            <span className='font-semibold text-gray-700'>Experience</span>
            <span className='text-base text-gray-500 mt-2'>{job.experience}</span>
          </div>
        )}
        <div className='nova-proposal-metric'>
          <span className='font-semibold text-gray-700'>Budget</span>
          <span className='text-base text-gray-500 mt-2'>{job.price}</span>
        </div>
        {job.delivery && (
          <div className='nova-proposal-metric'>
            <span className='font-semibold text-gray-700'>Project duration</span>
            <span className='text-base text-gray-500 mt-2'>{job.delivery}</span>
          </div>
        )}
      </div>
    </div>

    <SectionTitle>Project overview</SectionTitle>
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
        <SectionTitle>Skills required</SectionTitle>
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
