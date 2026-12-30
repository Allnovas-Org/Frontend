import { CloudUpload, FileText, X } from "lucide-react";
import React, { ChangeEvent, useContext, useState } from "react";
import { SectionTitle } from "./help";
import { FormContext } from "../../store/FormContext";
import { Job } from "../../types";
import { ProposalAttachment } from "../../services/jobs.service";

const howLongOptions = [
  "Less than 1 month",
  "1 to 3 months",
  "3 to 6 months",
  "More than 6 months",
];
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_ATTACHMENTS = 10;

interface FormSubmissionProps {
  job: Job;
  existingAttachments: ProposalAttachment[];
}

const FormSubmission: React.FC<FormSubmissionProps> = ({
  job,
  existingAttachments,
}) => {
  const formik = useContext(FormContext);
  if (!formik) throw new Error("FormContext is not provided");

  const [attachmentError, setAttachmentError] = useState("");
  const { selectedOptions, coverLetter, attachments } = formik.values;

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    selectFiles(files);
  };

  const selectFiles = (files: File[]) => {
    const combined = [...attachments, ...files].filter((file, index, all) => all.findIndex(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified) === index);
    if (combined.length > MAX_ATTACHMENTS) {
      setAttachmentError(`Upload no more than ${MAX_ATTACHMENTS} files at a time.`);
      return;
    }
    const oversizedFile = files.find((file) => file.size > MAX_FILE_BYTES);
    if (oversizedFile) {
      setAttachmentError(`${oversizedFile.name} exceeds the 25 MiB file limit.`);
      return;
    }
    setAttachmentError("");
    void formik.setFieldValue("attachments", combined);
  };

  return (
    <div className='nova-proposal-card'>

      <div className="nova-proposal-intro">
        <span className="nova-proposal-eyebrow">YOUR APPLICATION</span>
        <h2>Make your proposal stand out</h2>
        <p>Tell the client how you plan to deliver this project.</p>
      </div>

      <SectionTitle>Estimated project duration</SectionTitle>
      <p className='text-sm text-gray-500 mb-3'>Select one duration.</p>
      <section className='nova-proposal-duration mb-6'>
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-3'>
          {howLongOptions.map((option) => (
            <label key={option} className={`flex items-center gap-3 cursor-pointer rounded-xl border p-4 ${selectedOptions === option ? 'border-[#650b83] bg-[#faf3fd]' : 'border-gray-200 hover:border-[#650b83]'}`} >
              <input
                type='radio'
                name='selectedOptions'
                checked={selectedOptions === option}
                onChange={() => void formik.setFieldValue("selectedOptions", option)}
                className='accent-[#650b83] w-4 h-4'
              />
              <span className='text-gray-700 text-sm'>{option}</span>
            </label>
          ))}
        </div>
        {formik.touched.selectedOptions && formik.errors.selectedOptions && (
          <p className='mt-2 text-sm text-red-600' role='alert'>
            {formik.errors.selectedOptions}
          </p>
        )}
      </section>

      <SectionTitle>Your cover letter</SectionTitle>
      <section className='border border-gray-200 rounded-xl px-4 py-3 mb-2 focus-within:border-[#650b83]'>
        <textarea
          value={coverLetter}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          name='coverLetter'
          placeholder='Introduce yourself, explain your approach and highlight relevant experience...'
          rows={8}
          maxLength={10000}
          className='nova-proposal-editor w-full text-sm focus:outline-none'
        />
      </section>
      <div className='flex justify-between text-xs text-gray-500 mb-4'>
        {formik.touched.coverLetter && formik.errors.coverLetter ? (
          <span className='text-red-600' role='alert'>{formik.errors.coverLetter}</span>
        ) : <span />}
        <span>{coverLetter.length}/10000</span>
      </div>

      <section className='nova-proposal-attachments'>
        <SectionTitle>Attachments</SectionTitle>
        <p className='text-sm text-gray-700 mb-1'>
          Include relevant work samples. Avoid sharing sensitive personal information.
        </p>
        <p className='text-xs text-gray-500 mb-3'>
          Up to 10 files per submission, 25 MiB maximum per file.
        </p>
        {existingAttachments.length > 0 && (
          <div className='mb-3 text-sm text-gray-600'>
            <p>Previously attached files are retained:</p>
            <ul className='list-disc pl-5'>
              {existingAttachments.map((file) => (
                <li key={file.id}>{file.original_name}</li>
              ))}
            </ul>
          </div>
        )}
        <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); selectFiles(Array.from(e.dataTransfer.files)); }} className='nova-proposal-upload'>
          <CloudUpload size={30} strokeWidth={1.6} />
          <span className='text-[#650b83] font-medium text-sm'>Click to upload or drag files here</span>
          <input
            type='file'
            multiple
            onChange={handleFileChange}
            className='sr-only'
          />
        </label>
        {attachmentError && (
          <p className='mt-2 text-sm text-red-600' role='alert'>
            {attachmentError}
          </p>
        )}
        {attachments.length > 0 && (
          <ul className='mt-2 text-xs text-gray-600'>
            {attachments.map((file, index) => (
              <li key={`${file.name}-${index}`} className="flex items-center justify-between gap-3 rounded-lg border p-3"><div className="flex min-w-0 items-center gap-3"><FileText size={20} className="shrink-0 text-[#650b83]" /><div className="min-w-0"><p className="break-all font-medium">{file.name}</p><p className="text-xs opacity-70">{(file.size / 1024).toFixed(0)} KB</p></div></div><button type="button" className="text-[#650b83]" onClick={() => void formik.setFieldValue("attachments", attachments.filter((_, i) => i !== index))} aria-label={`Remove ${file.name}`}><X size={18} /></button></li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default FormSubmission;
