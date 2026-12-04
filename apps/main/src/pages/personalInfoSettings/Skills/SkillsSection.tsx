import React, { useState } from "react";
import { Pencil } from "lucide-react";
import SkillsModal from "./SkillsModal";

interface SkillsSectionProps {
  showEdit?: boolean;
  skills: string[];
  specializations?: string[];
  onSave: (skills: string[], specializations: string[]) => Promise<boolean>;
  saveError?: string;
}

const SkillsSection: React.FC<SkillsSectionProps> = ({ showEdit, skills, specializations, onSave, saveError }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className='flex-1 bg-white border border-gray-100 rounded-2xl p-4 sm:p-3 relative shadow-sm'>
      <div className='flex items-center justify-between mb-2'>
        <h3 className='text-base font-semibold text-gray-800'>Skills</h3>
        {showEdit && (
          <button
            className='bg-gray-100 rounded-full p-2 text-gray-400 hover:text-gray-600 transition-colors'
            onClick={() => setOpen(true)}
          >
            <span className='sr-only'>Edit Skills</span>
            <Pencil size={14} />
          </button>
        )}
      </div>
      <div className='flex flex-wrap gap-2 mt-2'>
        {skills.map((skill) => (
          <span
            key={skill}
            className='bg-[#f5edf9] rounded-full px-4 py-2 text-sm font-medium text-[#650b83]'
          >
            {skill}
          </span>
        ))}
      </div>
      {!skills.length && <p className="text-sm text-gray-500">No skills added yet.</p>}
      <h4 className="mt-5 mb-2 text-sm font-semibold">Specializations (previously entered)</h4>
      <div className="flex flex-wrap gap-2">{specializations?.map((item, i) => <span key={i} className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700">{item}</span>)}</div>
      {!specializations?.length && <p className="text-sm text-gray-500">Not provided</p>}
      <SkillsModal
        open={open}
        onClose={() => setOpen(false)}
        skills={skills}
        specializations={specializations}
        setSkills={onSave}
        saveError={saveError}
      />
    </div>
  );
};

export default SkillsSection;
