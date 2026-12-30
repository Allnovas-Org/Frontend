import "./service-editor.css";
import { ArrowLeft, ArrowRight, Check, Save, Layers3, ShieldCheck } from "lucide-react";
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

function catalogueError(error: unknown): string {
  const response = (error as {
    response?: { data?: unknown };
  })?.response?.data;

  const messages: string[] = [];
  function collect(value: unknown, path = "") {
    if (typeof value === "string") {
      messages.push(path ? `${path}: ${value}` : value);
    } else if (Array.isArray(value)) {
      value.forEach(item => collect(item, path));
    } else if (value && typeof value === "object") {
      Object.entries(value).forEach(([key, item]) =>
        collect(item, key === "detail" || key === "non_field_errors"
          ? path : key.replace(/_/g, " "))
      );
    }
  }
  collect(response);
  return messages.length
    ? [...new Set(messages)].slice(0, 8).join("\\n")
    : getApiErrorMessage(error, "Could not save your catalogue.");
}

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
        .matches(/^\d{1,10}(\.\d{1,2})?$/, "Enter a valid USD amount")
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
      !!values.description.trim() && !errors.process && !errors.faqs &&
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
      !!values.requirements.general.trim() && !errors.requirements &&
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
    document.querySelector(".nova-service-editor")
      ?.scrollIntoView({ block: "start", behavior: "instant" });
  }, [currentStep]);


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
      setSaveError(`${saved && publish ? "The draft was saved, but publishing failed. " : ""}${catalogueError(error)}`);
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
          <Form className='nova-service-editor'>
            <PreviewCleanup />
            <header className="nova-editor-hero">
              <div className="nova-editor-hero-content">
                {onClose && (
                  <button type="button" onClick={onClose}
                    disabled={isSubmitting} className="nova-editor-back">
                    <ArrowLeft size={16}/> Back to catalogue
                  </button>
                )}
                <div className="nova-editor-eyebrow">
                  <Layers3 size={15}/> SERVICE WORKSPACE
                </div>
                <h1>{initialService ? "Edit your service" : "Create your service"}</h1>
                <p>Turn your expertise into a professional offering.</p>
              </div>
              <div className="nova-editor-progress">
                <div className="nova-editor-progress-label">
                  <span>Service readiness</span>
                  <strong>{percent}%</strong>
                </div>
                <div className="nova-editor-track">
                  <span style={{width: `${percent}%`}}/>
                </div>
                <p>Step {currentStep + 1} of {STEPS.length}</p>
                <button type="button" disabled={isSubmitting}
                  onClick={handleSaveDraft} className="nova-editor-draft">
                  <Save size={16}/>
                  {service?.published ? "Save changes" : "Save draft"}
                </button>
              </div>
            </header>

            <div className="nova-editor-layout">
              <aside className="nova-editor-sidebar">
                <p className="nova-editor-sidebar-label">SERVICE SETUP</p>
                <nav aria-label="Service setup">
                  {STEPS.map((step, index) => (
                    <button type="button" key={step.id}
                      disabled={isSubmitting}
                      aria-current={index === currentStep ? "step" : undefined}
                      onClick={() => setCurrentStep(index)}
                      className={`nova-editor-step ${index === currentStep ? "is-active" : ""}`}>
                      <span className={`nova-editor-step-number ${completion[step.id] ? "is-complete" : ""}`}>
                        {completion[step.id] ? <Check size={16}/> : index + 1}
                      </span>
                      <span>{step.label}</span>
                    </button>
                  ))}
                </nav>
                <div className="nova-editor-tip">
                  <ShieldCheck size={21}/>
                  <strong>Build client confidence</strong>
                  <p>Clear deliverables, realistic timelines and relevant work samples help clients choose your service.</p>
                </div>
              </aside>
              <div className="nova-editor-panel">
                <div className="nova-editor-section-label">
                  STEP {String(currentStep + 1).padStart(2, "0")} / 06
                </div>
                <main className="nova-editor-content">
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

                {saveError && (
                  <div role="alert" className="nova-editor-error">
                    <strong>Unable to complete your request</strong>
                    <p>{saveError}</p>
                  </div>
                )}

                <footer className="nova-editor-footer">
                  <button type="button"
                    disabled={currentStep === 0 || isSubmitting}
                    onClick={() => setCurrentStep(prev => prev - 1)}
                    className="nova-editor-secondary">
                    <ArrowLeft size={17}/> Previous
                  </button>
                  <span className="nova-editor-footer-count">
                    {currentStep + 1} of {STEPS.length}
                  </span>
                  {currentStep === 5 ? (
                    <button type="submit"
                      disabled={!isValid || !Object.values(completion).every(Boolean) || isSubmitting}
                      className="nova-editor-primary">
                      {isSubmitting ? "Publishing..." : "Publish service"}
                      <ArrowRight size={17}/>
                    </button>
                  ) : (
                    <button type="button" disabled={isSubmitting}
                      onClick={() => setCurrentStep(prev => prev + 1)}
                      className="nova-editor-primary">
                      Continue <ArrowRight size={17}/>
                    </button>
                  )}
                </footer>
              </div>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
};

export default CreateCatalogue;
