import { AllnovaSignatureArrow as ArrowRight } from "../../../../../../../../shared/ui/AllnovaArrows";
import { useEffect, useState } from "react";

import { Link } from "react-router-dom";
import {
  assessmentApi,
  savedRecommendation,
  type StudentAssessmentRecord,
} from "../../../../../shared/api/assessment";

export function SkillAssessmentPrompt() {
  const [record, setRecord] =
    useState<StudentAssessmentRecord | null>(null);

  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    assessmentApi.get(controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) {
          setRecord(result);
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setError(true);
        }
      });

    return () => controller.abort();
  }, [attempt]);

  const recommendation =
    record?.status === "completed"
      ? savedRecommendation(record)
      : null;

  return (
    <div className="flex flex-col items-center gap-3 py-6 text-center">
      <p className="text-sm font-medium text-gray-800">
        {recommendation
          ? "Your recommended learning path"
          : "Not sure where to start?"}
      </p>

      <p className="text-xs text-gray-500">
        {recommendation
          ? recommendation.path.title
          : "Answer 6 quick questions to discover a suitable learning path"}
      </p>

      {error && (
        <button
          type="button"
          className="text-xs text-gray-500 underline"
          onClick={() => {
            setError(false);
            setAttempt((value) => value + 1);
          }}
        >
          Unable to load your recommendation. Retry
        </button>
      )}

      <Link
        to="/dashboard/onboarding"
        className="flex items-center gap-2 rounded-lg bg-[#6A0DAD] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#560A8A]"
      >
        {recommendation
          ? "View your recommendation"
          : "Take skill assessment"}
        <ArrowRight
          size={16}
          strokeWidth={1.5}
          aria-hidden="true"
        />
      </Link>
    </div>
  );
}
