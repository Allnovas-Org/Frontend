import React from "react";
import EditModal from "../modals/EditsModal";
import { Formik, Form, Field, ErrorMessage } from "formik";
import { aboutMeSchema } from "./validation";

type AvailabilityType =
  | "Full-Time"
  | "Part-Time"
  | "Contract"
  | "Freelance"
  | "Not Available";

type AboutMeFormData = {
  bio: string;
  experience: string;
  primaryRole: string;
  shortBio: string;
  availability: AvailabilityType | "";
};

const AVAILABILITY_OPTIONS: AvailabilityType[] = [
  "Full-Time",
  "Part-Time",
  "Contract",
  "Freelance",
  "Not Available",
];

export const EditAboutModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  initialBio?: string;
  initialTitle?: string;
  initialShortBio?: string;
  initialExperience?: number;
  saveError?: string;
  onSave?: (values: AboutMeFormData) => Promise<void>;
}> = ({ isOpen, onClose, initialBio, initialTitle, initialShortBio, initialExperience = 0, saveError, onSave }) => {
  const CHARACTER_LIMIT = 1000;

  return (
    <Formik
      initialValues={{
        bio: initialBio || "",
        experience: String(initialExperience),
        primaryRole: initialTitle || "",
        shortBio: initialShortBio || "",
        availability: "",
      }}
      enableReinitialize
      validationSchema={aboutMeSchema}
      onSubmit={async (values, { setSubmitting }) => {
        try {
          if (onSave) await onSave({
            ...values,
            availability: values.availability as AvailabilityType | "",
          });
        } finally {
          setSubmitting(false);
        }
      }}
    >
      {({ values, isSubmitting }) => (
        <EditModal
          isOpen={isOpen}
          onClose={onClose}
          title='Edit About Me'
          subtitle='Tell clients who you are, what you do, and why they should hire you.'
          saveDisabled={isSubmitting}
          onSave={() =>
            document
              .getElementById("aboutMeForm")
              ?.dispatchEvent(
                new Event("submit", { cancelable: true, bubbles: true })
              )
          }
        >
          <Form id='aboutMeForm' className='space-y-6'>
            {saveError && <p role='alert' className='text-sm text-red-600'>{saveError}</p>}
            <div className='space-y-2'>
              <label className='text-sm font-semibold text-gray-700'>
                About Me
              </label>
              <div className='rounded-xl border border-gray-200 p-4 focus-within:ring-2 focus-within:ring-purple-500'>
                <Field
                  as='textarea'
                  name='bio'
                  className='h-48 w-full resize-none border-none text-sm text-gray-600 outline-none'
                  maxLength={CHARACTER_LIMIT}
                />
                <ErrorMessage
                  name='bio'
                  component='div'
                  className='text-xs text-red-500 mt-1'
                />
                <div className='mt-2 flex justify-between text-[10px] text-gray-400'>
                  <span>
                    {values.bio.length}/{CHARACTER_LIMIT} Character
                  </span>
                  <span>{CHARACTER_LIMIT - values.bio.length} Remaining</span>
                </div>
              </div>
            </div>

            <div className='space-y-2'>
              <label className='text-sm font-semibold text-gray-700' htmlFor='shortBio'>Short bio (up to 20 words)</label>
              <Field as='textarea' id='shortBio' name='shortBio' className='w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:ring-2 focus:ring-purple-500' />
              <ErrorMessage name='shortBio' component='div' className='text-xs text-red-500 mt-1' />
            </div>

            <div className='space-y-4'>
              <h3 className='text-lg font-bold text-gray-900'>Quick Info</h3>
              <p className='text-xs text-gray-500'>
                Help Client find you faster with key details.
              </p>

              <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                {/* Experience Dropdown */}
                <div className='space-y-1.5'>
                  <label className='text-sm font-medium text-gray-700'>
                    Year of experience
                  </label>
                  <Field
                    as='select'
                    name='experience'
                    className='w-full rounded-lg border border-gray-300 p-2.5 text-sm text-gray-500 focus:ring-2 focus:ring-purple-500'
                  >
                    {Array.from({ length: 71 }, (_, years) => (
                      <option key={years} value={years}>
                        {years} {years === 1 ? "year" : "years"}
                      </option>
                    ))}
                    {initialExperience > 70 && <option value={initialExperience}>{initialExperience} years</option>}
                  </Field>
                  <ErrorMessage
                    name='experience'
                    component='div'
                    className='text-xs text-red-500 mt-1'
                  />
                </div>

                <div className='space-y-1.5'>
                  <label className='text-sm font-medium text-gray-700'>
                    Primary Role
                  </label>
                  <Field
                    type='text'
                    name='primaryRole'
                    placeholder='Select role'
                    className='w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:ring-2 focus:ring-purple-500'
                  />
                  <ErrorMessage
                    name='primaryRole'
                    component='div'
                    className='text-xs text-red-500 mt-1'
                  />
                </div>

                <div className='space-y-1.5'>
                  <label className='text-sm font-medium text-gray-700'>
                    Availability
                  </label>
                  <Field
                    as='select'
                    name='availability'
                    disabled
                    className='w-full rounded-lg border border-gray-300 p-2.5 text-sm text-gray-500 focus:ring-2 focus:ring-purple-500'
                  >
                    <option value=''>Select time</option>
                    {AVAILABILITY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </Field>
                  <ErrorMessage
                    name='availability'
                    component='div'
                    className='text-xs text-red-500 mt-1'
                  />
                </div>
              </div>
            </div>
          </Form>
        </EditModal>
      )}
    </Formik>
  );
};
