import * as Yup from "yup";
import type { ClientJob, DraftJobPayload, JobBudgetType, JobDuration, JobExperience, PublishedJobPayload } from "../../services/client-jobs.service";

export interface PostJobFormValues {
	title: string;
	description: string;
	responsibilities: string;
	expectedDeliverables?: string;
	screeningQuestions?: string;
        targetDeliveryDate?: string;
	category: string;
	professionalCategory?: number | null;
	professionalSubcategory?: number | null;
	freelancers: number | null;
	budgetType: JobBudgetType | "";
	duration: JobDuration | "";
	totalBudget: string;
	skills: string[];
	experienceLevel: JobExperience | "";
}

export const formValues = (job: ClientJob): PostJobFormValues => ({
	title: job.title,
	description: job.description,
	responsibilities: job.responsibilities ?? "",
	expectedDeliverables: (job.expected_deliverables ?? []).join("\n"),
	...(job.screening_questions !== undefined ? {
                screeningQuestions: job.screening_questions.join("\n"),
        } : {}),
        ...(job.target_delivery_date !== undefined ? {
            targetDeliveryDate: job.target_delivery_date ?? "",
        } : {}),
        category: job.category,
	...(job.professional_category !== undefined ? { professionalCategory: job.professional_category } : {}),
	...(job.professional_subcategory !== undefined ? { professionalSubcategory: job.professional_subcategory } : {}),
	freelancers: job.freelancers_needed,
	budgetType: job.budget_type || "",
	duration: job.project_duration || "",
	totalBudget: job.budget || "",
	skills: Array.isArray(job.skills) ? job.skills.filter((skill): skill is string => typeof skill === "string") : [],
	experienceLevel: job.experience_level || "",
});

export const jobPayload = (values: PostJobFormValues, currency = "USD"): DraftJobPayload => ({
	title: values.title.trim(),
	description: values.description.trim(),
	responsibilities: values.responsibilities.trim(),
	expected_deliverables: (values.expectedDeliverables ?? "").split(/\r?\n/).map(v => v.trim()).filter(Boolean),
	...(values.screeningQuestions !== undefined ? {
                screening_questions: parseScreeningQuestions(
                    values.screeningQuestions
                ),
        } : {}),
        ...(values.targetDeliveryDate !== undefined ? {
            target_delivery_date: values.targetDeliveryDate || null,
        } : {}),
        category: values.category.trim(),
	...(values.professionalCategory !== undefined ? { professional_category: values.professionalCategory } : {}),
	...(values.professionalSubcategory !== undefined ? { professional_subcategory: values.professionalSubcategory } : {}),
	skills: values.skills.map((skill) => skill.trim()),
	freelancers_needed: values.freelancers,
	budget_type: values.budgetType || null,
	budget: values.totalBudget.trim() || null,
	currency,
	project_duration: values.duration || null,
	experience_level: values.experienceLevel || null,
});

export const publishedPayload = (values: PostJobFormValues, currency = "USD"): PublishedJobPayload => {
	const payload = jobPayload(values, currency);
	if (payload.freelancers_needed === null || !payload.budget_type || !payload.budget || !payload.project_duration || !payload.experience_level) {
		throw new Error("Complete the required job fields before posting.");
	}
	return { ...payload, freelancers_needed: payload.freelancers_needed, budget_type: payload.budget_type, budget: payload.budget, project_duration: payload.project_duration, experience_level: payload.experience_level };
};

const budget = Yup.string().test(
	"budget",
	"Enter a positive amount with up to 10 digits and 2 decimal places",
	(value) => !value || (/^(?:\d{1,10}(?:\.\d{0,2})?|\.\d{1,2})$/.test(value) && Number(value) > 0),
);

export const parseScreeningQuestions = (value: string) =>
    value.split(/\r?\n/).map(item => item.trim()).filter(Boolean);

export const draftJobSchema = Yup.object({
        targetDeliveryDate: Yup.string().matches(
            /^\d{4}-\d{2}-\d{2}$/,
            { message: "Choose a valid delivery date.", excludeEmptyString: true }
        ),
    screeningQuestions: Yup.string().test(
        "screening-questions",
        "Use up to 5 unique questions, maximum 300 characters each.",
        value => {
            const questions = parseScreeningQuestions(value ?? "");
            return questions.length <= 5 &&
                questions.every(item => item.length <= 300) &&
                new Set(
                    questions.map(item => item.toLowerCase())
                ).size === questions.length;
        },
    ),
	title: Yup.string().trim().max(255, "Title must be at most 255 characters").required("Project title is required"),
	description: Yup.string(),
	category: Yup.string().max(100, "Category must be at most 100 characters"),
	responsibilities: Yup.string().optional(),
	expectedDeliverables: Yup.string().test("deliverables", "Maximum 30 deliverables, 500 characters each", v => { const items = (v ?? "").split(/\r?\n/).map(x => x.trim()).filter(Boolean); return items.length <= 30 && items.every(x => x.length <= 500); }),
	freelancers: Yup.number().nullable().integer("Enter a whole number").min(1, "At least one freelancer is required").max(2147483647, "Too many freelancers"),
	budgetType: Yup.string().oneOf(["", "fixed", "hourly"]),
	duration: Yup.string().oneOf(["", "less_than_1_month", "1_to_3_months", "3_to_6_months"]),
	totalBudget: budget,
	skills: Yup.array().of(Yup.string().trim().required("Skill cannot be blank")),
	experienceLevel: Yup.string().oneOf(["", "entry", "intermediate", "expert"]),
});

export const postJobSchema = draftJobSchema.shape({
	title: Yup.string().trim().min(5, "Project title must be at least 5 characters").max(255, "Title must be at most 255 characters").required("Project title is required"),
	description: Yup.string().trim().min(20, "Description must be at least 20 characters").required("Project description is required"),
	category: Yup.string().trim().max(100).required("Category is required"),
	freelancers: Yup.number().nullable().integer("Enter a whole number").min(1).max(2147483647).required("Freelancers needed is required"),
	budgetType: Yup.string().oneOf(["fixed", "hourly"], "Select a budget type").required("Budget type is required"),
	duration: Yup.string().oneOf(["less_than_1_month", "1_to_3_months", "3_to_6_months"], "Select a duration").required("Project duration is required"),
	totalBudget: budget.required("Budget is required"),
	skills: Yup.array().of(Yup.string().trim().required("Skill cannot be blank")).min(1, "At least one skill is required").required("At least one skill is required"),
	experienceLevel: Yup.string().oneOf(["entry", "intermediate", "expert"], "Select an experience level").required("Experience level is required"),
});

export const openJobEditSchema = postJobSchema.shape({
	skills: Yup.array().of(Yup.string().trim().required("Skill cannot be blank")).required("Skills are required"),
	totalBudget: Yup.string()
		.matches(/^-?(?:\d{1,10}(?:\.\d{0,2})?|\.\d{1,2})$/, "Enter an amount with up to 10 digits and 2 decimal places")
		.required("Budget is required"),
});
