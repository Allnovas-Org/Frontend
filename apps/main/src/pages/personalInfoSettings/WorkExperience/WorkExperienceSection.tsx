import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useState } from "react";
import { Pencil } from "lucide-react";
import WorkExperienceModal from "./WorkExperienceModal";
import { WorkExperience } from "../../../types";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getFreelancerWorkExperience, saveFreelancerWorkExperience } from "../../../services/freelancer-onboarding.service";
import { getApiErrorMessage } from "../../../utils/apiError";

interface WorkExperienceSectionProps {
  showEdit: boolean;
  userId: string;
}

const colorClasses = [
  "bg-purple text-white",
  "bg-blue-500 text-white",
  "bg-green-500 text-white",
  "bg-yellow-500 text-white",
];

const WorkExperienceSection: React.FC<WorkExperienceSectionProps> = ({
  showEdit,
  userId,
}) => {
  const [open, setOpen] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [notice, setNotice] = useState("");
  const [expanded, setExpanded] = useState<number | null>(null);
  const queryClient = useQueryClient();
  const key = ["profile-work-experience", userId];
  const query = useQuery({
    queryKey: key,
    queryFn: getFreelancerWorkExperience,
  });
  const experiences = query.data?.work ?? [];
  const save = async (work: WorkExperience[]) => {
    setSaveError("");
    setNotice("");
    try {
      const result = await saveFreelancerWorkExperience(work);
      queryClient.setQueryData(key, result);
      setExpanded(null);
      setNotice("Work experience saved.");
      return true;
    } catch (error) {
      setSaveError(getApiErrorMessage(error, "Could not save work experience. Check the dates and try again."));
      return false;
    }
  };

  return (
    <div className='flex-1 bg-white border border-gray-100 rounded-2xl p-4 sm:p-3 relative shadow-sm'>
      <div className='flex items-center justify-between mb-4'>
        <h3 className='text-base font-semibold text-gray-800'>
          Work Experience
        </h3>
        {showEdit && (
          <button
            className='bg-gray-100 rounded-full p-2 text-gray-400 hover:text-gray-600 transition-colors'
            onClick={() => setOpen(true)}
            disabled={!query.data || query.isError}
          >
            <span className='sr-only'>Edit Work Experience</span>
            <Pencil size={14} />
          </button>
        )}
      </div>
      {query.isPending && <ContentSkeleton variant="form" label="Loading work experience..."/>}
      {query.isError && <p role='alert' className='text-sm text-red-600'>Could not load work experience. <button className='underline' type='button' onClick={() => void query.refetch()}>Retry</button></p>}
      {query.data && !experiences.length && <p className='text-sm text-gray-500'>No work experience added yet. Add your previous roles to showcase your professional journey.</p>}
      {notice && <p role='status' className='text-sm text-green-700'>{notice}</p>}
      <div className='flex flex-col gap-4 border-l-2 border-purple-100 pl-4'>
        {experiences.map((exp, i) => (
          <div
            key={i}
            className='bg-[#faf8fc] border border-gray-100 rounded-xl p-4 flex flex-col relative'
          >
            <div className='flex items-start gap-3'>
              <div
                className={`w-10 h-10 shrink-0 text-xs rounded-full flex items-center justify-center font-medium uppercase ${
                  colorClasses[i % colorClasses.length]
                }`}
              >
                {exp.jobTitle
                  .split(" ")
                  .map((w: string) => w[0])
                  .join("")}
              </div>
              <div>
                <div className='font-semibold text-gray-900 text-sm'>
                  {exp.jobTitle}
                </div>
                <div className='text-gray-500 text-sm'>{exp.company}</div>
              </div>
            </div>
            <div className='mt-4 text-xs text-gray-400'>
              {exp.stillWorking
                ? `${exp.startMonth} ${exp.startYear} - Present`
                : `${exp.startMonth} ${exp.startYear} - ${exp.endMonth} ${exp.endYear}`}
            </div>
            <div className='border-b border-gray-200 my-1'></div>
            <button type='button' className='text-right text-primary text-xs cursor-pointer font-medium' onClick={() => setExpanded(expanded === i ? null : i)}>
              {expanded === i ? "Less details" : "More details"}
            </button>
            {expanded === i && <p className='mt-2 text-sm text-gray-500 whitespace-pre-wrap'>{exp.jobDescription}</p>}
          </div>
        ))}
      </div>
      <WorkExperienceModal
        open={open}
        onClose={() => setOpen(false)}
        experiences={experiences}
        onSave={save}
        saveError={saveError}
      />
    </div>
  );
};

export default WorkExperienceSection;
