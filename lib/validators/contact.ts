import { z } from "zod";

// The second argument to each rule is the message the form shows when that
// rule fails.
export const leadSchema = z.object({
  fullName: z.string().min(2, "Please enter your full name"),
  email: z.email("Please enter a valid email address"),
  phone: z.string().min(10, "Please enter a phone number with area code"),

  projectDate: z.string().min(1, "Please pick a project date"),

  projectType: z.enum(
    [
      "AERIAL_PHOTOGRAPHY_VIDEOGRAPHY",
      "INSPECTION_AND_SURVEY",
      "THREE_DIMENSIONAL_RENDERING",
      "FPV_SCOUTING",
      "OTHER",
    ],
    "Please choose a service",
  ),

  projectDescription: z
    .string()
    .min(10, "Please describe the project (at least 10 characters)"),

  projectLocation: z.string().min(2, "Please enter the project location"),

  projectBudget: z.string().min(1, "Please enter a budget"),
});

export type LeadFormData = z.infer<typeof leadSchema>;
