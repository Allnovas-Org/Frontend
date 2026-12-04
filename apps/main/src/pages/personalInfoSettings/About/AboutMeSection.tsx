import React, { useMemo, useState } from "react";
import { Pencil } from "lucide-react";
import { EditAboutModal } from "./EditAboutModal";
import ToolsModal from "../Tools/ToolsModal";
import type { FreelancerTool } from "../../../services/freelancer-onboarding.service";

interface AboutMeSectionProps {
  showEdit: boolean;
  bio: string;
  title: string;
  shortBio: string;
  experience: number;
  languages: string[];
  tools: FreelancerTool[];
  onSaveBio: (bio: string, title: string, shortBio: string, experience: number) => Promise<boolean>;
  onSaveTools: (tools: FreelancerTool[]) => Promise<boolean>;
  saveError?: string;
}

const AboutTab: React.FC<AboutMeSectionProps> = ({ showEdit, bio, title, shortBio, experience, languages, tools, onSaveBio, onSaveTools, saveError }) => {
  const [editOpen, setEditOpen] = useState(false);
  const [toolsModalOpen, setToolsModalOpen] = useState(false);
  const toolNames = useMemo(() => tools.map((tool) => tool.name), [tools]);

  return (
    <div className='flex-1 bg-white border border-gray-100 rounded-2xl p-4 sm:p-6 relative shadow-sm'>
      {showEdit && (
        <button
          className='absolute top-6 right-6 p-2 bg-gray-100 rounded-full text-gray-400 hover:text-gray-600 transition-colors'
          onClick={() => setEditOpen(true)}
        >
          <Pencil size={14} />
        </button>
      )}
      <EditAboutModal
        isOpen={editOpen}
        onClose={() => setEditOpen(false)}
        initialBio={bio}
        initialTitle={title}
        initialShortBio={shortBio}
        initialExperience={experience}
        saveError={saveError}
        onSave={async (values) => {
          if (await onSaveBio(values.bio, values.primaryRole, values.shortBio, Number(values.experience))) setEditOpen(false);
        }}
      />

      <section className='mb-8 sm:mb-10'>
        <h2 className='text-lg font-semibold text-gray-900 mb-4 sm:mb-6'>
          About Me
        </h2>
        <div className='space-y-3 sm:space-y-4 text-gray-500 text-xs sm:text-sm leading-relaxed max-w-2xl'>
          <p className="whitespace-pre-wrap break-words">{bio || "No About Me description provided."}</p>
        </div>
      </section>

      <div className='grid grid-cols-1 md:grid-cols-[minmax(80px,1fr)_minmax(0,2fr)_minmax(80px,1fr)] gap-4 sm:gap-2 md:gap-3 pt-6 sm:pt-8 border-t border-gray-50 items-start'>
        <div className='min-w-0'>
          <span className='text-xs text-gray-400 block mb-2'>Experience</span>
          <span className='text-base sm:text-sm font-bold text-gray-800'>
            {experience} {experience === 1 ? "Year" : "Years"}
          </span>
        </div>

        <div className='relative'>
          <div className='flex justify-between items-center'>
            <span className='text-xs text-gray-400 block mb-2 sm:mb-3'>
              Tools
            </span>
            {showEdit && (
              <button
                className='bg-gray-100 rounded-full p-2 text-gray-400 hover:text-gray-600 transition-colors mb-1'
                onClick={() => setToolsModalOpen(true)}
              >
                <Pencil size={14} />
              </button>
            )}
          </div>
          <div className='flex flex-wrap gap-2'>
            {tools.map((tool) => (
              <span
                key={tool.name}
                className='px-2 sm:px-3 py-1 border border-gray-200 rounded-full text-xs text-gray-600 text-center break-words'
              >
                {tool.name} ({tool.proficiency_level})
              </span>
            ))}
          </div>
          <ToolsModal
            open={toolsModalOpen}
            onClose={() => setToolsModalOpen(false)}
            tools={toolNames}
            setTools={() => {}}
            savedTools={tools}
            onSave={onSaveTools}
            saveError={saveError}
          />
        </div>

        <div className='min-w-0'>
          <span className='text-xs text-gray-400 block mb-2'>Language</span>
          <span className='text-base sm:text-sm font-bold text-gray-800'>
            {languages.join(", ") || "Not provided"}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AboutTab;
