"use client";

import { useState, type ReactNode } from "react";
import { useForm, type FieldError } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, Mail, Phone, XIcon } from "lucide-react";

import Section from "@/components/ui/Section";
import { api } from "@/lib/api";
import { business } from "@/lib/site";
import { LeadFormData, leadSchema } from "@/lib/validators/contact";

const nextSteps = [
  "We review your request and the project location.",
  "We call to go over what you need captured.",
  "You get pricing and scheduling options.",
];

export default function Contact() {
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<LeadFormData>({
    resolver: zodResolver(leadSchema),
  });

  const inputClass =
    "w-full rounded-md border border-border bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-primary/40 aria-invalid:border-destructive";

  async function onSubmit(data: LeadFormData) {
    try {
      setLoading(true);
      setError("");
      setSuccess(false);

      // The server sets status to NEW itself (LeadService.toEntity).
      await api.post("/api/leads", data);

      setSuccess(true);
      reset();
    } catch {
      setError(
        `The request didn't go through. Try again, or call us at ${business.phoneDisplay}.`,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Section
      id="contact"
      tone="band"
      title="Request a consultation"
      intro="Tell us about your project. We reply within 24–48 hours."
    >
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="space-y-5"
        >
          <div className="grid gap-5 md:grid-cols-2">
            <Field id="fullName" label="Full name" error={errors.fullName}>
              <input
                id="fullName"
                {...register("fullName")}
                autoComplete="name"
                aria-invalid={!!errors.fullName}
                className={inputClass}
              />
            </Field>
            <Field id="email" label="Email" error={errors.email}>
              <input
                id="email"
                {...register("email")}
                type="email"
                autoComplete="email"
                aria-invalid={!!errors.email}
                className={inputClass}
              />
            </Field>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <Field id="phone" label="Phone" error={errors.phone}>
              <input
                id="phone"
                {...register("phone")}
                type="tel"
                autoComplete="tel"
                aria-invalid={!!errors.phone}
                className={inputClass}
              />
            </Field>
            <Field
              id="projectDate"
              label="Preferred project date"
              error={errors.projectDate}
            >
              <input
                id="projectDate"
                type="date"
                {...register("projectDate")}
                aria-invalid={!!errors.projectDate}
                className={inputClass}
              />
            </Field>
          </div>

          <Field id="projectType" label="Service" error={errors.projectType}>
            <select
              id="projectType"
              {...register("projectType")}
              aria-invalid={!!errors.projectType}
              className={inputClass}
            >
              <option value="AERIAL_PHOTOGRAPHY_VIDEOGRAPHY">
                Aerial photography / videography
              </option>
              <option value="INSPECTION_AND_SURVEY">Inspection / survey</option>
              <option value="THREE_DIMENSIONAL_RENDERING">3D modeling</option>
              <option value="FPV_SCOUTING">FPV scouting</option>
              <option value="OTHER">Other</option>
            </select>
          </Field>

          <Field
            id="projectDescription"
            label="Project description"
            error={errors.projectDescription}
          >
            <textarea
              id="projectDescription"
              {...register("projectDescription")}
              placeholder="What needs to be captured, and what will you use it for?"
              aria-invalid={!!errors.projectDescription}
              className={inputClass + " min-h-[140px]"}
            />
          </Field>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              id="projectLocation"
              label="Location"
              error={errors.projectLocation}
            >
              <input
                id="projectLocation"
                {...register("projectLocation")}
                placeholder="City or address"
                aria-invalid={!!errors.projectLocation}
                className={inputClass}
              />
            </Field>
            <Field id="projectBudget" label="Budget" error={errors.projectBudget}>
              <input
                id="projectBudget"
                {...register("projectBudget")}
                placeholder="e.g. $300"
                aria-invalid={!!errors.projectBudget}
                className={inputClass}
              />
            </Field>
          </div>

          <button
            disabled={loading}
            className="w-full rounded-md bg-primary py-3 font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {loading ? "Sending request…" : "Send request"}
          </button>

          {success && (
            <p className="flex items-center gap-2 text-sm text-green-400" role="status">
              <CheckIcon className="size-4" aria-hidden="true" />
              Request sent. We&apos;ll be in touch within 24–48 hours.
            </p>
          )}

          {error && (
            <p className="flex items-center gap-2 text-sm text-red-400" role="alert">
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </form>

        <aside className="h-fit rounded-2xl border border-border bg-card p-6 md:p-8">
          <h3 className="text-2xl font-bold tracking-tight">What happens next</h3>

          <ol className="mt-6 space-y-5">
            {nextSteps.map((step, i) => (
              <li key={step} className="flex gap-4">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full border border-primary/50 text-sm font-semibold text-primary">
                  {i + 1}
                </span>
                <p className="pt-0.5 text-muted-foreground">{step}</p>
              </li>
            ))}
          </ol>

          <div className="mt-8 space-y-3 border-t border-border pt-6">
            <p className="text-sm text-muted-foreground">
              Prefer to talk it through?
            </p>
            <a
              href={business.phoneHref}
              className="flex items-center gap-3 font-medium transition-colors hover:text-primary"
            >
              <Phone className="size-4 text-primary" aria-hidden="true" />
              {business.phoneDisplay}
            </a>
            <a
              href={`mailto:${business.email}`}
              className="flex items-center gap-3 font-medium transition-colors hover:text-primary"
            >
              <Mail className="size-4 text-primary" aria-hidden="true" />
              {business.email}
            </a>
          </div>
        </aside>
      </div>
    </Section>
  );
}

// A label above the field and the zod message below it.
function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: FieldError;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      {children}
      {error?.message && (
        <p className="mt-1 text-xs text-red-400">{error.message}</p>
      )}
    </div>
  );
}
