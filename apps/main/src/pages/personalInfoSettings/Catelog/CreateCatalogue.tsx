import "./service-editor.css";
import { ContentSkeleton } from "../../../components/loading/Loading";
import React, { useEffect, useRef, useState } from "react";
import BasicInfo from "./steps/BasicInfo";
import PricingTable from "./steps/PricingTable";
import DescriptionFAQ from "./steps/DescriptionFAQ";
import Requirements from "./steps/Requirements";
import PublishStatus from "./steps/PublishStatus";
import Gallery from "./steps/Gallery";
import { Formik, Form, useFormikContext, type FormikHelpers } from "formik";
import * as Yup from "yup";
import { useQueryClient } from "@tanstack/react-query";
import { getApiErrorMessage } from "../../../utils/apiError";
import { useAuthStore } from "../../../store/useAuthStore";
import { getCatalogueImage, saveCatalogue, setCataloguePublished, type CatalogueService, type SavedCatalogueService } from "../../../services/catalogue.service";

const STEPS = [
  { id: "basic", label: "Overview" },
  { id: "pricing", label: "Pricing" },
  { id: "description", label: "Description & FAQ" },
  { id: "requirements", label: "Requirements" },
  { id: "gallery", label: "Gallery" },
  { id: "publish", label: "Review & publish" },
];

interface CreateCatalogueProps {
  onClose?: () => void;
  onSaved?: (published: boolean) => void;
  initialService?: CatalogueService | null;
}

export interface PricingTier {
  tier: string;
  price: string;
  deliveryTime: string;
  features: string[];
}
export interface Faq {
  q: string;
  a: string;
}
export interface RequirementSpecific {
  label: string;
  required: boolean;
}
export interface RequirementsForm {
  general: string;
  specific: RequirementSpecific[];
  files: boolean[];
  additional: string;
}
export interface UploadedFile {
  id: string;
  file: File | null;
  preview: string;
}

export interface CatalogueFormValues {
  title: string;
  category: string;
  professionalCategory: number | null;
  professionalSubcategory: number | null;
  summary: string;
  pricing: PricingTier[];
  description: string;
  faqs: Faq[];
  requirements: RequirementsForm;
  gallery: UploadedFile[];
  process: string;
}

const initialValues: CatalogueFormValues = {
  title: "",
  category: "",
  professionalCategory: null,
  professionalSubcategory: null,
  summary: "",
  pricing: [
    { tier: "Basic", price: "", deliveryTime: "", features: [] },
  ],
  description: "",
  faqs: [],
  requirements: {
    general: "",
    specific: [],
    files: [false, false, false],
    additional: "",
  },
  process: "",
  gallery: [],
};

const catalogueSchema = Yup.object().shape({
  title: Yup.string().trim().max(150).required("Title is required"),
  category: Yup.string().required("Category is required"),
  summary: Yup.string().trim().max(1000).required("Service summary is required"),
  pricing: Yup.array().of(
    Yup.object().shape({
      tier: Yup.string().required(),
      price: Yup.string().trim()
        .matches(/^\d+(\.\d{1,2})?$/, "Enter a valid USD amount")
        .test("positive", "Price must be greater than zero",
          value => Boolean(value) && Number(value) > 0 && Number.isFinite(Number(value)))
        .required("Price is required"),
      deliveryTime: Yup.string()
        .required("Delivery time is required")
        .matches(/^[1-9][0-9]* (day|days)$/, "Select a valid delivery timeline")
        .test("duration", "Delivery must be between 1 and 365 days",
          value => Boolean(value) && parseInt(value || "", 10) <= 365),
      features: Yup.array()
        .of(Yup.string().trim().required("Describe this deliverable").max(150))
        .min(1, "Add at least one deliverable")
        .max(10)
        .required(),
    })
  ),
  description: Yup.string().trim().max(10000).required("Description is required"),
  process: Yup.string().max(5000),
  faqs: Yup.array().of(
    Yup.object().shape({
      q: Yup.string().trim().max(500).required("Question required"),
      a: Yup.string().trim().max(2000).required("Answer required"),
    })
  ),
  gallery: Yup.array()
    .of(
      Yup.object().shape({
        id: Yup.string().required(),
        preview: Yup.string().required(),
      })
    )
    .min(1, "At least one image is required"),
  requirements: Yup.object().shape({
    general: Yup.string().trim().max(3000).required("General instruction required"),
    specific: Yup.array().of(
      Yup.object().shape({
        label: Yup.string().trim().max(250).required("Label required"),
        required: Yup.boolean(),
      })
    ),
    files: Yup.array().of(Yup.boolean()),
    additional: Yup.string().max(3000),
  }),
});

