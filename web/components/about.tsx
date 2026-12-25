import Image from "next/image";
import type { CSSProperties } from "react";
import { about, hero } from "@/content/home";
import acoustic from "@/public/about/acoustic.webp";
import joinery from "@/public/about/joinery.webp";
import mep from "@/public/about/mep.webp";
import { Icon } from "./icons";
import { Reveal } from "./reveal";
import { Words } from "./words";

const pictures = [mep, acoustic, joinery];
const label = "font-label text-label-sm uppercase";

export function About() {
  const words = about.text.split(" ");
  return (
    <section id="about" tabIndex={-1} aria-labelledby="about-title" className="overflow-clip bg-surface text-on-surface outline-none">
      <div className="room-gutter py-section lg:py-28">
        <Reveal className="flex flex-col gap-gutter-sm">
          <p className={`${label} rise text-secondary`}>{about.kicker}</p>
          <h2 id="about-title" className="type-section max-w-[17em] font-display font-semibold text-balance">
            <Words text={about.title} />
          </h2>
        </Reveal>

        {/* Three disciplines slide together into one picture while the visitor scrolls. */}
        <div className="slabs mt-gutter-xl lg:mt-section">
          <p className={`${label} mb-gutter-md flex items-center gap-2 text-secondary`}>
            <span aria-hidden="true" className="size-1.5 rounded-full bg-secondary" />
            {hero.conceptLabel}
          </p>
          <ul role="list" className="grid grid-cols-3">
            {about.disciplines.map((item, index) => (
              <li key={item.name} className="slab" style={{ "--side": index - 1 } as CSSProperties}>
                <div className="slab-picture">
                  <Image src={pictures[index]} alt={item.alt} sizes="33vw" quality={85} className="size-full object-cover" />
                </div>
                <p className="slab-name mt-3 pr-3 font-display text-label-sm text-balance sm:text-title-md lg:text-title-lg">{item.name}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-section grid gap-gutter-xl lg:mt-24 lg:grid-cols-12">
          {/* The words light up one after another. */}
          <p className="statement font-display text-headline-lg-mobile text-pretty lg:col-span-7 lg:text-headline-lg">
            {words.map((word, index) => (
              <span key={index} style={{ "--w": (index / words.length).toFixed(3) } as CSSProperties}>
                {word}{" "}
              </span>
            ))}
          </p>

          <Reveal className="flex flex-col gap-gutter-lg lg:col-span-4 lg:col-start-9">
            <dl className="rise flex flex-col border-t border-outline-variant">
              {about.facts.map((fact) => (
                <div key={fact.name} className="flex flex-wrap justify-between gap-x-gutter-md border-b border-outline-variant py-3">
                  <dt className="text-body-sm text-on-surface-variant">{fact.name}</dt>
                  <dd className="text-label-lg">{fact.value}</dd>
                </div>
              ))}
            </dl>
            <div className="rise" style={{ "--i": 3 } as CSSProperties}>
              <h3 className="font-display text-title-lg">{about.group.name}</h3>
              <p className="mt-1.5 text-body-md text-pretty text-on-surface-variant">{about.group.text}</p>
              <a href={about.group.link.href} className="button-line mt-1.5">
                {about.group.link.label}
                <Icon name="arrowForward" className="text-title-md" />
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
