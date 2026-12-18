"use client";

import { useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { services, site } from "@/lib/data";

type Values = { name: string; email: string; company: string; service: string; budget: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const web3Key = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY?.trim();
const web3Endpoint = "https://api.web3forms.com/submit";
const subject = "New project enquiry | Velnqora Labs";

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(values.email.trim())) errors.email = "Please enter a valid email address.";
  if (!values.service) errors.service = "Choose a service or select “Not sure yet”.";
  if (values.message.trim().length < 10) errors.message = "Tell us a little more (at least 10 characters).";
  return errors;
}

export function ContactForm({ defaultEmail = "" }: { defaultEmail?: string }) {
  const [values, setValues] = useState<Values>({ name: "", email: defaultEmail, company: "", service: "", budget: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof Values, boolean>>>({});
  const [submitError, setSubmitError] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "accepted">("idle");
  const formRef = useRef<HTMLFormElement>(null);

  const set = (key: keyof Values, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setSubmitError("");
    if (touched[key]) setErrors(validate(next));
  };

  const blur = (key: keyof Values) => {
    setTouched((current) => ({ ...current, [key]: true }));
    setErrors(validate(values));
  };

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status !== "idle") return;

    const nextErrors = validate(values);
    setErrors(nextErrors);
    setTouched({ name: true, email: true, company: true, service: true, budget: true, message: true });
    if (Object.keys(nextErrors).length) {
      setSubmitError("Please review the highlighted fields.");
      const first = Object.keys(nextErrors)[0];
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }

    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (fields.botcheck) return;
    setSubmitError("");
    setStatus("sending");
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 20000);
    try {
      const response = await fetch(web3Endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(fields),
        signal: controller.signal,
      });
      if (!response.ok) throw new Error("Submission failed");
      const result = await response.json();
      if (result.success !== true) throw new Error("Submission unconfirmed");
      setStatus("accepted");
    } catch {
      setStatus("idle");
      setSubmitError(`We couldn't confirm your enquiry. Your details are still here. Please try again later or email ${site.email} directly.`);
    } finally {
      window.clearTimeout(timeout);
    }
  }

  if (!web3Key) {
    return (
      <div id="contact-form" className="form-card">
        <h2 className="display-3">Email us about your project</h2>
        <p>The enquiry form is temporarily unavailable. Send your project details to our team directly.</p>
        <a className="link-arrow" href={`mailto:${site.email}`}>{site.email}</a>
      </div>
    );
  }

  if (status === "accepted") {
    return (
      <div id="contact-form" className="success-panel" role="status">
        <h2>Thank you, {values.name.trim()}.</h2>
        <p>Your project enquiry has been submitted.</p>
      </div>
    );
  }

  const fieldProps = (key: keyof Values) => ({
    id: `cf-${key}`,
    name: key,
    value: values[key],
    disabled: status === "sending",
    onChange: (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => set(key, event.target.value),
    onBlur: () => blur(key),
    "aria-invalid": touched[key] && !!errors[key],
    "aria-describedby": touched[key] && errors[key] ? `cf-${key}-err` : undefined,
  });

  const error = (key: keyof Values) =>
    touched[key] && errors[key] ? (
      <span id={`cf-${key}-err`} className="field-error">
        {errors[key]}
      </span>
    ) : null;

  return (
    <form
      id="contact-form"
      ref={formRef}
      className="form-card"
      action={web3Endpoint}
      method="post"
      onSubmit={onSubmit}
      aria-label="Project enquiry form"
    >
      <input type="hidden" name="access_key" value={web3Key} />
      <input type="hidden" name="subject" value={subject} />
      <input type="checkbox" name="botcheck" hidden tabIndex={-1} />
      <p className="form-note">Web3Forms forwards your enquiry to our team. Please leave out passwords and sensitive information.</p>
      <div className="form-grid">
        <div className="field">
          <label htmlFor="cf-name">Name</label>
          <input type="text" minLength={2} autoComplete="name" required {...fieldProps("name")} />
          {error("name")}
        </div>
        <div className="field">
          <label htmlFor="cf-email">Email</label>
          <input type="email" autoComplete="email" inputMode="email" required {...fieldProps("email")} />
          {error("email")}
        </div>
        <div className="field">
          <label htmlFor="cf-company">
            Company <span className="optional">(optional)</span>
          </label>
          <input type="text" autoComplete="organization" {...fieldProps("company")} />
        </div>
        <div className="field">
          <label htmlFor="cf-service">Service</label>
          <select required {...fieldProps("service")}>
            <option value="">Choose a service</option>
            {services.map((service) => (
              <option key={service.slug} value={service.title}>
                {service.title}
              </option>
            ))}
            <option value="Not sure yet">Not sure yet</option>
          </select>
          {error("service")}
        </div>
        <div className="field full">
          <label htmlFor="cf-budget">
            Project budget <span className="optional">(optional)</span>
          </label>
          <input type="text" autoComplete="off" placeholder="Share an estimated range or say “to be discussed”" {...fieldProps("budget")} />
        </div>
        <div className="field full">
          <label htmlFor="cf-message">Project description</label>
          <textarea minLength={10} required placeholder="What are you looking to build, improve, or explore?" {...fieldProps("message")} />
          {error("message")}
        </div>
        {submitError && (
          <p className="form-status form-status--error full" role="alert">
            {submitError}
          </p>
        )}
        <div className="full">
          <button type="submit" className="btn btn--primary" disabled={status === "sending"}>
            {status === "sending" ? "Sending..." : "Send enquiry"}
          </button>
        </div>
      </div>
    </form>
  );
}
