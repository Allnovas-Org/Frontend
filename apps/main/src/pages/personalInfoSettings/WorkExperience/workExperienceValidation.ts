import * as Yup from "yup";

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const workExperienceValidationSchema = Yup.object().shape({
  work: Yup.array().max(50).of(
    Yup.object().shape({
      jobTitle: Yup.string().trim().max(100).required("Job title is required"),
      company: Yup.string().trim().max(100).required("Company's name is required"),
      jobDescription: Yup.string().trim().max(5000).required("Job description is required"),
      startMonth: Yup.string().required("Start month is required"),
      startYear: Yup.string().required("Start year is required"),
      endMonth: Yup.string().when("stillWorking", {
        is: (val: boolean) => !val,
        then: (schema) => schema.required("End month is required"),
        otherwise: (schema) => schema,
      }),
      endYear: Yup.string().when("stillWorking", {
        is: (val: boolean) => !val,
        then: (schema) => schema.required("End year is required"),
        otherwise: (schema) => schema,
      }),
      stillWorking: Yup.boolean(),
    }).test("chronology", "End date must not precede start date", (entry) => {
      if (!entry || entry.stillWorking || !entry.startYear || !entry.startMonth || !entry.endYear || !entry.endMonth) return true;
      return Number(entry.endYear) * 12 + months.indexOf(entry.endMonth) >= Number(entry.startYear) * 12 + months.indexOf(entry.startMonth);
    })
  ),
});