function getStepCompletion(
  values: CatalogueFormValues,
  errors: Partial<Record<keyof CatalogueFormValues, unknown>>
): Record<string, boolean> {
  // Helper type guards
  function isRequirementsError(
    obj: unknown
  ): obj is { general?: unknown; specific?: unknown } {
    return (
      typeof obj === "object" &&
      obj !== null &&
      ("general" in obj || "specific" in obj)
    );
  }
  function isFaqError(obj: unknown): obj is { q?: unknown; a?: unknown } {
    return (
      typeof obj === "object" && obj !== null && ("q" in obj || "a" in obj)
    );
  }
  function isPricingError(
    obj: unknown
  ): obj is { price?: unknown; deliveryTime?: unknown } {
    return (
      typeof obj === "object" &&
      obj !== null &&
      ("price" in obj || "deliveryTime" in obj)
    );
  }

  return {
    basic:
      !!values.title.trim() &&
      !!values.category.trim() &&
      !!values.summary.trim() &&
      !errors.title &&
      !errors.category &&
      !errors.summary,
    pricing:
      Array.isArray(values.pricing) &&
      values.pricing.length >= 1 &&
      values.pricing.length <= 3 &&
      !errors.pricing &&
      values.pricing.every(
        (tier, i) =>
          !!tier.tier &&
          !!tier.price &&
          !!tier.deliveryTime &&
          !(
            errors.pricing &&
            Array.isArray(errors.pricing) &&
            errors.pricing[i] &&
            isPricingError(errors.pricing[i]) &&
            errors.pricing[i].price
          ) &&
          !(
            errors.pricing &&
            Array.isArray(errors.pricing) &&
            errors.pricing[i] &&
            isPricingError(errors.pricing[i]) &&
            errors.pricing[i].deliveryTime
          )
      ),
    description:
      !!values.description &&
      Array.isArray(values.faqs) &&
      values.faqs.every(
        (faq, i) =>
          !!faq.q &&
          !!faq.a &&
          !(
            errors.faqs &&
            Array.isArray(errors.faqs) &&
            errors.faqs[i] &&
            isFaqError(errors.faqs[i]) &&
            errors.faqs[i].q
          ) &&
          !(
            errors.faqs &&
            Array.isArray(errors.faqs) &&
            errors.faqs[i] &&
            isFaqError(errors.faqs[i]) &&
            errors.faqs[i].a
          )
      ) &&
      !errors.description,
    requirements:
      !!values.requirements &&
      !!values.requirements.general &&
      Array.isArray(values.requirements.specific) &&
      values.requirements.specific.every((req) => !!req.label) &&
      !(
        errors.requirements &&
        isRequirementsError(errors.requirements) &&
        errors.requirements.general
      ) &&
      !(
        errors.requirements &&
        isRequirementsError(errors.requirements) &&
        Array.isArray(errors.requirements.specific) &&
        errors.requirements.specific.some(
          (e: unknown) =>
            typeof e === "object" &&
            e !== null &&
            "label" in e &&
            (e as { label?: unknown }).label
        )
      ),
    gallery:
      Array.isArray(values.gallery) &&
      values.gallery.length > 0 &&
      !errors.gallery,
  };
}

const PreviewCleanup = () => {
  const { values } = useFormikContext<CatalogueFormValues>();
  const urls = useRef(new Set<string>());
  values.gallery.forEach((image) => { if (image.preview.startsWith("blob:")) urls.current.add(image.preview); });
  useEffect(() => {
    const saved = urls.current;
    return () => { saved.forEach((url) => URL.revokeObjectURL(url)); };
  }, []);
  return null;
};

