import "./proposal-screening.css";
import * as React from "react";
import { ClipboardList } from "lucide-react";
import type { ScreeningResponse } from "../../services/jobs.service";

export const prepareScreeningResponses = (
  questions: string[],
  previous: ScreeningResponse[],
): ScreeningResponse[] =>
  questions.map(question => ({
    question,
    answer: previous.find(item => item.question === question)?.answer ?? "",
  }));

export const screeningResponsesComplete = (
  questions: string[],
  responses: ScreeningResponse[],
): boolean =>
  questions.length === responses.length &&
  questions.every((question, index) =>
    responses[index]?.question === question &&
    Boolean(responses[index]?.answer.trim()) &&
    responses[index].answer.trim().length <= 2000
  );

export default function ProposalScreeningQuestions({
  questions,
  responses,
  onChange,
  disabled = false,
}: {
  questions: string[];
  responses: ScreeningResponse[];
  onChange: (responses: ScreeningResponse[]) => void;
  disabled?: boolean;
}) {
  if (!questions.length) return null;

  const current = prepareScreeningResponses(questions, responses);
  const completed = current.filter(item => item.answer.trim()).length;

  return (
    <section className="space-y-5 rounded-2xl border border-purple-100 bg-[#faf7fc] p-4 sm:p-6">
      <div className="flex items-start gap-3">
        <div className="shrink-0 rounded-xl bg-purple-100 p-3 text-[#650b83]">
          <ClipboardList size={22} />
        </div>

        <div className="min-w-0 flex-1">
          <h3 className="font-semibold text-[#650b83]">
            Client screening questions
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Help the client understand why you are a good fit for this project.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-gray-600">
        <span>All questions are required</span>
        <span className="font-medium text-[#650b83]">
          {completed} of {questions.length} answered
        </span>
      </div>

      <progress
        aria-label="Screening question progress"
        max={questions.length}
        value={completed}
        className="h-2 w-full accent-[#650b83]"
      />

      {current.map((item, index) => (
        <div key={`${index}-${item.question}`} className="rounded-xl border border-gray-200 bg-white p-4">
          <label
            htmlFor={`proposal-screening-${index}`}
            className="block text-sm font-medium text-gray-900"
          >
            <span className="mr-2 text-[#650b83]">
              {String(index + 1).padStart(2, "0")}.
            </span>
            {item.question}
          </label>

          <textarea
            id={`proposal-screening-${index}`}
            value={item.answer}
            disabled={disabled}
            maxLength={2000}
            rows={4}
            aria-required="true"
            placeholder="Write your answer..."
            onChange={event => onChange(current.map(
              (response, responseIndex) =>
                responseIndex === index
                  ? { ...response, answer: event.target.value }
                  : response
            ))}
            className="mt-3 w-full rounded-xl border border-gray-300 p-3 text-sm focus:outline-none focus:ring-2 focus:ring-purple-200"
          />

          <p className="mt-2 text-right text-xs text-gray-500">
            {item.answer.length} / 2000 characters
          </p>
        </div>
      ))}

      <p className="text-xs text-gray-500">
        Your answers will be shared with the client as part of your proposal.
      </p>
    </section>
  );
}
