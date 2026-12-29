import assert from "node:assert/strict";
import test from "node:test";

import { api } from "../../lib/axios";

import {
  getProjectScreeningQuestions,
  submitJobProposal,
  updateJobProposal,
  type JobProposalPayload,
} from "../../services/jobs.service";

import {
  prepareScreeningResponses,
  screeningResponsesComplete,
} from "./ProposalScreeningQuestions";

const questions = [
  "Have you completed similar work?",
  "When can you begin?",
];

const answers = [
  { question: questions[0], answer: "Yes, three projects." },
  { question: questions[1], answer: "Next week." },
];

test("screening requires every answer", () => {
  assert.equal(
    screeningResponsesComplete(questions, answers),
    true,
  );

  assert.equal(
    screeningResponsesComplete(questions, answers.slice(0, 1)),
    false,
  );

  assert.equal(
    screeningResponsesComplete(questions, [
      answers[0],
      { ...answers[1], answer: "   " },
    ]),
    false,
  );

  assert.equal(
    screeningResponsesComplete([], []),
    true,
  );
});

test("screening rejects changed questions and excessive answers", () => {
  assert.equal(
    screeningResponsesComplete(
      ["A changed question", questions[1]],
      answers,
    ),
    false,
  );

  assert.equal(
    screeningResponsesComplete(questions, [
      { ...answers[0], answer: "x".repeat(2001) },
      answers[1],
    ]),
    false,
  );
});

test("proposal edits restore existing screening answers", () => {
  assert.deepEqual(
    prepareScreeningResponses(questions, answers),
    answers,
  );

  assert.deepEqual(
    prepareScreeningResponses(
      [questions[1], "A new question"],
      answers,
    ),
    [
      answers[1],
      { question: "A new question", answer: "" },
    ],
  );
});

test("project screening verifies the current project identity", async () => {
  const previous = api.defaults.adapter;

  Object.defineProperty(globalThis, "localStorage", {
    configurable: true,
    value: {
      getItem: () => null,
      removeItem: () => undefined,
    },
  });

  let result: Record<string, unknown> = {
    id: "project-1",
    screening_questions: questions,
  };

  api.defaults.adapter = async config => {
    assert.equal(config.url, "/jobs/jobs/project-1/");

    return {
      config,
      data: result,
      status: 200,
      statusText: "OK",
      headers: {},
    };
  };

  try {
    assert.deepEqual(
      await getProjectScreeningQuestions("project-1"),
      questions,
    );

    result = {
      id: "project-1",
    };

    await assert.rejects(() =>
      getProjectScreeningQuestions("project-1")
    );

    result = {
      id: "another-project",
      screening_questions: [],
    };

    await assert.rejects(() =>
      getProjectScreeningQuestions("project-1")
    );
  } finally {
    api.defaults.adapter = previous;
  }
});

test("proposal creation and editing transmit screening answers", async () => {
  const previous = api.defaults.adapter;
  const methods: string[] = [];

  const payload: JobProposalPayload = {
    job_id: "project-1",
    cover_letter: "I can deliver this project.",
    duration: "less_than_1_month",
    proposed_amount: "500.00",
    progress_based: true,
    unified_payment: false,
    compensation_plan: [{
      description: "Implementation",
      dueDate: "2030-01-15",
      amount: "500.00",
    }],
    attachments: [],
    screening_responses: answers,
  };

  api.defaults.adapter = async config => {
    const form = config.data as FormData;

    assert.deepEqual(
      JSON.parse(String(form.get("screening_responses"))),
      answers,
    );

    methods.push(String(config.method));

    if (config.method === "patch") {
      assert.equal(form.has("job_id"), false);
    } else {
      assert.equal(form.get("job_id"), "project-1");
    }

    return {
      config,
      data: {
        id: "proposal-1",
        screening_answers: answers,
      },
      status: 200,
      statusText: "OK",
      headers: {},
    };
  };

  try {
    await submitJobProposal(payload);

    const { job_id, ...update } = payload;

    await updateJobProposal("proposal-1", update);

    assert.deepEqual(methods, ["post", "patch"]);
  } finally {
    api.defaults.adapter = previous;
  }
});
