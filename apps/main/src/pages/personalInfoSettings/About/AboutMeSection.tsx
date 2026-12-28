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
    <div className='nova-profile-content-card relative'>
      {showEdit && (
        <button
          className='nova-profile-edit nova-profile-about-edit'
          onClick={() => setEditOpen(true)}
        >
          <Pencil size={13} /> Edit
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

      <section className='mb-6'>
        <h2 className='nova-profile-card-title'>
          About me
        </h2>
        <div className='nova-profile-biography'>
          <p className="whitespace-pre-wrap break-words">{bio || "Introduce yourself and explain what you can offer clients."}</p>
        </div>
      </section>

      <div className='nova-profile-about-details'>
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
            {tools.length === 0 && (
        <p className="nova-profile-empty-text">
            No tools added yet.
        </p>
    )}
    {tools.map((tool) => (
              <span
                key={tool.name}
                className='nova-profile-tool'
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