export const CreateCatalogue: React.FC<CreateCatalogueProps> = ({ onClose, onSaved, initialService }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [service, setService] = useState(initialService || null);
  const [existingImages, setExistingImages] = useState<UploadedFile[] | null>(initialService?.image_ids.length ? null : []);
  const [loadError, setLoadError] = useState("");
  const [saveError, setSaveError] = useState("");
  const saving = useRef(false);
  const userId = useAuthStore((state) => state.user?.id);
  const queryClient = useQueryClient();

  useEffect(() => {
    if (!initialService?.image_ids.length) return;
    let active = true;
    const urls: string[] = [];
    Promise.all(initialService.image_ids.map((id) => getCatalogueImage(initialService.id, id)))
      .then((blobs) => {
        if (!active) return;
        const loaded = blobs.map((blob, index) => {
          const preview = URL.createObjectURL(blob);
          urls.push(preview);
          return { id: initialService.image_ids[index], file: null, preview };
        });
        setExistingImages(loaded);
      })
      .catch((error: unknown) => { if (active) setLoadError(getApiErrorMessage(error, "Could not load catalogue images.")); });
    return () => { active = false; urls.forEach((url) => URL.revokeObjectURL(url)); };
  }, [initialService]);

  if (loadError) return <p role='alert'>{loadError} <button type='button' onClick={onClose}>Back</button></p>;
  if (!existingImages) return <ContentSkeleton variant="form" label="Loading catalogue..."/>;

  const formInitial = initialService ? {
    title: initialService.title,
    category: initialService.category,
    professionalCategory: initialService.professional_category ?? null,
    professionalSubcategory: initialService.professional_subcategory ?? null,
    summary: initialService.summary,
    pricing: initialService.pricing.length
      ? initialService.pricing
      : initialValues.pricing,
    description: initialService.description,
    faqs: initialService.faqs,
    requirements: Object.keys(initialService.requirements).length ? initialService.requirements : initialValues.requirements,
    process: initialService.process,
    gallery: existingImages,
  } : initialValues;

  const persist = async (values: CatalogueFormValues, helpers: FormikHelpers<CatalogueFormValues>, publish: boolean) => {
    if (saving.current) return;
    saving.current = true;
    setSaveError("");
    const data = new FormData();
    for (const field of ["title", "category", "summary", "description", "process"] as const) data.append(field, values[field]);
    data.append("professional_category", values.professionalCategory?.toString() ?? "");
    data.append("professional_subcategory", values.professionalSubcategory?.toString() ?? "");
    data.append("pricing", JSON.stringify(values.pricing.map(tier => ({
      ...tier,
      price: tier.price.trim(),
      features: tier.features.map(feature => feature.trim()).filter(Boolean),
    }))));
    data.append("faqs", JSON.stringify(values.faqs));
    data.append("requirements", JSON.stringify({ ...values.requirements, files: [false, false, false] }));
    const retained = values.gallery.filter((image) => !image.file).map((image) => image.id);
    data.append("retained_image_ids", JSON.stringify(retained));
    values.gallery.forEach((image) => { if (image.file) data.append("gallery", image.file); });
    let saved: SavedCatalogueService | undefined;
    try {
      saved = await saveCatalogue(data, service?.id);
      setService(saved);
      const newIds = saved.uploaded_image_ids;
      if (newIds.length !== values.gallery.filter((image) => image.file).length) {
        setLoadError("The catalogue was saved, but its images could not be matched. Reopen it before making further changes.");
        await queryClient.invalidateQueries({ queryKey: ["catalogue", userId] });
        return;
      }
      let nextId = 0;
      helpers.setValues({ ...values, gallery: values.gallery.map((image) =>
        image.file ? { ...image, id: newIds[nextId++], file: null } : image) });
      await queryClient.invalidateQueries({ queryKey: ["catalogue", userId] });
      if (publish) await setCataloguePublished(saved.id, true);
      await queryClient.invalidateQueries({ queryKey: ["catalogue", userId] });
      onSaved?.(publish || saved.published);
      onClose?.();
    } catch (error) {
      setSaveError(`${saved && publish ? "The draft was saved, but publishing failed. " : ""}${getApiErrorMessage(error, "Could not save your catalogue.")}`);
    } finally { saving.current = false; helpers.setSubmitting(false); }
  };

  return (
    <Formik<CatalogueFormValues>
      initialValues={formInitial}
      validationSchema={catalogueSchema}
      validateOnMount
      onSubmit={(values, helpers) => persist(values, helpers, true)}
    >
      {(helpers) => {
        const { values, errors, isValid, isSubmitting } = helpers;
        const completion = getStepCompletion(values, errors);
        const completedCount = Object.values(completion).filter(Boolean).length;
        const totalCount = Object.keys(completion).length;
        const percent = Math.round((completedCount / totalCount) * 100);

        const handleSaveDraft = () => {
          if (isSubmitting) return;
          helpers.setSubmitting(true);
          void persist(values, helpers, false);
        };

        return (
          <Form className='nova-service-editor max-w-6xl mx-auto p-4 sm:p-8 bg-white min-h-screen relative'>
            <PreviewCleanup />
            {/* Back Arrow */}
            {onClose && (
              <button
                type='button'
                className='absolute top-6 right-6 text-gray-500 hover:text-gray-800 text-2xl'
                onClick={onClose}
                disabled={isSubmitting}
                aria-label='Back'
              >
                &#8592;
              </button>
            )}
            <header className='mb-8'>
              <h1 className='text-2xl font-bold text-gray-900'>
                {initialService ? "Edit your service" : "Create a service"}
              </h1>
              <p className='text-sm text-gray-500'>
                Package your expertise into a service that clients can request.
              </p>
            </header>

            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-purple-100 p-4">
              <div>
                <p className="text-sm font-medium">
                  Step {currentStep + 1} of {STEPS.length}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {percent}% of service information completed
                </p>
              </div>
              <button type="button"
                disabled={isSubmitting}
                onClick={handleSaveDraft}
                className="rounded-lg border border-purple-200 px-4 py-2 text-sm font-medium text-[#650b83] disabled:opacity-50">
                {service?.published ? "Save changes" : "Save draft"}
              </button>
            </div>

            {/* Navigation Tabs */}
            <nav className='flex border-b border-gray-200 mb-8 overflow-x-auto'>
              {STEPS.map((step, index) => (
                <button
                  type='button'
                  key={step.id}
                  disabled={isSubmitting}
                  aria-current={index === currentStep ? "step" : undefined}
                  onClick={() => setCurrentStep(index)}
                  className={`px-6 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                    index === currentStep
                      ? "border-[#650b83] text-[#650b83]"
                      : "border-transparent text-gray-400 hover:text-gray-600"
                  }`}
                >
                  {step.label}
                  {completion[step.id as keyof typeof completion] !==
                    undefined && (
                    <span
                      className={`ml-2 text-xs ${
                        completion[step.id as keyof typeof completion]
                          ? "text-green-500"
                          : "text-gray-300"
                      }`}
                    >
                      ●
                    </span>
                  )}
                </button>
              ))}
            </nav>

            <main className='min-h-[500px]'>
              {currentStep === 0 && <BasicInfo />}
              {currentStep === 1 && <PricingTable />}
              {currentStep === 2 && <DescriptionFAQ />}
              {currentStep === 3 && <Requirements />}
              {currentStep === 4 && <Gallery />}
              {currentStep === 5 && (
                <PublishStatus
                  percent={percent}
                  completion={completion}
                  onSaveDraft={handleSaveDraft}
                  onEditSection={setCurrentStep}
                />
              )}
            </main>
            {saveError && <p role='alert' className='text-sm text-red-600'>{saveError}</p>}

            <footer className='mt-12 flex justify-between items-center pt-6'>
              <button
                type='button'
                disabled={currentStep === 0 || isSubmitting}
                onClick={() => setCurrentStep((prev) => prev - 1)}
                className='px-6 py-2 border rounded-lg text-sm font-medium disabled:opacity-30'
              >
                ← Previous
              </button>
              {currentStep === 5 ? (
                <div className='flex gap-4'>
                  {/* <button
                    type='button'
                    onClick={handleSaveDraft}
                    className='px-8 py-2 border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-100'
                  >
                    Save as Draft
                  </button> */}
                  <button
                    type='submit'
                    disabled={
                      !isValid ||
                      !Object.values(completion).every(Boolean) ||
                      isSubmitting
                    }
                    className='px-8 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 disabled:opacity-50'
                  >
                    {isSubmitting ? "Publishing..." : "Publish"}
                  </button>
                </div>
              ) : (
                <button
                  type='button'
                  disabled={isSubmitting}
                  onClick={() => setCurrentStep((prev) => prev + 1)}
                  className='px-8 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary'
                >
                  Next →
                </button>
              )}
            </footer>
          </Form>
        );
      }}
    </Formik>
  );
};

export default CreateCatalogue;
