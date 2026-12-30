import AllnovaPremiumSelect from "../../../../../shared/ui/PremiumSelect";
import ProjectDocuments from "./ProjectDocuments";
import ProjectPostingProgress from "./ProjectPostingProgress";
import { projectPostingSteps, firstInvalidProjectStep } from "./projectPostingSteps";
import ProjectPostingReview from "./ProjectPostingReview";
import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useEffect, useRef, useState } from "react";
import { useFormik, yupToFormErrors } from "formik";
import { ValidationError } from "yup";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Plus, Minus, Bookmark } from "lucide-react";
import { draftJobSchema, formValues, openJobEditSchema, postJobSchema, type PostJobFormValues } from "./postJobSchema";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
  getOwnedEditableJob, getReusableClientJob,
} from "../../services/client-jobs.service";
import { useAuthStore } from "../../store/useAuthStore";
import { getRetryAfterSeconds, hasRetryAfter } from "../../utils/apiError";
import { getJobErrorMessage } from "./jobError";
import { invalidateClientJobQueries } from "./jobCache";
import { submitJob } from "./jobSubmission";
import { useTaxonomy } from "../../hooks/useTaxonomy";

const FieldError = ({ error }: { error?: string }) => {
  if (!error) return null;

  return <p className='mt-1 text-xs text-primary'>{error}</p>;
};

const emptyValues: PostJobFormValues = {
  title: "",
  description: "",
  responsibilities: "",
  expectedDeliverables: "",
  screeningQuestions: "",
  targetDeliveryDate: "",
  category: "",
  freelancers: 1,
  budgetType: "",
  duration: "",
  totalBudget: "",
  skills: [],
  experienceLevel: "",
};

