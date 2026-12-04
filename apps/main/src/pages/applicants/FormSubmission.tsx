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
    if (files.length > MAX_ATTACHMENTS) {
      setAttachmentError(`Upload no more than ${MAX_ATTACHMENTS} files at a time.`);
      return;
    }
    const oversizedFile = files.find((file) => file.size > MAX_FILE_BYTES);
    if (oversizedFile) {
      setAttachmentError(`${oversizedFile.name} exceeds the 25 MiB file limit.`);
      return;
    }
    setAttachmentError("");
    void formik.setFieldValue("attachments", files);
  };

  return (
    <div className='p-4 border border-input rounded-lg'>
      <SectionTitle>
        {job.position} at {job.company}
      </SectionTitle>
      <p className='text-gray-600 mb-6'>
        Share your proposed duration and explain how you would approach this job.
      </p>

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

      <SectionTitle>How long will this project take?</SectionTitle>
      <p className='text-sm text-gray-500 mb-3'>Select one duration.</p>
      <section className='border border-input rounded-lg p-4 mb-6'>
        <div className='flex flex-col gap-3'>
          {howLongOptions.map((option) => (
            <label key={option} className='flex items-center gap-2 cursor-pointer'>
              <input
                type='radio'
                name='selectedOptions'
                checked={selectedOptions === option}
                onChange={() => void formik.setFieldValue("selectedOptions", option)}
                className='accent-primary w-4 h-4'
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

      <SectionTitle>Cover Letter</SectionTitle>
      <section className='border border-input rounded px-3 py-2 mb-2'>
        <textarea
          value={coverLetter}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          name='coverLetter'
          placeholder='Write your cover letter here...'
          rows={8}
          maxLength={10000}
          className='w-full text-sm resize-none h-56 focus:outline-none'
        />
      </section>
      <div className='flex justify-between text-xs text-gray-500 mb-4'>
        {formik.touched.coverLetter && formik.errors.coverLetter ? (
          <span className='text-red-600' role='alert'>{formik.errors.coverLetter}</span>
        ) : <span />}
        <span>{coverLetter.length}/10000</span>
      </div>

      <section className='p-4 mb-6'>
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
        <label className='inline-flex border border-primary rounded-lg p-2.5 items-center gap-2 cursor-pointer'>
          <img
            src='/images/applicants/link.svg'
            alt=''
            className='w-5 h-5'
          />
          <span className='text-primary font-medium text-sm'>Attach files</span>
          <input
            type='file'
            multiple
            onChange={handleFileChange}
            className='hidden'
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
              <li key={`${file.name}-${index}`}>{file.name}</li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

export default FormSubmission;
