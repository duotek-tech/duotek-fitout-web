import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { Data } from "@/components/data";
import { Go } from "@/components/go";
import { Icon } from "@/components/icons";
import { Model } from "@/components/model";
import { QuestionList } from "@/components/questions";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Words } from "@/components/words";
import { process } from "@/content/home";
import { findService, servicePages, services } from "@/content/services";
import { stills } from "@/lib/model/stills";
import { isComplete } from "@/lib/parts";
import { describe, serviceData } from "@/lib/site";

const label = "font-label text-label-sm uppercase";

export const dynamicParams = false;
export const generateStaticParams = () => (isComplete ? services.map(({ slug }) => ({ slug })) : []);

export async function generateMetadata({ params }: PageProps<"/services/[slug]">): Promise<Metadata> {
  const service = findService((await params).slug);
  return service ? describe(`/services/${service.slug}`, service.metaTitle, service.metaDescription, service) : {};
}

export default async function ServicePage({ params }: PageProps<"/services/[slug]">) {
  const { slug } = await params;
  const service = findService(slug);
  if (!service) notFound();
  const index = services.indexOf(service);
  const next = services[(index + 1) % services.length];
  const number = (value: number) => String(value).padStart(2, "0");

  return (
    <>
      <Data value={serviceData(service)} />
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="flex-1 bg-surface text-on-surface outline-none">
        <div className="service-hero relative overflow-clip bg-surface-container-low">
          <div className="room-gutter relative z-10 flex flex-col items-start pt-24 pb-gutter-xl lg:min-h-[min(100svh,56rem)] lg:justify-end lg:pt-32 lg:pb-section">
            <Go href="/#all-services" className="button-line -mt-2 mb-gutter-md">
              <Icon name="arrowForward" className="rotate-180 text-title-md" />
              {servicePages.back}
            </Go>
            <Reveal className="flex flex-col items-start lg:max-w-[46%]">
              <p className={`${label} rise text-secondary`}>
                {number(index + 1)} / {number(services.length)}
              </p>
              <h1 className="type-page mt-3 font-display font-semibold">
                <Words text={service.title} />
              </h1>
              <p className="rise mt-gutter-lg max-w-[50ch] text-body-md text-pretty text-on-surface-variant lg:text-body-lg" style={{ "--i": 4 } as CSSProperties}>
                {service.lead}
              </p>
              <Go href={servicePages.cta.href} className="button-fill button-dark mt-gutter-lg">
                {servicePages.cta.label}
                <Icon name="arrowForward" className="text-title-md" />
              </Go>
            </Reveal>
          </div>
          <div className="service-model">
            <Image src={stills[service.phase]} alt={process.phases[service.phase].alt} sizes="(min-width: 1024px) 60vw, 110vw" quality={85} preload className="absolute inset-0 size-full" />
            <Model phase={service.phase} className="absolute inset-0 size-full" />
          </div>
        </div>

        <div className="room-gutter grid gap-section py-section lg:grid-cols-12 lg:gap-gutter-xl lg:py-28">
          <section aria-labelledby="work" className="lg:col-span-7">
            <h2 id="work" className="type-part font-display font-semibold">
              {servicePages.partsTitle}
            </h2>
            <div className="mt-gutter-xl border-b border-outline-variant">
              {service.parts.map((part) => (
                <div key={part.id} id={part.id} tabIndex={-1} className="scroll-mt-20 border-t border-outline-variant outline-none">
                  <Reveal className="grid gap-gutter-sm py-gutter-lg md:grid-cols-[2fr_3fr] md:gap-gutter-lg lg:py-gutter-xl">
                    <h3 className="rise font-display text-title-lg text-balance">{part.title}</h3>
                    <ul role="list" className="service-points">
                      {part.points.map((point, at) => (
                        <li key={point} className="rise text-body-md text-pretty" style={{ "--i": 1 + at } as CSSProperties}>
                          {point}
                        </li>
                      ))}
                    </ul>
                  </Reveal>
                </div>
              ))}
            </div>
          </section>

          <aside aria-labelledby="prepare" className="self-start border border-outline-variant bg-surface-container-low p-gutter-lg lg:sticky lg:top-28 lg:col-span-4 lg:col-start-9">
            <h2 id="prepare" className="font-display text-title-lg">
              {servicePages.prepareTitle}
            </h2>
            <p className="mt-1.5 text-body-sm text-pretty text-on-surface-variant">{servicePages.prepareText}</p>
            <ul role="list" className="mt-gutter-md">
              {service.prepare.map((item) => (
                <li key={item} className="border-t border-outline-variant py-3 text-body-md text-pretty">
                  {item}
                </li>
              ))}
            </ul>
          </aside>
        </div>

        <section aria-labelledby="questions" className="room-gutter grid gap-gutter-xl pb-section lg:grid-cols-12 lg:pb-28">
          <h2 id="questions" className="type-part font-display font-semibold lg:col-span-4">
            {servicePages.questionsTitle}
          </h2>
          <div className="lg:col-span-8">
            <QuestionList items={service.questions} name="service" />
          </div>
        </section>

        <section aria-labelledby="closing" className="bg-surface-container-low">
          <Reveal className="room-gutter grid items-end gap-gutter-lg py-section lg:grid-cols-12 lg:gap-gutter-xl lg:py-28">
            <h2 id="closing" className="type-section font-display font-semibold text-balance lg:col-span-7">
              <Words text={servicePages.closing.title} />
            </h2>
            <div className="rise flex flex-col items-start gap-gutter-lg lg:col-span-5" style={{ "--i": 4 } as CSSProperties}>
              <p className="max-w-[50ch] text-body-md text-pretty text-on-surface-variant lg:text-body-lg">{servicePages.closing.text}</p>
              <Go href={servicePages.cta.href} className="button-fill button-dark">
                {servicePages.cta.label}
                <Icon name="arrowForward" className="text-title-md" />
              </Go>
            </div>
          </Reveal>
        </section>

        <Go href={`/services/${next.slug}`} className="next-service room-gutter block border-t border-outline-variant py-gutter-xl lg:py-section">
          <span className={`${label} text-secondary`}>{servicePages.next}</span>
          <span className="type-part mt-2 flex items-center justify-between gap-gutter-lg font-display font-semibold">
            {next.title}
            <Icon name="arrowForward" className="shrink-0" />
          </span>
        </Go>
      </main>
      <SiteFooter />
    </>
  );
}
