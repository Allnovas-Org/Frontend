import type { PostJobFormValues } from "./postJobSchema";

export const projectPostingSteps = [
  {
    title: "Project overview",
    description: "Choose a title and the professional expertise you need.",
    fields: ["title", "category", "professionalCategory", "professionalSubcategory"],
  },
  {
    title: "Scope and deliverables",
    description: "Explain your objectives and the outputs you expect.",
    fields: ["description", "responsibilities", "expectedDeliverables"],
  },
  {
    title: "Budget and timeline",
    description: "Set the project price or hourly rate and estimated duration.",
    fields: ["budgetType", "totalBudget", "duration", "targetDeliveryDate"],
  },
  {
    title: "Freelancer requirements",
    description: "Define the skills, experience and team size you need.",
    fields: ["skills", "experienceLevel", "freelancers", "screeningQuestions"],
  },
  {
    title: "Review and publish",
    description: "Confirm your project brief before publishing.",
    fields: [],
  },
] satisfies {
  title: string;
  description: string;
  fields: (keyof PostJobFormValues)[];
}[];

export function firstInvalidProjectStep(
  errors: Partial<Record<keyof PostJobFormValues, unknown>>,
): number | null {
  const index = projectPostingSteps.findIndex(
    step => step.fields.some(field => Boolean(errors[field])),
  );

  return index === -1 ? null : index;
}
