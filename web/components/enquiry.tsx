"use client";

import { type SyntheticEvent, useRef, useState } from "react";
import { contact, enquiry } from "@/content/home";
import { track } from "@/lib/analytics";
import { sendEnquiry } from "@/lib/enquiry";
import { Reveal } from "./reveal";
import { Words } from "./words";

const label = "font-label text-label-sm uppercase";
const { fields } = enquiry;
type Errors = { name?: string; email?: string };

/** An email to Duotek with the details, for the visitor's own email app. Only used if sending fails. */
function draft(data: FormData) {
  const lines = (["name", "email", "company", "area", "notes"] as const)
    .map((name) => [fields[name].label.replace(" *", ""), String(data.get(name)).trim()])
    .filter(([, value]) => value)
    .map(([title, value]) => `${title}: ${value}`);
  return `mailto:${contact.email}?subject=${encodeURIComponent(enquiry.subject)}&body=${encodeURIComponent(lines.join("\r\n\r\n"))}`;
}

/** The form checks what is typed and sends it to Duotek, see lib/enquiry.ts. */
export function Enquiry() {
  const [errors, setErrors] = useState<Errors>({});
  const [state, setState] = useState<"open" | "sending" | "sent" | "failed">("open");
  /** The same details as an email, for when sending fails. */
  const [email, setEmail] = useState("");
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = async (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (state === "sending") return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const found: Errors = {};
    if (!String(data.get("name")).trim()) found.name = fields.name.error;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email")).trim())) found.email = fields.email.error;
    setErrors(found);
    const first = found.name ? "name" : found.email ? "email" : null;
    if (first) {
      setState("open");
      (form.elements.namedItem(first) as HTMLInputElement).focus();
      return;
    }
    setState("sending");
    try {
      await sendEnquiry(data);
      form.reset();
      setState("sent");
      track("generate_lead");
    } catch {
      setEmail(draft(data));
      setState("failed");
    }
  };
  const onInput = (event: SyntheticEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    setState((now) => (now === "sending" ? now : "open"));
    if (name in errors) setErrors((all) => ({ ...all, [name]: undefined }));
  };

  return (
    <section id="enquiry" tabIndex={-1} aria-labelledby="enquiry-title" className="enquiry-wall relative overflow-clip text-on-surface outline-none">
      <div aria-hidden="true" className="enquiry-light" />
      <div className="room-gutter relative grid items-start gap-gutter-xl py-section lg:grid-cols-12 lg:py-28">
        <Reveal className="flex flex-col gap-gutter-md lg:col-span-5">
          <p className={`${label} rise text-on-secondary-container`}>{enquiry.kicker}</p>
          <h2 id="enquiry-title" className="type-section font-display font-semibold">
            <Words text={enquiry.title} />
          </h2>
          <p className="rise max-w-[44ch] text-body-md text-pretty lg:text-body-lg">{enquiry.intro}</p>
          <div className="rise mt-gutter-lg border-t border-on-surface/25 pt-gutter-md">
            <p className={`${label} text-on-surface`}>{enquiry.direct.kicker}</p>
            <dl className="mt-gutter-sm grid grid-cols-[auto_1fr] gap-x-gutter-lg gap-y-2 text-body-md">
              <dt>{enquiry.direct.phone}</dt>
              <dd>
                <a href={`tel:${contact.phone.value}`} className="nav-link">
                  {contact.phone.label}
                </a>
              </dd>
              <dt>{enquiry.direct.email}</dt>
              <dd>
                <a href={`mailto:${contact.email}`} className="nav-link">
                  {contact.email}
                </a>
              </dd>
              <dt>{enquiry.direct.address}</dt>
              <dd>
                <a href={contact.map} className="nav-link">
                  {contact.street}, {contact.city}
                </a>
              </dd>
              <dt>{enquiry.direct.hours}</dt>
              <dd>{contact.hours}</dd>
            </dl>
          </div>
        </Reveal>

        <form ref={formRef} noValidate onSubmit={onSubmit} onInput={onInput} className="enquiry-paper grid gap-gutter-lg p-5 sm:grid-cols-2 sm:p-gutter-xl lg:col-span-7">
          <Field name="name" label={fields.name.label} error={errors.name} autoComplete="name" required />
          <Field name="email" type="email" label={fields.email.label} placeholder={fields.email.placeholder} error={errors.email} autoComplete="email" required />
          <Field name="company" label={fields.company.label} autoComplete="organization" />
          <Field name="area" label={fields.area.label} placeholder={fields.area.placeholder} />
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-label-lg">{fields.notes.label}</span>
            <textarea name="notes" rows={4} maxLength={1000} placeholder={fields.notes.placeholder} className="field resize-y" />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-gutter-md sm:col-span-2">
            <p className="text-body-sm text-on-surface-variant">
              {enquiry.note}{" "}
              <a href={enquiry.privacy.href} className="underline underline-offset-4">
                {enquiry.privacy.label}
              </a>
            </p>
            {/* Real visitors never see this box. Programs that fill in every field are sorted out by it. */}
            <input type="checkbox" name="botcheck" tabIndex={-1} aria-hidden="true" className="hidden" />
            <button type="submit" aria-disabled={state === "sending"} className="button-fill button-dark cursor-pointer aria-disabled:cursor-default">
              {state === "sending" ? enquiry.sending : enquiry.submit}
            </button>
          </div>
          <p role="status" data-shown={state === "sent" || state === "failed"} className="enquiry-result text-body-md sm:col-span-2">
            {state === "sent" && enquiry.sent}
            {state === "failed" && (
              <span>
                {enquiry.failed}{" "}
                <a href={email} className="underline underline-offset-4">
                  {enquiry.failedLink}
                </a>
                .
              </span>
            )}
          </p>
        </form>
      </div>
    </section>
  );
}

function Field({ name, label, error, ...input }: { name: string; label: string; error?: string } & React.ComponentProps<"input">) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-label-lg">{label}</span>
      <input name={name} type="text" maxLength={200} aria-invalid={error ? true : undefined} aria-describedby={error ? `${name}-error` : undefined} className="field" {...input} />
      {error && (
        <span id={`${name}-error`} className="text-body-sm text-error">
          {error}
        </span>
      )}
    </label>
  );
}
