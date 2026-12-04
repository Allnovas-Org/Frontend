import * as Yup from "yup";

export const aboutMeSchema = Yup.object().shape({
  bio: Yup.string()
    .required("About Me is required")
    .max(1000, "Maximum 1000 characters"),
  experience: Yup.string(),
  primaryRole: Yup.string().trim().required("Professional title is required").max(100),
  shortBio: Yup.string().trim().required("Short bio is required").test("words", "Use no more than 20 words", (value) => !value || value.trim().split(/\s+/).length <= 20),
  availability: Yup.string(),
});
