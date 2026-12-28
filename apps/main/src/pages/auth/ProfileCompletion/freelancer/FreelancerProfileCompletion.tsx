import React, {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ArrowLeft,
    ArrowRight,
    CreditCard,
    GraduationCap,
    Globe,
    ShieldCheck,
    User,
    Wrench,
    BriefcaseBusiness,
    FileText,
    Save,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { ContentSkeleton } from "../../../../components/loading/Loading";
import { useAuthStore } from "../../../../store/useAuthStore";
import { getApiErrorMessage } from "../../../../utils/apiError";

import {
    completeFreelancerProfile,
    getOnboardingProgress,
    getFreelancerProfileInfo,
    saveOnboardingProgress,
} from "../../../../services/freelancer-onboarding.service";

import SkillsStep from "./steps/SkillsStep";
import ToolsStep from "./steps/ToolsStep";
import EducationStep from "./steps/EducationStep";
import LanguageStep from "./steps/LanguageStep";
import PaymentStep from "./steps/PaymentStep";
import VerificationStep from "./steps/VerificationStep";
import AboutMeStep from "./steps/AboutMeStep";
import WorkExperienceStep from "./steps/WorkExperienceStep";

import type { FreelancerOnboardingStepProps } from "./steps/types";

import "./onboarding-premium.css";

const stages = [
    {
        id: 7,
        icon: FileText,
        label: "Professional introduction",
        heading: "Make a great first impression",
        description: "Introduce yourself and explain the value you bring to clients.",
        component: AboutMeStep,
        optional: false,
    },
    {
        id: 1,
        icon: User,
        label: "Professional expertise",
        heading: "Showcase your expertise.",
        description: "Help clients discover your skills and professional experience.",
        component: SkillsStep,
        optional: false,
    },
    {
        id: 2,
        icon: Wrench,
        label: "Tools & technology",
        heading: "Your professional toolkit",
        description: "Show clients the software and technologies you work with.",
        component: ToolsStep,
        optional: true,
    },
    {
        id: 8,
        icon: BriefcaseBusiness,
        label: "Work experience",
        heading: "Showcase your professional journey",
        description: "Share the roles, projects and organisations that shaped your experience.",
        component: WorkExperienceStep,
        optional: true,
    },
    {
        id: 3,
        icon: GraduationCap,
        label: "Education",
        heading: "Your educational background",
        description: "Add relevant qualifications and academic achievements.",
        component: EducationStep,
        optional: true,
    },
    {
        id: 4,
        icon: Globe,
        label: "Languages",
        heading: "Connect across borders",
        description: "Tell clients which languages you speak and your proficiency.",
        component: LanguageStep,
        optional: true,
    },
    {
        id: 5,
        icon: CreditCard,
        label: "Rates & availability",
        heading: "Work on your own terms",
        description: "Set your preferred hourly rate and working availability.",
        component: PaymentStep,
        optional: true,
    },
    {
        id: 6,
        icon: ShieldCheck,
        label: "Trust & verification",
        heading: "Build confidence in your profile",
        description: "Add your profile photograph and manage verification information.",
        component: VerificationStep,
        optional: true,
    },
];

const FreelancerProfileCompletion = () => {
    const [currentStep, setCurrentStep] = useState(stages[0].id);
    const [showReview, setShowReview] = useState(false);

    const currentIndex = Math.max(
        0,
        stages.findIndex((item) => item.id === currentStep)
    );

    const position = currentIndex + 1;
    const [error, setError] = useState("");
    const [isReady, setIsReady] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [loadFailed, setLoadFailed] = useState(false);
    const [reload, setReload] = useState(0);

    const busy = useRef(false);

    const saveFunctions = useRef<
        Record<number, () => Promise<void>>
    >({});

    const navigate = useNavigate();
    const updateUser = useAuthStore((state) => state.updateUser);

    useEffect(() => {
        let active = true;

        setIsReady(false);
        setLoadFailed(false);
        setError("");

        getOnboardingProgress()
            .then(async (progress) => {
                if (!active) return;

                if (progress.profile_completed) {
                    updateUser({ profileCompleted: true });
                    navigate("/applicants", { replace: true });
                    return;
                }

                const step = Number(progress.step);

                // Legacy step 1 is also the default for new accounts.
                // Check the saved introduction before choosing where to resume.
                if (step === 1) {
                    const info = await getFreelancerProfileInfo();
                    if (!active) return;

                    const hasIntroduction = [
                        info.title, info.shbio, info.bio
                    ].every((value) =>
                        typeof value === "string" && value.trim()
                    );

                    setCurrentStep(hasIntroduction ? 1 : 7);
                } else {
                    setCurrentStep(
                        stages.some((item) => item.id === step)
                            ? step
                            : stages[0].id
                    );
                }

                setIsReady(true);
            })
            .catch((requestError) => {
                if (!active) return;

                setLoadFailed(true);
                setError(getApiErrorMessage(
                    requestError,
                    "Could not load your saved profile."
                ));
            });

        return () => {
            active = false;
        };
    }, [navigate, reload, updateUser]);

    const registerSave = useCallback<
        FreelancerOnboardingStepProps["registerSave"]
    >((step, save) => {
        saveFunctions.current[step] = save;
    }, []);

    const saveCurrentStep = async () => {
        const save = saveFunctions.current[currentStep];

        if (!save) {
            throw new Error("Your profile information is still loading.");
        }

        await save();
    };

    const run = async (action: () => Promise<void>) => {
        if (busy.current || !isReady) return;

        busy.current = true;
        setIsSaving(true);
        setError("");

        try {
            await action();
        } catch (requestError) {
            setError(getApiErrorMessage(
                requestError,
                "Could not save your profile. Please try again."
            ));
        } finally {
            busy.current = false;
            setIsSaving(false);
        }
    };

    const goTo = async (step: number) => {
        await saveOnboardingProgress(step);
        setShowReview(false);
        delete saveFunctions.current[currentStep];
        setCurrentStep(step);
        window.scrollTo({ top: 0, behavior: "auto" });
        requestAnimationFrame(() => {
            document.querySelector(".nova-onboarding-integrated")
                ?.scrollIntoView({ block: "start", behavior: "auto" });
        });
    };

    const finishProfile = async () => {
        const result = await completeFreelancerProfile();

        if (!result.profile_completed) {
            throw new Error("Your profile has not been marked complete.");
        }

        updateUser({ profileCompleted: true });
        navigate("/applicants", { replace: true });
    };

    const handleNext = () => run(async () => {
        await saveCurrentStep();

        if (position === stages.length) {
            setShowReview(true);
            return;
        }

        await goTo(stages[currentIndex + 1].id);
    });

    const handleBack = () => run(async () => {
        if (currentIndex <= 0) return;

        if (!window.confirm(
            "Return to the previous step? Unsaved changes on this step will be discarded."
        )) return;

        await goTo(stages[currentIndex - 1].id);
    });

    const handleSkip = () => run(async () => {
        if (!stages[currentIndex].optional) return;

        if (!window.confirm(
            "Skip this stage without saving any unsaved changes?"
        )) return;

        if (position === stages.length) {
            setShowReview(true);
            return;
        }

        await goTo(stages[currentIndex + 1].id);
    });

    const handleSaveAndExit = () => run(async () => {
        if (!showReview) await saveCurrentStep();
        await saveOnboardingProgress(currentStep);
        navigate("/", { replace: true });
    });

    const handleExitWithoutSaving = () => {
        if (busy.current) return;

        if (window.confirm(
            "Exit without saving this step? Previously saved information will be kept."
        )) {
            navigate("/", { replace: true });
        }
    };

    const stage = stages[currentIndex];
    const ActiveForm = stage.component;

    const shortLabels = [
        "Introduction",
        "Expertise",
        "Tools",
        "Experience",
        "Education",
        "Languages",
        "Rates",
        "Verification",
    ];

    const trackerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const tracker = trackerRef.current;
        if (!tracker) return;

        const active = tracker.querySelector<HTMLElement>(
            '[aria-current="step"]'
        );

        if (!active) return;

        const trackerRect = tracker.getBoundingClientRect();
        const activeRect = active.getBoundingClientRect();

        const offset =
            activeRect.left - trackerRect.left -
            (tracker.clientWidth - active.clientWidth) / 2;

        const reducedMotion = window.matchMedia(
            "(prefers-reduced-motion: reduce)"
        ).matches;

        tracker.scrollTo({
            left: tracker.scrollLeft + offset,
            behavior: reducedMotion ? "auto" : "smooth",
        });
    }, [currentStep]);

    return (
        <div className="nova-onboarding">
            <div className="nova-onboarding-top">
                <header className="nova-onboarding-header">
                    <div className="nova-onboarding-brand">

                        <span className="nova-onboarding-workspace">
                            Set up your profile
                        </span>
                    </div>

                    <button
                        type="button"
                        className="nova-onboarding-outline nova-onboarding-save"
                        disabled={isSaving || !isReady}
                        onClick={handleSaveAndExit}
                    >
                        <Save size={15}/>
                        Save & exit
                    </button>
                </header>


            </div>

            <div className="nova-onboarding-shell">
                <main className="nova-onboarding-content">
                    <div className="nova-onboarding-integrated">
                <section className="nova-onboarding-journey">
                    <div className="nova-onboarding-journey-heading">
                        <div className="nova-onboarding-kicker">

                            PROFILE COMPLETION
                        </div>

                        <span className="nova-onboarding-counter">
                            Step <strong>{position}</strong> of {stages.length}
                        </span>
                    </div>

                    <div
                        className="nova-onboarding-tracker"
                        ref={trackerRef}
                    >
                        <nav aria-label="Profile completion stages">
                            {stages.map((item, index) => {
                                const Icon = item.icon;
                                const active = item.id === currentStep;
                                const passed = index < currentIndex;

                                return (
                                    <div
                                        key={item.id}
                                        aria-current={active ? "step" : undefined}
                                        aria-label={
                                            item.label +
                                            (active ? ", current stage" :
                                                passed ? ", previous stage" :
                                                ", upcoming stage")
                                        }
                                        title={item.label}
                                        className={
                                            "nova-onboarding-stage" +
                                            (active ? " is-active" : "") +
                                            (passed ? " is-passed" : "")
                                        }
                                    >
                                        <span
                                            className="nova-onboarding-stage-line"
                                            aria-hidden="true"
                                        />
                                        <span className="nova-onboarding-stage-icon">
                                            <Icon size={18} strokeWidth={1.7}/>
                                        </span>

                                        <span className="nova-onboarding-stage-name">
                                            {shortLabels[index]}
                                        </span>
                                    </div>
                                );
                            })}
                        </nav>
                    </div>
                </section>
                    <div key={currentStep} className="nova-onboarding-content-header nova-onboarding-enter">
                        <div className="nova-onboarding-meta">
                            <span>
                                STEP {String(position).padStart(2, "0")}
                                {" "}OF {stages.length}
                            </span>

                            {stage.optional && (
                                <span className="nova-onboarding-optional">
                                    Optional
                                </span>
                            )}
                        </div>

                        <h2>{stage.heading}</h2>
                        <p>{stage.description}</p>
                    </div>

                    <div className="nova-onboarding-form-card">

                    {error && (
                        <div role="alert" className="nova-onboarding-error">
                            {error}
                        </div>
                    )}

                    {loadFailed ? (
                        <button
                            className="nova-onboarding-primary"
                            onClick={() => setReload((value) => value + 1)}
                        >
                            Try again
                        </button>
                    ) : !isReady ? (
                        <ContentSkeleton
                            variant="profile"
                            label="Loading your saved profile..."
                        />
                    ) : (
                        <>
                            {showReview ? (
                                <section className="nova-onboarding-review">
                                    <h3>Review your profile</h3>
                                    <p>
                                        Review your saved information before
                                        making your profile available to clients.
                                    </p>
                                    <div className="nova-review-grid">
                                        {stages.map((item) => (
                                            <button
                                                key={item.id}
                                                type="button"
                                                disabled={isSaving}
                                                onClick={() => run(async () => {
                                                    await goTo(item.id);
                                                })}
                                            >
                                                <span>{item.label}</span>
                                                <span>Review →</span>
                                            </button>
                                        ))}
                                    </div>
                                    <button
                                        type="button"
                                        className="nova-onboarding-primary"
                                        disabled={isSaving}
                                        onClick={() => run(finishProfile)}
                                    >
                                        {isSaving ? "Completing..." : "Complete profile"}
                                    </button>
                                </section>
                            ) : (
                            <>
                            <fieldset
                                disabled={isSaving}
                                key={currentStep}
                                className="nova-onboarding-form nova-onboarding-enter"
                            >
                                <ActiveForm
                                    key={currentStep}
                                    registerSave={registerSave}
                                    onError={setError}
                                />
                            </fieldset>

                            <footer className="nova-onboarding-footer">
                                <button
                                    type="button"
                                    className="nova-onboarding-outline"
                                    disabled={currentIndex === 0 || isSaving}
                                    onClick={handleBack}
                                >
                                    <ArrowLeft size={17}/>
                                    Back
                                </button>

                                <div className="nova-onboarding-actions">
                                    {stage.optional && (
                                        <button
                                            type="button"
                                            className="nova-onboarding-skip"
                                            disabled={isSaving}
                                            onClick={handleSkip}
                                        >
                                            Skip for now
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        className="nova-onboarding-primary"
                                        disabled={isSaving}
                                        onClick={handleNext}
                                    >
                                        {isSaving
                                            ? "Saving..."
                                            : position === stages.length
                                                ? "Save & review"
                                                : "Save & continue"}

                                        {!isSaving && <ArrowRight size={17}/>}
                                    </button>
                                </div>
                            </footer>
                            </>
                            )}

                            <div className="nova-onboarding-footnote">
                                <ShieldCheck size={15}/>
                                Your progress is saved when you continue.
                            </div>
                        </>
                    )}

                    <button
                        type="button"
                        className="nova-onboarding-leave"
                        disabled={isSaving}
                        onClick={handleExitWithoutSaving}
                    >
                        Exit without saving this step
                    </button>
                    </div>
                    </div>
                </main>
            </div>
        </div>
    );
};

export default FreelancerProfileCompletion;
