"use client";

import { type SyntheticEvent, useRef, useState } from "react";
import { enquiry } from "@/content/home";
import { Icon } from "./icons";
import { Reveal } from "./reveal";
import { Words } from "./words";

const label = "font-label text-label-sm uppercase";
const { fields } = enquiry;
type Errors = { name?: string; email?: string };

/**
 * The form checks what is typed, but it sends nothing: there is no approved recipient yet. It
 * says so before and after the button is pressed. Connect it only to an address the owner
 * has approved, and check the data again on the server.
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
    if (first) (event.currentTarget.elements.namedItem(first) as HTMLInputElement).focus();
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
            <p className="mt-2 max-w-[40ch] text-body-md text-pretty">{enquiry.direct.text}</p>
            <a href={enquiry.direct.link.href} className="button-line">
              {enquiry.direct.link.label}
              <Icon name="arrowForward" className="text-title-md" />
            </a>
          </div>
        </Reveal>

        <form ref={formRef} noValidate onSubmit={onSubmit} onInput={onInput} className="enquiry-paper grid gap-gutter-lg p-5 sm:grid-cols-2 sm:p-gutter-xl lg:col-span-7">
          <Field name="name" label={fields.name.label} error={errors.name} autoComplete="name" required />
          <Field name="email" type="email" label={fields.email.label} placeholder={fields.email.placeholder} error={errors.email} autoComplete="email" required />
          <Field name="company" label={fields.company.label} autoComplete="organization" />
          <Field name="area" label={fields.area.label} placeholder={fields.area.placeholder} />
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-label-lg">{fields.notes.label}</span>
            <textarea name="notes" rows={4} maxLength={2000} placeholder={fields.notes.placeholder} className="field resize-y" />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-gutter-md sm:col-span-2">
            <p className="text-body-sm text-on-surface-variant">{enquiry.note}</p>
            <button type="submit" className="button-fill button-dark cursor-pointer">
              {enquiry.submit}
            </button>
          </div>
          <p role="status" data-shown={complete} className="enquiry-result text-body-md sm:col-span-2">
            {complete && enquiry.result}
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
