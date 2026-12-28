import React, {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    ArrowLeft,
    ArrowRight,
    Check,
    CreditCard,
    GraduationCap,
    Globe,
    ShieldCheck,
    User,
    Wrench,
    Sparkles,
    Save,
} from "lucide-react";

import { useNavigate } from "react-router-dom";
import { ContentSkeleton } from "../../../../components/loading/Loading";
import { useAuthStore } from "../../../../store/useAuthStore";
import { getApiErrorMessage } from "../../../../utils/apiError";

import {
    completeFreelancerProfile,
    getOnboardingProgress,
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
import logo from "../../../../assets/allnova-logo-black.png";

import "./onboarding-premium.css";

const stages = [
    {
        id: 1,
        icon: User,
        label: "Professional expertise",
        heading: "What do you do best?",
        description: "Choose the skills and professional categories that represent your expertise.",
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
    {
        id: 7,
        icon: User,
        label: "Professional introduction",
        heading: "Make a great first impression",
        description: "Introduce yourself and explain the value you bring to clients.",
        component: AboutMeStep,
        optional: false,
    },
    {
        id: 8,
        icon: Wrench,
        label: "Work experience",
        heading: "Showcase your professional journey",
        description: "Share the roles, projects and organisations that shaped your experience.",
        component: WorkExperienceStep,
        optional: true,
    },
];

const FreelancerProfileCompletion = () => {
    const [currentStep, setCurrentStep] = useState(1);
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
            .then((progress) => {
                if (!active) return;

                if (progress.profile_completed) {
                    updateUser({ profileCompleted: true });
                    navigate("/applicants", { replace: true });
                    return;
                }

                const step = Number(progress.step);

                setCurrentStep(
                    Number.isInteger(step)
                        ? Math.min(stages.length, Math.max(1, step))
                        : 1
                );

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
        delete saveFunctions.current[currentStep];
        setCurrentStep(step);
        window.scrollTo({ top: 0, behavior: "auto" });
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

        if (currentStep === stages.length) {
            await finishProfile();
            return;
        }

        await goTo(currentStep + 1);
    });

    const handleBack = () => run(async () => {
        if (currentStep <= 1) return;

        if (!window.confirm(
            "Return to the previous step? Unsaved changes on this step will be discarded."
        )) return;

        await goTo(currentStep - 1);
    });

    const handleSkip = () => run(async () => {
        if (!stages[currentStep - 1].optional) return;

        if (!window.confirm(
            "Skip this stage without saving any unsaved changes?"
        )) return;

        if (currentStep === stages.length) {
            await finishProfile();
            return;
        }

        await goTo(currentStep + 1);
    });

    const handleSaveAndExit = () => run(async () => {
        await saveCurrentStep();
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

    const stage = stages[currentStep - 1];
    const ActiveForm = stage.component;

    const progress = Math.round(
        ((currentStep - 1) / stages.length) * 100
    );

    return (
        <div className="nova-onboarding">
            <header className="nova-onboarding-header">
                <img src={logo} alt="Allnova" />
                <span className="nova-onboarding-workspace">
                    Freelancer workspace
                </span>

                <button
                    type="button"
                    className="nova-onboarding-outline"
                    disabled={isSaving || !isReady}
                    onClick={handleSaveAndExit}
                >
                    <Save size={16}/>
                    Save & exit
                </button>
            </header>

            <div className="nova-onboarding-shell">
                <aside className="nova-onboarding-sidebar">
                    <div className="nova-onboarding-kicker">
                        <Sparkles size={15}/>
                        YOUR NEXT CHAPTER
                    </div>

                    <h1>Build your professional profile.</h1>

                    <p className="nova-onboarding-intro">
                        Your skills. Your story. Your next opportunity.
                    </p>

                    <nav aria-label="Profile completion stages">
                        {stages.map((item) => {
                            const Icon = item.icon;
                            const active = item.id === currentStep;
                            const passed = item.id < currentStep;

                            return (
                                <div
                                    key={item.id}
                                    aria-current={active ? "step" : undefined}
                                    className={
                                        "nova-onboarding-stage" +
                                        (active ? " is-active" : "")
                                    }
                                >
                                    <span className="nova-onboarding-stage-icon">
                                        <Icon size={19}/>
                                    </span>

                                    <span className="nova-onboarding-stage-name">
                                        <small>STEP {String(item.id).padStart(2, "0")}</small>
                                        <strong>{item.label}</strong>
                                    </span>

                                    {passed && (
                                        <Check
                                            size={15}
                                            aria-label="Previous stage"
                                            className="nova-onboarding-check"
                                        />
                                    )}

                                    {active && (
                                        <span className="nova-onboarding-dot"/>
                                    )}
                                </div>
                            );
                        })}
                    </nav>

                    <div className="nova-onboarding-progress">
                        <div>
                            <span>Onboarding progress</span>
                            <strong>{progress}%</strong>
                        </div>

                        <div
                            className="nova-onboarding-track"
                            role="progressbar"
                            aria-label="Onboarding progress"
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-valuenow={progress}
                        >
                            <span style={{ width: `${progress}%` }}/>
                        </div>

                        <small>
                            Your saved information stays with you.
                        </small>
                    </div>
                </aside>

                <main className="nova-onboarding-content">
                    <div className="nova-onboarding-content-header">
                        <div className="nova-onboarding-meta">
                            <span>
                                STEP {String(currentStep).padStart(2, "0")}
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
                            <fieldset
                                disabled={isSaving}
                                className="nova-onboarding-form"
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
                                    disabled={currentStep === 1 || isSaving}
                                    onClick={handleBack}
                                >
                                    <ArrowLeft size={17}/>
                                    Previous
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
                                            : currentStep === stages.length
                                                ? "Complete profile"
                                                : "Save & continue"}

                                        {!isSaving && <ArrowRight size={17}/>}
                                    </button>
                                </div>
                            </footer>

                            <div className="nova-onboarding-footnote">
                                <ShieldCheck size={15}/>
                                Your information is saved when you continue.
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
                </main>
            </div>
        </div>
    );
};

export default FreelancerProfileCompletion;
