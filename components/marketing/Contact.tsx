"use client";

import { useState, type ReactNode } from "react";
import { useForm, type FieldError } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckIcon, Mail, MapPin, Phone, XIcon } from "lucide-react";

import Section from "@/components/ui/Section";
import { api } from "@/lib/api";
import { business } from "@/lib/site";
import { cn } from "@/lib/utils";
import { LeadFormData, leadSchema } from "@/lib/validators/contact";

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

  // Focus styling comes from the global :focus-visible outline in
  // globals.css, so keyboard users see the same ring everywhere.
  const inputClass =
    "w-full rounded-md border border-input bg-background px-3 py-2.5 text-foreground placeholder:text-muted-foreground/80 aria-invalid:border-destructive";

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
        `Your request wasn't sent. Try again, or call ${business.phoneDisplay}.`,
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <Section
      id="contact"
      tone="band"
      title="Request a quote"
      intro="Tell us about the property and what you need. We reply within 24–48 hours."
    >
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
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
              label="Preferred date"
              error={errors.projectDate}
            >
              <input
                id="projectDate"
                type="date"
                {...register("projectDate")}
                aria-invalid={!!errors.projectDate}
                className={cn(inputClass, "[color-scheme:dark]")}
              />
            </Field>
          </div>

          <Field id="projectType" label="Service" error={errors.projectType}>
            {/* Starts on an empty choice so nobody sends the first service by
                accident; the schema rejects "" with "Please choose a
                service". */}
            <select
              id="projectType"
              {...register("projectType")}
              defaultValue=""
              aria-invalid={!!errors.projectType}
              className={inputClass}
            >
              <option value="" disabled>
                Choose a service
              </option>
              <option value="AERIAL_PHOTOGRAPHY_VIDEOGRAPHY">
                Aerial photography and video
              </option>
              <option value="INSPECTION_AND_SURVEY">
                Roof or construction inspection
              </option>
              <option value="THREE_DIMENSIONAL_RENDERING">3D site model</option>
              <option value="FPV_SCOUTING">FPV fly-through</option>
              <option value="OTHER">Something else</option>
            </select>
          </Field>

          <Field
            id="projectDescription"
            label="What do you need?"
            error={errors.projectDescription}
          >
            <textarea
              id="projectDescription"
              {...register("projectDescription")}
              placeholder="What should be captured, and what will you use it for?"
              aria-invalid={!!errors.projectDescription}
              className={cn(inputClass, "min-h-[140px]")}
            />
          </Field>

          <div className="grid gap-5 md:grid-cols-2">
            <Field
              id="projectLocation"
              label="Property location"
              error={errors.projectLocation}
            >
              <input
                id="projectLocation"
                {...register("projectLocation")}
                placeholder="Address or city"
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
            className="w-full rounded-md bg-primary py-3.5 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:opacity-60 md:w-auto md:px-10"
          >
            {loading ? "Sending request…" : "Send request"}
          </button>

          {success && (
            <p className="flex items-center gap-2 text-sm text-green-400" role="status">
              <CheckIcon className="size-4" aria-hidden="true" />
              Request sent. We&apos;ll reply within 24–48 hours.
            </p>
          )}

          {error && (
            <p className="flex items-center gap-2 text-sm text-destructive" role="alert">
              <XIcon className="size-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </form>

        <aside className="h-fit border-t border-border pt-8 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-10">
          <h3 className="text-2xl font-bold tracking-tight">
            Rather talk it through?
          </h3>
          <p className="mt-3 leading-relaxed text-muted-foreground">
            Call or email with the address and what you have in mind.
          </p>

          <ul className="mt-6 space-y-4">
            <li>
              <a
                href={business.phoneHref}
                className="flex items-center gap-3 text-lg font-medium transition-colors hover:text-primary-soft"
              >
                <Phone className="size-5 text-primary-soft" aria-hidden="true" />
                {business.phoneDisplay}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${business.email}`}
                className="flex items-center gap-3 font-medium break-all transition-colors hover:text-primary-soft"
              >
                <Mail className="size-5 shrink-0 text-primary-soft" aria-hidden="true" />
                {business.email}
              </a>
            </li>
            <li className="flex items-center gap-3 text-muted-foreground">
              <MapPin className="size-5 shrink-0 text-muted-foreground" aria-hidden="true" />
              Based in {business.locality}, flying across {business.areaServed}
            </li>
          </ul>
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
        <p className="mt-1.5 text-sm text-destructive">{error.message}</p>
      )}
    </div>
  );
}
