import { getFreelancerVerification } from "../../services/freelancer-onboarding.service";
import { CheckCircle2, Circle, ShieldCheck } from "lucide-react";
import "./proposal-workspace.css";
import "./proposal-premium.css";

import ProjectDocuments from "../projects/ProjectDocuments";
import ProposalScreeningQuestions, {
  prepareScreeningResponses,
  screeningResponsesComplete,
} from "./ProposalScreeningQuestions";
import {
  getProjectScreeningQuestions,
  type ScreeningResponse,
} from "../../services/jobs.service";
import { ContentSkeleton } from "../../components/loading/Loading";
import React, { useMemo, useState } from "react";
import { FormikErrors, useFormik } from "formik";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getJobProposals, JobProposal, JobProposalPayload, ProposalAttachment, submitJobProposal, updateJobProposal, withdrawJobProposal } from "../../services/jobs.service";
import { getApiErrorMessage } from "../../utils/apiError";
import { useAuthStore } from "../../store/useAuthStore";
import { Job } from "../../types";
import { FormValues } from "../../store/FormContext";
import { FormContext } from "../../store/FormContext";
import { BackArrowIcon } from "../../assets/applicants/customIcons";
import ApplicationDetails from "./ApplicationDetails";
import FormSubmission from "./FormSubmission";
import ProjectStructure from "./ProjectStructure";
import WithdrawModal from "./modal/WithdrawModal";
import ConfirmWithdrawModal from "./modal/ConfirmWithdrawModal";

interface JobApplicationPanelProps {
  onClose: () => void;
  job: Job & { expected_deliverables?: string[] };
}

const INITIAL_VALUES: FormValues = {
  selectedOptions: "",
  coverLetter: "",
  attachments: [],
  duration: { compensated: false, unifiedPayment: false },
  formRows: [{ description: "", dueDate: "", amount: "" }],
};

const DURATION_VALUES: Record<string, string> = {
  "Less than 1 month": "less_than_1_month",
  "1 to 3 months": "1_to_3_months",
  "3 to 6 months": "3_to_6_months",
  "More than 6 months": "more_than_6_months",
};
const DURATION_LABELS = Object.fromEntries(
  Object.entries(DURATION_VALUES).map(([label, value]) => [value, label]),
);
const MAX_FILE_BYTES = 25 * 1024 * 1024;
const MAX_ATTACHMENTS = 10;

const toFormValues = (proposal: JobProposal | null): FormValues => {
  if (!proposal) return INITIAL_VALUES;
  return {
    selectedOptions: DURATION_LABELS[proposal.duration] || "",
    coverLetter: proposal.cover_letter,
    attachments: [],
    duration: {
      compensated: proposal.progress_based,
      unifiedPayment: proposal.unified_payment,
    },
    formRows: proposal.compensation_plan.length
      ? proposal.compensation_plan.map((row) => ({ ...row }))
      : INITIAL_VALUES.formRows,
  };
};

const getAmountInCents = (amount: string): number | null => {
  if (!/^(?:0|[1-9]\d{0,9})(?:\.\d{1,2})?$/.test(amount.trim())) {
    return null;
  }
  const [whole, fraction = ""] = amount.trim().split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
};

const validate = (values: FormValues): FormikErrors<FormValues> => {
  const errors: FormikErrors<FormValues> = {};
  if (!DURATION_VALUES[values.selectedOptions]) {
    errors.selectedOptions = "Select a duration.";
  }
  if (!values.coverLetter.trim()) {
    errors.coverLetter = "Cover letter is required.";
  } else if (values.coverLetter.length > 10000) {
    errors.coverLetter = "Cover letter must be 10,000 characters or fewer.";
  }
  if (!values.duration.compensated && !values.duration.unifiedPayment) {
    errors.duration = { compensated: "Select at least one proposal payment preference." };
  }
  if (!values.formRows.length || values.formRows.length > 50) {
    errors.formRows = "Add between 1 and 50 compensation phases.";
  } else {
    const invalidRow = values.formRows.some((row) => {
      const amount = getAmountInCents(row.amount);
      return (
        !row.description.trim() ||
        row.description.length > 500 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(row.dueDate) ||
        Number.isNaN(Date.parse(row.dueDate)) ||
        amount === null ||
        amount <= 0
      );
    });
    if (invalidRow) {
      errors.formRows =
        "Each phase needs a description, valid due date, and positive amount with up to 2 decimals.";
    }
  }
  if (
    values.attachments.length > MAX_ATTACHMENTS ||
    values.attachments.some((file) => file.size > MAX_FILE_BYTES)
  ) {
    errors.attachments = "Attachments must be 25 MiB or smaller, up to 10 files.";
  }
  return errors;
};

