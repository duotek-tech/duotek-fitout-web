import type { CSSProperties } from "react";
import { services as texts } from "@/content/home";
import { services } from "@/content/services";
import { Go } from "./go";
import { Icon } from "./icons";
import { Reveal } from "./reveal";
import { Words } from "./words";

/** All groups of services with every service in them, after the wall with the four openings. */
export function ServiceList() {
  return (
    <section id="all-services" tabIndex={-1} aria-labelledby="all-services-title" className="relative scroll-mt-16 bg-surface text-on-surface outline-none">
      <div className="room-gutter py-gutter-xl lg:py-24">
        <Reveal className="grid items-end gap-gutter-sm lg:grid-cols-12 lg:gap-gutter-xl">
          <h2 id="all-services-title" className="type-section font-display font-semibold lg:col-span-7">
            <Words text={texts.list.title} />
          </h2>
          <p className="rise max-w-[40ch] text-body-md text-pretty text-on-surface-variant lg:col-span-5 lg:text-body-lg" style={{ "--i": 3 } as CSSProperties}>
            {texts.list.intro}
          </p>
        </Reveal>
        <ul role="list" className="mt-gutter-lg border-b border-outline-variant lg:mt-gutter-xl">
          {services.map((service) => (
            <li key={service.slug} className="service-row border-t border-outline-variant">
              <Reveal className="grid gap-x-gutter-xl gap-y-1.5 py-5 md:grid-cols-2 lg:grid-cols-12 lg:py-6">
                <h3 className="type-part rise font-display font-semibold lg:col-span-5">
                  <Go href={`/services/${service.slug}`} className="service-name">
                    {/* The arrow stays beside the last word. */}
                    {service.title.replace(/\S+$/, "")}
                    <span className="whitespace-nowrap">
                      {service.title.match(/\S+$/)}
                      <Icon name="arrowForward" />
                    </span>
                  </Go>
                </h3>
                <p className="rise hidden text-body-md text-pretty text-on-surface-variant lg:col-span-3 lg:block lg:pt-2" style={{ "--i": 1 } as CSSProperties}>
                  {service.summary}
                </p>
                <ul role="list" className="rise md:pt-1 lg:col-span-4" style={{ "--i": 2 } as CSSProperties}>
                  {service.parts.map((part) => (
                    <li key={part.id}>
                      <Go href={`/services/${service.slug}#${part.id}`} className="nav-link service-part inline-block text-body-md focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary">
                        {part.title}
                      </Go>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
