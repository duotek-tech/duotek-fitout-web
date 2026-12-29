"use client";

import { type SyntheticEvent, useRef, useState } from "react";
import { contact, enquiry } from "@/content/home";
import { Reveal } from "./reveal";
import { Words } from "./words";

const label = "font-label text-label-sm uppercase";
const { fields } = enquiry;
type Errors = { name?: string; email?: string };

/** An email to Duotek with the details, for the visitor's own email app. */
function draft(data: FormData) {
  const lines = (["name", "email", "company", "area", "notes"] as const)
    .map((name) => [fields[name].label.replace(" *", ""), String(data.get(name)).trim()])
    .filter(([, value]) => value)
    .map(([title, value]) => `${title}: ${value}`);
  return `mailto:${contact.email}?subject=${encodeURIComponent(enquiry.subject)}&body=${encodeURIComponent(lines.join("\r\n\r\n"))}`;
}

/**
 * The form checks what is typed and opens the visitor's email app with the details. This website
 * sends and stores nothing, and it says so.
 */
export function Enquiry() {
  const [errors, setErrors] = useState<Errors>({});
  const [complete, setComplete] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const onSubmit = (event: SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const found: Errors = {};
    if (!String(data.get("name")).trim()) found.name = fields.name.error;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(data.get("email")).trim())) found.email = fields.email.error;
    setErrors(found);
    setComplete(!found.name && !found.email);
    const first = found.name ? "name" : found.email ? "email" : null;
    if (!first) Object.assign(document.createElement("a"), { href: draft(data) }).click();
    else (event.currentTarget.elements.namedItem(first) as HTMLInputElement).focus();
  };
  const onInput = (event: SyntheticEvent<HTMLFormElement>) => {
    const { name } = event.target as HTMLInputElement;
    setComplete(false);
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
            <p className={`${label} text-on-secondary-container`}>{enquiry.direct.kicker}</p>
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
            <p className="text-body-sm text-on-surface-variant">{enquiry.note}</p>
            <button type="submit" className="button-fill button-dark cursor-pointer">
              {enquiry.submit}
            </button>
          </div>
          <p role="status" data-shown={complete} className="enquiry-result text-body-md sm:col-span-2">
            {complete && (
              <>
                {enquiry.result}{" "}
                <a href={`mailto:${contact.email}`} className="underline underline-offset-4">
                  {contact.email}
                </a>
                .
              </>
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