const PostJob = () => {
  const { jobId } = useParams();
  const [searchParams] = useSearchParams();
  const reuseId = jobId ? null : searchParams.get("reuse");
  const sourceId = jobId || reuseId;
  const navigate = useNavigate();
  const userId = useAuthStore((state) => state.user?.id);
  const taxonomy = useTaxonomy();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const [skillInput, setSkillInput] = useState("");

  useEffect(() => {
    setStep(0);
    setSkillInput("");
  }, [sourceId]);

  useEffect(() => {
    stepHeading.current?.focus();
  }, [step]);
  const [busy, setBusy] = useState(false);
  const [uncertain, setUncertain] = useState(false);
  const [retryUntil, setRetryUntil] = useState<number | null>(null);
  const [retryRemaining, setRetryRemaining] = useState(0);
  const busyRef = useRef(false);
  const source = useQuery({
    queryKey: [jobId ? "client-job-draft" : "client-job-reuse", userId, sourceId],
    queryFn: () => {
      if (!sourceId) throw new Error("A job ID is required.");
      return jobId ? getOwnedEditableJob(sourceId) : getReusableClientJob(sourceId);
    },
    enabled: Boolean(userId && sourceId),
    staleTime: 60_000,
    retry: false,
    retryOnMount: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  useEffect(() => {
    if (retryUntil === null || retryUntil === Infinity) return;
    const update = () => setRetryRemaining(Math.max(0, Math.ceil((retryUntil - Date.now()) / 1000)));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, [retryUntil]);
  const retryBlocked = retryUntil === Infinity || (retryUntil !== null && Date.now() < retryUntil);

  const addSkill = (skill: string) => {
    if (!skill.trim()) return;
    const trimmed = skill.trim();
    if (formik.values.skills.includes(trimmed)) return;
    formik.setFieldValue("skills", [...formik.values.skills, trimmed]);
  };

  const removeSkill = (skill: string) => {
    formik.setFieldValue(
      "skills",
      formik.values.skills.filter((s) => s !== skill),
    );
  };

  const formik = useFormik<PostJobFormValues>({
    enableReinitialize: true,
    initialValues: source.data ? formValues(source.data) : emptyValues,
    validationSchema: jobId && source.data?.status === "open" ? openJobEditSchema : postJobSchema,
    onSubmit: async (values) => { await saveJob(values, "publish"); },
  });

  const handleWizardSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    if (busyRef.current || formik.isSubmitting || retryBlocked || uncertain) return;

    if (step === 3 && skillInput.trim()) {
      formik.setFieldError("skills", "Press Enter to add the pending skill.");
      void formik.setFieldTouched("skills", true, false);
      return;
    }

    const errors = await formik.validateForm();

    const fields = step === 4
      ? projectPostingSteps.flatMap(item => item.fields)
      : projectPostingSteps[step].fields;

    const touched = { ...formik.touched };
    for (const field of fields) {
      touched[field] = true;
    }
    await formik.setTouched(touched, false);

    if (step < 4) {
      if (fields.some(field => Boolean(errors[field]))) return;
      setStep(current => Math.min(4, current + 1));
      return;
    }

    const invalidStep = firstInvalidProjectStep(errors);
    if (invalidStep !== null) {
      setStep(invalidStep);
      return;
    }

    await formik.submitForm();
  };

  const saveJob = async (values: PostJobFormValues, action: "draft" | "publish") => {
    if (busyRef.current || retryBlocked || uncertain) return;
    if (skillInput.trim()) {
      formik.setFieldError("skills", "Press Enter to add the pending skill.");
      formik.setFieldTouched("skills", true, false);
      setStep(3);
      return;
    }
    busyRef.current = true;
    setBusy(true);
    formik.setStatus(undefined);
    let writeMayHaveSucceeded = false;
    try {
      if (sourceId && !source.data) throw new Error("The job could not be loaded.");
      if (action === "draft") {
        await draftJobSchema.validate(values, { abortEarly: false });
      }
      const currency = source.data?.currency || "USD";
      const result = await submitJob({
        id: jobId, sourceStatus: source.data?.status, values, currency, action,
        onUpdated: () => invalidateClientJobQueries(queryClient, userId, "none"),
        onPostStart: () => { writeMayHaveSucceeded = true; },
      });
      if (!result || !result.id || (jobId && result.id !== jobId) || result.status !== (action === "draft" ? "draft" : "open")) {
        setUncertain(true);
        throw new Error("The server response could not confirm the job status. Check Job History before trying again.");
      }
      await invalidateClientJobQueries(queryClient, userId, "active");
      if (jobId && source.data?.status === "open") {
        navigate("/clients/projects", { state: { jobNotice: "Changes saved." } });
      } else {
        navigate("/clients/profile", { state: { activeTab: "Job History", jobNotice: action === "draft" ? "Draft saved." : "Job posted successfully." } });
      }
    } catch (error) {
      if (error instanceof ValidationError) {
        const errors = yupToFormErrors<PostJobFormValues>(error);
        formik.setErrors(errors);
        const invalidStep = firstInvalidProjectStep(errors);
        if (invalidStep !== null) setStep(invalidStep);
        void formik.setTouched({ title: true, description: true, responsibilities: true, category: true, freelancers: true, budgetType: true, duration: true, totalBudget: true, skills: true, experienceLevel: true }, false);
      } else {
        const failure = error && typeof error === "object" ? error as { status?: number; data?: unknown } : {};
        if (failure.status === 429) setRetryUntil(hasRetryAfter(error) ? Date.now() + getRetryAfterSeconds(error) * 1000 : Infinity);
        const ambiguous = writeMayHaveSucceeded && (!failure.status || failure.status >= 500);
        if (ambiguous) setUncertain(true);
        const fieldMap: Record<string, keyof PostJobFormValues> = {
          title: "title", description: "description", responsibilities: "responsibilities", category: "category", skills: "skills",
          freelancers_needed: "freelancers", budget_type: "budgetType", budget: "totalBudget",
          project_duration: "duration", experience_level: "experienceLevel",
          expected_deliverables: "expectedDeliverables",
          screening_questions: "screeningQuestions",
          target_delivery_date: "targetDeliveryDate",
          professional_category: "professionalCategory",
          professional_subcategory: "professionalSubcategory",
        };
        const serverErrors: Partial<Record<keyof PostJobFormValues, string>> = {};
        if (failure.data && typeof failure.data === "object") {
          for (const [field, value] of Object.entries(failure.data)) {
            const name = fieldMap[field];
            const message = typeof value === "string" ? value : Array.isArray(value) && typeof value[0] === "string" ? value[0] : "";
            if (name && message) {
              serverErrors[name] = message;
              formik.setFieldError(name, message);
              void formik.setFieldTouched(name, true, false);
            }
          }
        }
        const invalidStep = firstInvalidProjectStep(serverErrors);
        if (invalidStep !== null) setStep(invalidStep);
        formik.setStatus(ambiguous
          ? "The result could not be confirmed. Check Job History before trying again."
          : getJobErrorMessage(error, "Could not save your job. Please try again."));
      }
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  if (sourceId && source.isPending) return <ContentSkeleton variant="list" label="Loading your job..."/>;
  if (sourceId && source.isError) return <div role='alert' className='p-8 text-sm text-red-700'>{getJobErrorMessage(source.error, "Could not load your job.")} <Link className='underline' to='/clients/projects'>My Projects</Link></div>;
  const editingOpen = Boolean(jobId && source.data?.status === "open");
  const currencyLabel = !source.data || source.data.currency === "USD" ? "$" : source.data.currency;

  return (
    <section className='mx-auto max-w-5xl pt-24 pb-12 px-4 md:px-6'>
      {/* Header */}
      <header className='mb-6 rounded-2xl bg-[#f7f1fa] p-5 md:p-7'>
        <div className='flex items-center gap-3'>
          <button
            type='button'
            onClick={() => navigate(-1)}
            disabled={busy}
            className='rounded-full border border-gray-300 p-2'
            aria-label='Go back'
          >
            <ArrowLeft className='h-4 w-4' />
          </button>
          <h1 className='text-2xl font-semibold text-[#650b83]'>{jobId ? "Edit your project" : "Create a project"}</h1>
        </div>
        <p className='mt-1 text-sm text-gray-dark'>
          {jobId
            ? "Update your job posting details"
            : "Create a clear project brief and connect with skilled digital professionals."}
        </p>
      </header>

      {formik.status && <div role='alert' className='mb-4 rounded-lg border border-gray-300 p-3 text-sm text-gray-dark'>
        {formik.status} {retryBlocked && retryRemaining > 0 && `Try again in ${retryRemaining}s.`} {uncertain && <Link className='underline' to='/clients/profile' state={{ activeTab: "Job History" }}>Job History</Link>}
      </div>}

      {/* Form */}
      <form
        onSubmit={handleWizardSubmit}
        className='rounded-2xl border border-gray-200 bg-white p-4 md:p-7 shadow-sm'
      >
        <fieldset disabled={busy}>
<ProjectPostingProgress step={step} />
<div className="mb-6">
  <h2 ref={stepHeading} tabIndex={-1} className="text-xl font-semibold text-[#650b83] outline-none sm:text-2xl">
    {projectPostingSteps[step].title}
  </h2>
  <p className="mt-2 text-sm text-gray-500">
    {projectPostingSteps[step].description}
  </p>
</div>
<div hidden={step !== 0}>
<section className="space-y-5 rounded-2xl border border-purple-100 bg-[#fcfbfd] p-4 md:p-6">
            <div>
              <label className='text-sm font-medium'>Project Title</label>
              <input
                name='title'
                value={formik.values.title}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className={`mt-1 w-full rounded-lg border border-gray-300 px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] ${
                  formik.touched.title && formik.errors.title
                    ? "border-primary"
                    : ""
                }`}
                placeholder='e.g. Design a responsive e-commerce website'
              />
              <FieldError
                error={formik.touched.title ? formik.errors.title : undefined}
              />
            </div>

              <div>
                <label className='text-sm font-medium'>Category</label>
                <AllnovaPremiumSelect
                  name='category'
                  value={formik.values.category}
                  disabled={taxonomy.isPending || taxonomy.isError}
                  onChange={(event) => {
                    const category = taxonomy.data?.find((item) => item.name === event.target.value);
                    void formik.setValues({ ...formik.values, category: event.target.value, professionalCategory: category?.id ?? null, professionalSubcategory: null });
                  }}
                  onBlur={formik.handleBlur}
                  className={`mt-1 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] w-full rounded-lg border border-gray-300 px-4 py-2 text-sm ${
                    formik.touched.category && formik.errors.category
                      ? "border-primary"
                      : ""
                  }`}
                >
                  <option value=''>Select a category</option>
                  {formik.values.category && !taxonomy.data?.some((item) => item.name === formik.values.category) && <option value={formik.values.category}>{formik.values.category} (existing)</option>}
                  {taxonomy.data?.map((item) => <option key={item.id} value={item.name}>{item.name}</option>)}
                </AllnovaPremiumSelect>

                {taxonomy.isPending && <ContentSkeleton variant="list" label="Loading categories..."/>}
                {taxonomy.isError && <p role='alert' className='text-xs text-red-700'>Could not load categories. <button type='button' onClick={() => void taxonomy.refetch()} className='underline'>Retry</button></p>}
                <FieldError
                  error={
                    formik.touched.category ? formik.errors.category : undefined
                  }
                />
                <FieldError error={formik.errors.professionalCategory} />
                {formik.values.professionalCategory && <div className='mt-3'>
                  <label className='text-sm font-medium' htmlFor='job-subcategory'>Specialisation (optional)</label>
                  <AllnovaPremiumSelect id='job-subcategory' value={formik.values.professionalSubcategory ?? ""} onChange={(event) => void formik.setFieldValue("professionalSubcategory", event.target.value ? Number(event.target.value) : null)} className='mt-1 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] w-full rounded-lg border border-gray-300 px-4 py-2 text-sm'>
                    <option value=''>Select a subcategory</option>
                    {formik.values.professionalSubcategory && !taxonomy.data?.find((item) => item.id === formik.values.professionalCategory)?.subcategories.some((item) => item.id === formik.values.professionalSubcategory) && <option value={formik.values.professionalSubcategory}>Existing subcategory (inactive)</option>}
                    {taxonomy.data?.find((item) => item.id === formik.values.professionalCategory)?.subcategories.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                  </AllnovaPremiumSelect>
                  <FieldError error={formik.errors.professionalSubcategory} />
                </div>}
              </div>


</section>
</div>
<div hidden={step !== 1}>
<ProjectDocuments key={jobId || 'new'} jobId={jobId} manage />
<section className="space-y-5 rounded-2xl border border-purple-100 bg-[#fcfbfd] p-4 md:p-6">
            <div>
              <label className='text-sm font-medium'>Project Description</label>
              <textarea
                name='description'
                value={formik.values.description}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                rows={4}
                placeholder='Describe the project, its objectives, qualifications and any specific instructions'
                className='mt-1 w-full focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] rounded-lg border border-gray-300 px-4 py-2 text-sm'
              />
              <FieldError error={formik.touched.description ? formik.errors.description : undefined} />
            </div>
            <div>
              <label className='text-sm font-medium'>Responsibilities</label>
              <textarea
                name='responsibilities'
                value={formik.values.responsibilities}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                rows={4}
                placeholder='Describe the key duties and responsibilities expected of the freelancer'
                className='mt-1 w-full focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] rounded-lg border border-gray-300 p-4'
              />
              <FieldError error={formik.touched.responsibilities ? formik.errors.responsibilities : undefined} />
            </div>
            <div className="rounded-xl border border-purple-100 bg-white p-4"><label className="text-sm font-semibold text-[#650b83]">Expected deliverables</label><p className="mt-1 text-xs text-gray-500">Define each output the freelancer should deliver. One per line.</p><textarea name="expectedDeliverables" rows={5} value={formik.values.expectedDeliverables ?? ""} onChange={formik.handleChange} onBlur={formik.handleBlur} placeholder={"Homepage wireframe\nResponsive website design\nEditable source files"} className="mt-3 w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-200"/><p className="mt-2 text-xs text-gray-500">{(formik.values.expectedDeliverables ?? "").split("\n").filter(v=>v.trim()).length} / 30 outputs · 500 characters each</p><FieldError error={formik.errors.expectedDeliverables}/></div>

</section>
</div>
<div hidden={step !== 2}>
        <section className="mb-5 rounded-xl border border-purple-100 bg-purple-50/30 p-5">
          <label htmlFor="delivery-date" className="text-sm font-semibold text-[#650b83]">
            Target delivery date (optional)
          </label>
          <p className="mt-1 text-xs text-gray-500">
            Specify your preferred completion date.
          </p>
          <input
            id="delivery-date"
            type="date"
            name="targetDeliveryDate"
            value={formik.values.targetDeliveryDate ?? ""}
            onChange={formik.handleChange}
            onBlur={formik.handleBlur}
            className="mt-3 w-full rounded-xl border border-gray-300 bg-white p-3 text-sm"
          />
          <FieldError error={formik.errors.targetDeliveryDate} />
        </section>
        {/* Budget & Timeline */}
        <section className='mb-6 rounded-2xl border border-gray-200 bg-[#fcfbfd] p-4 md:p-6'>


          <div className='mt-4 grid grid-cols-1 gap-4 md:grid-cols-2'>
            <div>
              <label className='text-sm font-medium'>Budget Type</label>
              <AllnovaPremiumSelect
                name='budgetType'
                value={formik.values.budgetType}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className='mt-1 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] px-4 py-2 text-sm'
              >
                <option value=''>Select budget type</option>
                <option value='fixed'>Fixed</option>
                <option value='hourly'>Hourly</option>
              </AllnovaPremiumSelect>
              <FieldError error={formik.touched.budgetType ? formik.errors.budgetType : undefined} />
            </div>

            <div>
              <label className='text-sm font-medium'>Project Duration</label>
              <AllnovaPremiumSelect
                name='duration'
                value={formik.values.duration}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className='mt-1 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] px-4 py-2 text-sm'
              >
                <option value=''>Select project duration</option>
                <option value='less_than_1_month'>Less than 1 month</option>
                <option value='1_to_3_months'>1 – 3 months</option>
                <option value='3_to_6_months'>3 – 6 months</option>
              </AllnovaPremiumSelect>
              <FieldError error={formik.touched.duration ? formik.errors.duration : undefined} />
            </div>

            <div>
              <label className='text-sm font-medium'>{formik.values.budgetType === "hourly" ? `Hourly Rate (${currencyLabel})` : `Total Budget (${currencyLabel})`}</label>
              <input
                name='totalBudget'
                value={formik.values.totalBudget}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder={formik.values.budgetType === "hourly" ? "Enter your hourly rate" : "Enter your total project budget"}
                className='mt-1 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] px-4 py-2 text-sm'
              />
              <FieldError error={formik.touched.totalBudget ? formik.errors.totalBudget : undefined} />
            </div>
          </div>
        </section>


</div>
<div hidden={step !== 3}>
        {/* Skills */}
        <section>


          <div className='mt-4 space-y-4'>
            <div className="rounded-2xl border border-purple-100 bg-purple-50/40 p-4 sm:p-5">
              <label
                htmlFor="screening-questions"
                className="text-sm font-semibold text-[#650b83]"
              >
                Screening questions (optional)
              </label>

              <p className="mt-2 text-sm text-gray-600">
                Ask freelancers about their experience,
                approach or availability. Enter one
                question per line.
              </p>

              <textarea
                id="screening-questions"
                name="screeningQuestions"
                rows={5}
                value={formik.values.screeningQuestions ?? ""}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder={"Have you completed a similar project?\nWhat approach would you recommend?"}
                className="mt-4 w-full resize-y rounded-xl border border-purple-200 bg-white p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-200"
              />

              <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs text-gray-500">
                <span>Maximum 300 characters per question</span>
                <span>
                  {(formik.values.screeningQuestions ?? "")
                    .split(/\r?\n/)
                    .filter(item => item.trim()).length} / 5 questions
                </span>
              </div>

              <FieldError error={formik.errors.screeningQuestions} />

              <p className="mt-3 text-xs text-gray-500">
                Questions cannot be changed after proposals
                have been received.
              </p>
            </div>

              <div>
                <label className='text-sm font-medium'>
                  Freelancers Needed
                </label>

                <div className='mt-1 flex items-center gap-2'>
                  <button
                    type='button'
                    onClick={() =>
                      formik.setFieldValue(
                        "freelancers",
                        Math.max(1, (formik.values.freelancers ?? 1) - 1),
                      )
                    }
                    className='rounded-lg border border-gray-300 p-2'
                  >
                    <Minus size={16} />
                  </button>

                  <span className='w-10 text-center text-sm'>
                    {formik.values.freelancers ?? "—"}
                  </span>

                  <button
                    type='button'
                    onClick={() =>
                      formik.setFieldValue(
                        "freelancers",
                        Math.min(2147483647, (formik.values.freelancers ?? 0) + 1),
                      )
                    }
                    className='rounded-lg border border-gray-300 p-2'
                  >
                    <Plus size={16} />
                  </button>
                </div>
                <FieldError error={formik.touched.freelancers ? formik.errors.freelancers : undefined} />
              </div>
            <div>
              <label className='text-sm font-medium'>Required Skills</label>

              <input
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addSkill(skillInput);
                    setSkillInput("");
                  }
                }}
                placeholder='Type a skill and press enter'
                className='mt-1 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] px-4 py-2 text-sm'
              />

              <div className='mt-2 flex flex-wrap gap-2'>
                {formik.values.skills.map((skill) => (
                  <span
                    key={skill}
                    className='flex items-center gap-1 rounded-full bg-purple-100 text-[#650b83] px-3 py-1 text-xs'
                  >
                    {skill}
                    <button
                      type='button'
                      onClick={() => removeSkill(skill)}
                      className='text-gray-dark hover:text-primary'
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>

              {formik.touched.skills && typeof formik.errors.skills === "string" && (
                <p className='mt-1 text-xs text-primary'>
                  {formik.errors.skills}
                </p>
              )}
            </div>

            <div>
              <label className='text-sm font-medium'>Experience Level</label>
              <AllnovaPremiumSelect
                name='experienceLevel'
                value={formik.values.experienceLevel}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                className='mt-1 w-full rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-200 focus:border-[#650b83] px-4 py-2 text-sm'
              >
                <option value=''>Select experience level</option>
                <option value='entry'>Junior</option>
                <option value='intermediate'>Mid-level</option>
                <option value='expert'>Senior</option>
              </AllnovaPremiumSelect>
              <FieldError error={formik.touched.experienceLevel ? formik.errors.experienceLevel : undefined} />
            </div>
          </div>
        </section>

</div>
<div hidden={step !== 4}>
<ProjectPostingReview values={formik.values} currency={source.data?.currency || "USD"} specialisation={taxonomy.data?.find(item => item.id === formik.values.professionalCategory)?.subcategories.find(item => item.id === formik.values.professionalSubcategory)?.name} />
</div>
        {/* Footer */}
        <div className='mt-8 flex flex-wrap items-center justify-end gap-3 border-t border-input pt-4'>
          {step > 0 && (
            <button
              type="button"
              disabled={busy || formik.isSubmitting}
              onClick={() => setStep(current => Math.max(0, current - 1))}
              className="mr-auto inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-3 text-sm font-medium"
            >
              <ArrowLeft size={16} />
              Back
            </button>
          )}
                    {!editingOpen && (
            <button
              type='button'
              onClick={() => void saveJob(formik.values, "draft")}
              disabled={busy || formik.isSubmitting || retryBlocked || uncertain}
              className='rounded-lg text-gray-dark border border-gray-300 px-4 py-2 text-sm inline-flex items-center gap-2'
            >
              <Bookmark size={16} />
              {busy ? "Saving..." : "Save as draft"}
            </button>
          )}


          <button
            type='submit'
            disabled={busy || formik.isSubmitting || retryBlocked || uncertain}
            className='rounded-lg bg-[#650b83] px-6 py-3 text-sm font-semibold text-white disabled:opacity-50'
          >
            {busy ? "Saving..." : step < 4 ? "Continue" : editingOpen ? "Save changes" : "Publish project"}
          </button>
        </div>
        </fieldset>
      </form>
    </section>
  );
};

export default PostJob;
