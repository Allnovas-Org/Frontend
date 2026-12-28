import * as Yup from "yup";

export const aboutMeSchema = Yup.object().shape({
  bio: Yup.string()
    .required("About Me is required")
    .max(3000, "Maximum 3000 characters"),
  experience: Yup.string(),
  primaryRole: Yup.string().trim().required("Professional title is required").max(100),
  shortBio: Yup.string().trim().required("Short bio is required").max(300, "Maximum 300 characters"),
  availability: Yup.string(),
});
