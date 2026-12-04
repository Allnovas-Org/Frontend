import React, { useState } from "react";
import { Formik, Form, FieldArray } from "formik";
import * as Yup from "yup";
import { ArrowRight } from "lucide-react";
import ProfileModal from "../modals/PersonalInfoEditModal";
import StepTracker from "./StepTracker";
import { Step } from "../../../types";
import DetailsStep from "./steps/DetailsStep";
import TagsStep from "./steps/TagsStep";
import ImagesStep from "./steps/ImagesStep";
import ReviewStep from "./steps/ReviewStep";
import type { FormikErrors } from "formik";

const DetailsSchema = Yup.object().shape({
  title: Yup.string().required("Project title is required"),
  description: Yup.string()
    .max(500, "Max 500 characters")
    .required("Project description is required"),
  startMonth: Yup.string().required("Start month is required"),
  startYear: Yup.string().required("Start year is required"),
  endMonth: Yup.string().required("End month is required"),
  endYear: Yup.string().required("End year is required"),
  link: Yup.string().url("Enter a valid http or https URL").matches(/^https?:\/\//i, { message: "Use an http or https URL", excludeEmptyString: true }),
});

const TagsSchema = Yup.object().shape({
  tags: Yup.array()
    .of(Yup.string().required())
    .min(1, "At least one tag required"),
});

const ImagesSchema = Yup.object().shape({
  images: Yup.array().of(
    Yup.object().shape({
      title: Yup.string().when(["file", "existing"], {
        is: (file: File | null, existing: boolean) => Boolean(file || existing),
        then: (schema) => schema.required("Image title is required"),
      }),
    })
  ),
});

const steps: Step[] = [
  { id: 1, label: "Details" },
  { id: 2, label: "Tags" },
  { id: 3, label: "Images" },
  { id: 4, label: "Review" },
];

const initialValues = {
  title: "",
  description: "",
  startMonth: "",
  startYear: "",
  endMonth: "",
  endYear: "",
  link: "",
  tags: [] as string[],
  images: [
    { title: "", file: null as File | null, existing: false, removed: false },
    { title: "", file: null as File | null, existing: false, removed: false },
  ],
};

export interface ProjectImage {
  title: string;
  file: File | null;
  existing: boolean;
  removed: boolean;
}

export interface ProjectFormValues {
  title: string;
  description: string;
  startMonth: string;
  startYear: string;
  endMonth: string;
  endYear: string;
  link: string;
  tags: string[];
  images: ProjectImage[];
}

type ProjectModalStepsProps = {
  open: boolean;
  onClose: () => void;
  onSave: (values: ProjectFormValues) => Promise<boolean>;
  initial?: ProjectFormValues;
  saveError?: string;
};

const ProjectModalSteps: React.FC<ProjectModalStepsProps> = ({
  open,
  onClose,
  onSave,
  initial = initialValues,
  saveError,
}) => {
  const [step, setStep] = useState(0);
  const uploading = [false, false];
  const uploadProgress = [0, 0];

  interface HandleFileUploadParams {
    file: File;
    idx: number;
    setFieldValue: (
      field: string,
      value: unknown,
      shouldValidate?: boolean
    ) => void;
  }

  const handleFileUpload = (
    file: HandleFileUploadParams["file"],
    idx: HandleFileUploadParams["idx"],
    setFieldValue: HandleFileUploadParams["setFieldValue"]
  ): void => {
    setFieldValue(`images[${idx}].file`, file);
    setFieldValue(`images[${idx}].removed`, false);
  };

  interface HandleCancelUploadParams {
    idx: number;
    setFieldValue: (
      field: string,
      value: unknown,
      shouldValidate?: boolean
    ) => void;
  }

  const handleCancelUpload = (
    idx: HandleCancelUploadParams["idx"],
    setFieldValue: HandleCancelUploadParams["setFieldValue"]
  ): void => {
    setFieldValue(`images[${idx}].file`, null);
    setFieldValue(`images[${idx}].existing`, false);
    setFieldValue(`images[${idx}].removed`, true);
  };

  const getValidationSchema = () => {
    if (step === 0) return DetailsSchema;
    if (step === 1) return TagsSchema;
    if (step === 2) return ImagesSchema;
    return null;
  };

  return (
    <ProfileModal
      open={open}
      onClose={onClose}
      title={`STEP ${step + 1} OF 4`}
      subtitle=''
    >
      <div className='mb-4'>
        <StepTracker steps={steps} currentStep={step + 1} />
      </div>
      <Formik<ProjectFormValues>
        initialValues={initial}
        validationSchema={getValidationSchema()}
        validateOnChange={false}
        validateOnBlur={false}
        onSubmit={async (values) => {
          if (step < 3) {
            setStep(step + 1);
          } else {
            if (await onSave(values)) onClose();
          }
        }}
      >
        {({ values, errors, setFieldValue, handleSubmit, isSubmitting }) => (
          <Form onSubmit={handleSubmit}>
            {step === 0 && <DetailsStep values={values} errors={errors} />}
            {step === 1 && (
              <FieldArray name='tags'>
                {({ push, remove }) => (
                  <TagsStep
                    values={values}
                    errors={{
                      tags: Array.isArray(errors.tags)
                        ? errors.tags.join(", ")
                        : (errors.tags as string | undefined),
                    }}
                    push={push}
                    remove={remove}
                  />
                )}
              </FieldArray>
            )}
            {step === 2 && (
              <ImagesStep
                values={values}
                errors={{
                  images: Array.isArray(errors.images)
                    ? errors.images.filter(
                        (e): e is FormikErrors<ProjectImage> =>
                          typeof e === "object" && e !== null
                      )
                    : [],
                }}
                uploading={uploading}
                uploadProgress={uploadProgress}
                handleFileUpload={handleFileUpload}
                handleCancelUpload={handleCancelUpload}
                setFieldValue={setFieldValue}
              />
            )}
            {step === 3 && (
              <ReviewStep
                values={{
                  ...values,
                  images: values.images.filter(
                    (img): img is ProjectImage & { file: File } => !!img.file
                  ),
                }}
              />
            )}
            {saveError && <p role='alert' className='text-sm text-red-600'>{saveError}</p>}
            <div className='flex justify-end gap-2 mt-8'>
              {step > 0 && (
                <button
                  type='button'
                  className='bg-gray-200 text-gray-700 px-4 py-2 rounded font-medium hover:bg-gray-300 transition'
                  onClick={() => setStep(step - 1)}
                >
                  Back
                </button>
              )}
              {step < 3 ? (
                <button
                  type='submit'
                  disabled={isSubmitting}
                  className='bg-primary text-white px-4 py-2 rounded font-medium flex items-center hover:bg-primary/90 transition'
                >
                  Continue <ArrowRight className='w-4 h-4 ml-1' />
                </button>
              ) : (
                <button
                  type='submit'
                  disabled={isSubmitting}
                  className='bg-primary text-white px-4 py-2 rounded font-medium flex items-center hover:bg-primary/90 transition'
                >
                  {isSubmitting ? "Saving..." : "Save"} <ArrowRight className='w-4 h-4 ml-1' />
                </button>
              )}
            </div>
          </Form>
        )}
      </Formik>
    </ProfileModal>
  );
};

export default ProjectModalSteps;