const NativeJobApplicationPanel: React.FC<JobApplicationPanelProps> = ({
  onClose,
  job,
}) => {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("job-details");
  const [savedProposal, setSavedProposal] = useState<JobProposal | null>(null);
  const [screeningDraft, setScreeningDraft] =
    useState<ScreeningResponse[] | null>(null);
  const [actionError, setActionError] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const userId = useAuthStore((state) => state.user?.id);


  const verificationQuery = useQuery({
    queryKey: ["profile-verification", userId],
    queryFn: getFreelancerVerification,
    enabled: Boolean(userId),
    staleTime: 0,
    retry: false,
  });

  const identityApproved =
    verificationQuery.data?.identity_verification_status === "verified";

  const proposalQuery = useQuery({
    queryKey: ["job-proposals", userId, job.id],
    queryFn: ({ signal }) => getJobProposals(job.id, signal),
    enabled: Boolean(userId && job.id),
  });
  const proposal = savedProposal ?? proposalQuery.data?.results[0] ?? null;

  const screeningQuery = useQuery({
    queryKey: ["project-screening", userId, job.id],
    queryFn: ({ signal }) =>
      getProjectScreeningQuestions(job.id, signal),
    enabled: Boolean(
      userId &&
      job.id &&
      proposalQuery.isSuccess &&
      !proposal
    ),
    staleTime: 0,
    retry: false,
  });

  const screeningReady = Boolean(proposal) || (
    screeningQuery.isSuccess &&
    !screeningQuery.isFetching
  );

  const screeningQuestions = proposal
    ? (proposal.screening_answers ?? []).map(
        item => item.question
      )
    : screeningQuery.data ?? [];

  const screeningResponses = prepareScreeningResponses(
    screeningQuestions,
    screeningDraft ?? proposal?.screening_answers ?? [],
  );

  const screeningComplete = screeningReady &&
    screeningResponsesComplete(
      screeningQuestions,
      screeningResponses,
    );
  const initialValues = useMemo(() => toFormValues(proposal), [proposal]);

  const formik = useFormik<FormValues>({
    initialValues,
    enableReinitialize: true,
    validate,
    onSubmit: async (values) => {

      if (!proposal && !identityApproved) {
        setActionError("Identity approval is required before submitting.");
        return;
      }

      if (!screeningComplete) {
        setActionError(
          "Complete all current screening questions before submitting."
        );
        setActiveTab("form-submission");
        return;
      }

      setActionError("");
      setStatusMessage("");
      const totalCents = values.formRows.reduce(
        (sum, row) => sum + (getAmountInCents(row.amount) || 0),
        0,
      );
      const payload: JobProposalPayload = {
        job_id: job.id,
        cover_letter: values.coverLetter.trim(),
        duration: DURATION_VALUES[values.selectedOptions],
        proposed_amount: (totalCents / 100).toFixed(2),
        progress_based: values.duration.compensated,
        unified_payment: values.duration.unifiedPayment,
        compensation_plan: values.formRows.map((row) => ({
          ...row,
          description: row.description.trim(),
          amount: Number(row.amount).toFixed(2),
        })),
        attachments: values.attachments,
        screening_responses: screeningResponses.map(item => ({
          question: item.question,
          answer: item.answer.trim(),
        })),
      };

      try {
        const result = proposal
          ? await updateJobProposal(proposal.id, {
              cover_letter: payload.cover_letter,
              duration: payload.duration,
              proposed_amount: payload.proposed_amount,
              progress_based: payload.progress_based,
              unified_payment: payload.unified_payment,
              compensation_plan: payload.compensation_plan,
              attachments: payload.attachments,
              screening_responses: payload.screening_responses,
            })
          : await submitJobProposal(payload);
        setSavedProposal(result);
        setScreeningDraft(null);
        setStatusMessage(
          proposal ? "Your proposal changes were saved." : "Your proposal was submitted.",
        );
        await Promise.all([
          queryClient.invalidateQueries({ queryKey: ["jobs"] }),
          queryClient.invalidateQueries({ queryKey: ["job-proposals", userId, job.id] }),
        ]);
      } catch (failure) {
        setActionError(
          getApiErrorMessage(failure, "Could not save your proposal."),
        );

        if (!proposal) {
          void screeningQuery.refetch();
        }
      }
    },
  });

  const withdrawProposal = async () => {
    if (!proposal) return;
    setActionError("");
    try {
      const result = await withdrawJobProposal(proposal.id);
      setSavedProposal(result);
      setShowWithdrawModal(false);
      setShowConfirmModal(true);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["jobs"] }),
        queryClient.invalidateQueries({ queryKey: ["job-proposals", userId, job.id] }),
      ]);
    } catch (failure) {
      setActionError(
        getApiErrorMessage(failure, "Could not withdraw your proposal."),
      );
    }
  };

  const formErrors = validate(formik.values);
  const isFormFilled =
    Object.keys(formErrors).length === 0 &&
    screeningComplete && (Boolean(proposal) || identityApproved);


  const submissionBlockers: {
    message: string;
    stage?: string;
  }[] = [];

  if (formErrors.selectedOptions) {
    submissionBlockers.push({
      message: "Select your estimated project duration.",
      stage: "form-submission",
    });
  }

  if (formErrors.coverLetter) {
    submissionBlockers.push({
      message: String(formErrors.coverLetter),
      stage: "form-submission",
    });
  }

  if (formErrors.attachments) {
    submissionBlockers.push({
      message: "Check your attachment sizes and file count.",
      stage: "form-submission",
    });
  }

  if (!screeningComplete) {
    submissionBlockers.push({
      message: "Complete all client screening requirements.",
      stage: "form-submission",
    });
  }

  if (formErrors.duration) {
    submissionBlockers.push({
      message: "Select your preferred payment method.",
      stage: "project-structure",
    });
  }

  if (formErrors.formRows) {
    const singlePayment =
      formik.values.duration.unifiedPayment &&
      !formik.values.duration.compensated;

    formik.values.formRows.forEach((row, index) => {
      const prefix = singlePayment
        ? "Project payment"
        : `Milestone ${index + 1}`;

      if (!row.description.trim() || row.description.length > 500) {
        submissionBlockers.push({
          message: `${prefix}: a valid deliverable description is required.`,
          stage: "project-structure",
        });
      }

      if (!row.dueDate || Number.isNaN(Date.parse(row.dueDate))) {
        submissionBlockers.push({
          message: `${prefix}: select a valid completion date.`,
          stage: "project-structure",
        });
      }

      const amount = getAmountInCents(row.amount);

      if (amount === null || amount <= 0) {
        submissionBlockers.push({
          message: `${prefix}: enter a positive amount with up to two decimal places.`,
          stage: "project-structure",
        });
      }
    });

    if (!submissionBlockers.some(item => item.stage === "project-structure")
        || !formik.values.formRows.length
        || formik.values.formRows.length > 50) {
      submissionBlockers.push({
        message: "Review your compensation plan.",
        stage: "project-structure",
      });
    }
  }

  if (!proposal && !identityApproved) {
    submissionBlockers.push({
      message: verificationQuery.isPending
        ? "Checking your identity approval status."
        : verificationQuery.isError
          ? "Your identity approval status could not be confirmed."
          : verificationQuery.data?.identity_verification_status === "pending"
            ? "Your identity documents are awaiting Allnova approval."
            : "Allnova must approve your identity before you can submit proposals.",
    });
  }

  const proposalDetailsComplete =
    !formErrors.selectedOptions &&
    !formErrors.coverLetter &&
    !formErrors.attachments &&
    screeningComplete;

  const paymentComplete =
    !formErrors.duration && !formErrors.formRows;

  const proposedTotal = formik.values.formRows.reduce(
    (sum, row) => sum + (getAmountInCents(row.amount) || 0), 0
  ) / 100;

  const checklist = [
    { label: "Project duration", done: !formErrors.selectedOptions },
    { label: "Cover letter", done: !formErrors.coverLetter },
    { label: "Screening requirements", done: screeningComplete },
    { label: "Payment preference", done: !formErrors.duration },
    { label: "Compensation plan", done: !formErrors.formRows },
  ];

  const navigateStage = (stage: string) => {
    if (stage === "project-structure" && !proposalDetailsComplete) {
      setActionError(
        "Complete your duration, cover letter and screening requirements first."
      );
      setActiveTab("form-submission");
      return;
    }
    setActionError("");
    setActiveTab(stage);
  };

  const tabs = [
    { key: "job-details", label: "Overview", icon: "/images/applicants/global.svg" },
    { key: "form-submission", label: "Your proposal", icon: "/images/applicants/tasksquare.svg" },
    { key: "project-structure", label: "Payment terms", icon: "/images/applicants/calendar-2.svg" },
  ];
  const existingAttachments: ProposalAttachment[] = proposal?.attachments ?? [];
  const hasLoadedProposal = Boolean(proposal);
  const proposalUnavailable =
    Boolean(job.applied) && !proposal && !proposalQuery.isLoading && !proposalQuery.isError;
  const proposalWithdrawn = proposal?.status === "withdrawn";

  if (proposalQuery.isLoading) {
    return (
      <ContentSkeleton variant="list" label="Loading your proposal..."/>
    );
  }

  if (proposalQuery.isError || proposalUnavailable) {
    return (
      <div className='min-h-screen bg-white py-12 px-4'>
        <div className='max-w-3xl mx-auto'>
          <button onClick={onClose} type='button' className='mb-6 text-primary'>
            <BackArrowIcon className='w-6 h-6' /> Back
          </button>
          <p className='text-red-600' role='alert'>
            {proposalQuery.isError
              ? getApiErrorMessage(proposalQuery.error, "Could not load your proposal.")
              : "A proposal has already been recorded for this job, but its details are unavailable. Please try again later."}
          </p>
          {proposalQuery.isError && (
            <button
              className='mt-3 underline text-primary'
              onClick={() => void proposalQuery.refetch()}
              type='button'
            >
              Try again
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className='nova-proposal-page min-h-screen bg-[#f8f7fa] pb-12 px-4 sm:px-6'>
      <div className='max-w-7xl mx-auto'>
        {statusMessage && (
          <div className='bg-light-green text-green px-6 py-3 rounded-lg mb-6' role='status'>
            {statusMessage}
          </div>
        )}
        <div className='flex items-center justify-between mb-6'>
          <div>
            <h2 className='text-2xl font-bold text-heading'>
              {hasLoadedProposal ? "Your Proposal" : "Submit your proposal"}
            </h2>
            <p className='mt-1 text-sm text-gray-600'>{job.position}</p>
          </div>
          <button
            onClick={onClose}
            className='text-gray-500 hover:text-gray-700 focus:outline-none'
            type='button'
            aria-label='Back to job listings'
          >
            <BackArrowIcon className='w-6 h-6' />
          </button>
        </div>


        {!proposal && !identityApproved && (
          <section className="nova-proposal-verification" role="status">
            <ShieldCheck size={25} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold">
                {verificationQuery.isPending
                  ? "Checking your application eligibility"
                  : verificationQuery.isError
                    ? "Could not confirm your verification status"
                    : "Identity verification required"}
              </h3>
              <p className="mt-1 text-sm leading-relaxed">
                {verificationQuery.isPending
                  ? "Please wait while we check your account."
                  : verificationQuery.isError
                    ? "Retry the verification check before submitting."
                    : verificationQuery.data?.identity_verification_status === "pending"
                      ? "Your documents are awaiting review. You can prepare your proposal, but submission requires approval."
                      : "Complete your identity verification and receive approval from Allnova before submitting a proposal."}
              </p>
              {verificationQuery.isError ? (
                <button type="button" className="mt-3 text-sm font-semibold underline"
                  onClick={() => void verificationQuery.refetch()}>
                  Retry verification check
                </button>
              ) : !verificationQuery.isPending && (
                <a href="/profile" className="mt-3 inline-block text-sm font-semibold underline">
                  Manage identity verification
                </a>
              )}
            </div>
          </section>
        )}

        {proposalWithdrawn ? (
          <div className='rounded-lg border border-input p-6'>
            <h3 className='text-lg font-semibold text-heading mb-2'>
              This proposal was withdrawn
            </h3>
            <p className='text-sm text-gray-600'>
              A second proposal for this job cannot currently be submitted.
            </p>
          </div>
        ) : (
          <>
            <div className='nova-proposal-steps'>
              {tabs.map((tab, index) => (
                <button
                  key={tab.key}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm border focus-visible:ring-2 focus-visible:ring-[#650b83] transition-colors ${
                    activeTab === tab.key
                      ? "bg-[#650b83] border-[#650b83] text-white"
                      : "bg-white border-gray-200 text-gray-700 hover:bg-[#faf3fd]"
                  }`}
                  aria-current={activeTab === tab.key ? "step" : undefined}
                  onClick={() => navigateStage(tab.key)}
                  type='button'
                >
                  <span className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current'>{index + 1}</span>
                  {tab.label}
                </button>
              ))}
            </div>
            <FormContext.Provider value={formik}>
              <form className="nova-proposal-form" onSubmit={formik.handleSubmit}>
                <div className="nova-proposal-columns"><div className="nova-proposal-main">
                  {activeTab === "job-details" ? (
                    <>
        <ApplicationDetails job={job} />
<section className="rounded-xl border border-purple-100 p-4 my-3"><h3 className="font-semibold text-[#650b83]">Expected deliverables</h3><ul className="list-disc pl-5 text-sm space-y-1">{job.expected_deliverables?.map((v,i) => <li key={i} className="break-words">{v}</li>)}</ul>{!job.expected_deliverables?.length && <p className="text-sm text-gray-500">No deliverables specified.</p>}</section>
        <ProjectDocuments key={job.id} jobId={job.id} />
    </>
                  ) : activeTab === "form-submission" ? (
                    <div className="space-y-6">
                      <FormSubmission
                        job={job}
                        existingAttachments={existingAttachments}
                      />

                      {screeningQuery.isError && !proposal ? (
                        <div
                          role="alert"
                          className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                        >
                          <p>Could not load the current project requirements.</p>
                          <button
                            type="button"
                            onClick={() => void screeningQuery.refetch()}
                            className="mt-2 font-medium underline"
                          >
                            Retry
                          </button>
                        </div>
                      ) : !screeningReady ? (
                        <ContentSkeleton
                          variant="list"
                          label="Checking project requirements..."
                        />
                      ) : (
                        <ProposalScreeningQuestions
                          questions={screeningQuestions}
                          responses={screeningResponses}
                          onChange={setScreeningDraft}
                          disabled={formik.isSubmitting}
                        />
                      )}
                    </div>
                  ) : (
                    <ProjectStructure currency={job.currency || "Currency"} />
                  )}
                </div>

                <aside className="nova-proposal-sidebar">
                  <section className="nova-proposal-card">
                    <span className="nova-proposal-eyebrow">PROJECT SUMMARY</span>
                    <h3 className="nova-proposal-job-title">{job.position}</h3>
                    <p className="text-sm text-gray-500">{job.company}</p>
                    <div className="nova-proposal-budget">
                      <span>Client's budget</span>
                      <strong>{job.price}</strong>
                    </div>
                    {job.delivery && (
                      <p className="text-sm text-gray-600">
                        Duration: {job.delivery}
                      </p>
                    )}
                  </section>

                  <section className="nova-proposal-card">
                    <div className="nova-proposal-check-heading">
                      <h3>Proposal checklist</h3>
                      <span>{checklist.filter(item => item.done).length}/5</span>
                    </div>
                    <progress
                      className="nova-proposal-progress"
                      max={5}
                      value={checklist.filter(item => item.done).length}
                      aria-label="Proposal completion"
                    />
                    {checklist.map(item => (
                      <div className="nova-proposal-check" key={item.label}>
                        {item.done
                          ? <CheckCircle2 size={18} className="text-green-600" />
                          : <Circle size={18} className="text-gray-400" />}
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </section>

                  <section className="nova-proposal-card">
                    <div className="flex items-center gap-2 font-semibold">
                      <ShieldCheck size={19} />
                      Before you submit
                    </div>
                    <p className="mt-3 text-sm text-gray-600 leading-relaxed">
                      Keep your proposal relevant to the project.
                      Agree on clear deliverables and realistic deadlines.
                      No payment is processed when you submit.
                    </p>
                  </section>
                </aside>
                </div>

                {activeTab === "project-structure" && (
                  <section className="nova-proposal-card mt-5">
                    <h3 className="font-semibold text-lg">Review your proposal</h3>
                    <div className="nova-proposal-review">
                      <div>
                        <span>Estimated duration</span>
                        <strong>{formik.values.selectedOptions || "Not selected"}</strong>
                      </div>
                      <div>
                        <span>Proposed compensation</span>
                        <strong>{job.currency} {proposedTotal.toLocaleString(undefined, {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2
                        })}</strong>
                      </div>
                      <div>
                        <span>Attachments</span>
                        <strong>{existingAttachments.length + formik.values.attachments.length} {existingAttachments.length + formik.values.attachments.length === 1 ? "file" : "files"}</strong>
                      </div>
                    </div>
                    <h4 className="font-medium text-sm mt-5 mb-2">Cover letter</h4>
                    <p className="nova-proposal-letter-preview">
                      {formik.values.coverLetter || "No cover letter entered."}
                    </p>
                    <button type="button"
                      className="text-sm text-[#650b83] font-semibold mt-3"
                      onClick={() => navigateStage("form-submission")}>
                      Edit proposal details
                    </button>
                    {!paymentComplete && (
                      <p className="mt-4 text-sm text-red-600" role="alert">
                        {!formik.values.duration.compensated &&
                         !formik.values.duration.unifiedPayment
                          ? "Select your payment preference."
                          : "Complete the description, due date and amount for every milestone."}
                      </p>
                    )}
                  </section>
                )}
                {actionError && (
                  <p className='mt-4 text-sm text-red-600' role='alert'>
                    {actionError}
                  </p>
                )}
                {!isFormFilled && activeTab === "project-structure" && (
                  <section className="nova-submission-blockers" role="status">
                    <div className="nova-submission-blockers-heading">
                      <ShieldCheck size={20} />
                      <strong>Before you can submit</strong>
                    </div>
                    <p>Complete the following requirements:</p>
                    {submissionBlockers.map((item, index) => (
                      <div className="nova-submission-blocker" key={index}>
                        <Circle size={14} />
                        <span>{item.message}</span>
                        {item.stage && (
                          <button type="button" onClick={() => {
                            navigateStage(item.stage!);
                            window.scrollTo({ top: 0, behavior: "auto" });
                          }}>Resolve</button>
                        )}
                      </div>
                    ))}
                    {!proposal && !identityApproved && (
                      <button type="button"
                        className="nova-verification-recheck"
                        onClick={() => void verificationQuery.refetch()}>
                        Refresh verification status
                      </button>
                    )}
                  </section>
                )}
                <div className='nova-proposal-footer'>
                  {activeTab !== "job-details" && <button type="button" className="mr-auto rounded-lg border px-4 py-2 text-sm" onClick={() => setActiveTab(activeTab === "project-structure" ? "form-submission" : "job-details")}>Back</button>}
                  {activeTab !== "project-structure" && <button type="button" className="rounded-lg bg-[#650b83] px-4 py-2 text-sm font-semibold text-white" onClick={() => {
                    if (activeTab === "form-submission" && !proposalDetailsComplete) {
                      setActionError(
                        "Complete your duration, cover letter and screening requirements before continuing."
                      );
                      return;
                    }
                    setActionError("");
                    setActiveTab(
                      activeTab === "job-details"
                        ? "form-submission"
                        : "project-structure"
                    );
                  }}>{activeTab === "job-details" ? "Continue to proposal" : "Continue to payment terms"} →</button>}
                  {proposal && (
                    <button
                      type='button'
                      onClick={() => setShowWithdrawModal(true)}
                      disabled={formik.isSubmitting}
                      className='text-sm px-4 py-2 text-gray-darker rounded-lg border border-input disabled:opacity-50'
                    >
                      Withdraw proposal
                    </button>
                  )}
                  <button
                    type='submit'
                    hidden={activeTab !== "project-structure"}
                    className={`text-sm px-4 py-2 rounded-lg font-semibold transition-colors ${
                      isFormFilled && !formik.isSubmitting
                        ? "bg-[#650b83] text-white hover:bg-[#510969]"
                        : "bg-gray-200 text-gray-400 cursor-not-allowed"
                    }`}
                    disabled={!isFormFilled || formik.isSubmitting}
                  >
                    {formik.isSubmitting
                      ? "Saving..."
                      : proposal
                        ? "Save proposal changes"
                        : "Submit Proposal"}
                  </button>
                </div>
              </form>
            </FormContext.Provider>
          </>
        )}
      </div>
      {showWithdrawModal && (
        <WithdrawModal
          onCancel={() => setShowWithdrawModal(false)}
          onContinue={() => void withdrawProposal()}
        />
      )}
      {showConfirmModal && (
        <ConfirmWithdrawModal
          onClose={() => setShowConfirmModal(false)}
          onExplore={() => {
            setShowConfirmModal(false);
            onClose();
          }}
        />
      )}
    </div>
  );
};

const JobApplicationPanel: React.FC<JobApplicationPanelProps> = (props) => {
  if (props.job.externalOpportunity) {
    return (
      <section className="max-w-3xl mx-auto p-8">
        <p className="text-sm text-gray-600">
          Please return to the job details to continue this application.
        </p>
        <button type="button" onClick={props.onClose}
          className="mt-4 rounded-lg bg-[#650b83] px-5 py-3 text-white">
          Back to job details
        </button>
      </section>
    );
  }

  return <NativeJobApplicationPanel key={props.job.id} {...props} />;
};

export default JobApplicationPanel;
