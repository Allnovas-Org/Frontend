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
      void queryClient.invalidateQueries({
        queryKey: ["profile-strength", userId],
      });
      setExpanded(null);
      setNotice("Work experience saved.");
      return true;
    } catch (error) {
      setSaveError(getApiErrorMessage(error, "Could not save work experience. Check the dates and try again."));
      return false;
    }
  };

  return (
    <div className='nova-profile-content-card'>
      <div className='flex items-center justify-between mb-4'>
        <h3 className='nova-profile-card-title'>
          Work experience
        </h3>
        {showEdit && (
          <button
            className='nova-profile-edit'
            onClick={() => setOpen(true)}
            disabled={!query.data || query.isError}
          >
            <span className='sr-only'>Edit Work experience</span>
            <Pencil size={13} /> {experiences.length ? "Manage experience" : "Add experience"}
          </button>
        )}
      </div>
      {query.isPending && <ContentSkeleton variant="form" label="Loading work experience..."/>}
      {query.isError && <p role='alert' className='text-sm text-red-600'>Could not load work experience. <button className='underline' type='button' onClick={() => void query.refetch()}>Retry</button></p>}
      {query.data && !experiences.length && <p className='text-sm text-gray-500'>No work experience added yet. Add your previous roles to showcase your professional journey.</p>}
      {notice && <p role='status' className='text-sm text-green-700'>{notice}</p>}
      <div className='nova-profile-experience-list'>
        {experiences.map((exp, i) => (
          <div
            key={i}
            className='nova-profile-experience-entry'
          >
            <div className='flex items-start gap-3'>
              <div
                className={`w-10 h-10 shrink-0 text-xs rounded-full flex items-center justify-center font-medium uppercase ${
                  "bg-[#f1e7f5] text-[#650b83]"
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
