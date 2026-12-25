import type { CSSProperties } from "react";
import { Go } from "./go";
import { Icon } from "./icons";
import { Reveal } from "./reveal";

type Question = {
  question: string;
  answer: string;
  link?: { label: string; href: string } | null;
};

/** Questions that open one by one. The answers are always in the page, also for search engines. */
export function QuestionList({ items, name }: { items: readonly Question[]; name: string }) {
  return (
    <Reveal className="border-b border-outline-variant">
      {items.map((item, index) => (
        <details key={item.question} name={name} open={index === 0} className="question rise group border-t border-outline-variant" style={{ "--i": index * 1.6 } as CSSProperties}>
          <summary className="flex cursor-pointer list-none items-start justify-between gap-gutter-lg py-5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-secondary lg:py-6 [&::-webkit-details-marker]:hidden">
            <h3 className="font-display text-title-md text-pretty lg:text-title-lg">{item.question}</h3>
            <span aria-hidden="true" className="question-mark relative mt-1 size-4 shrink-0 text-secondary" />
          </summary>
          <div className="max-w-[68ch] pb-6 lg:pb-8">
            <p className="text-body-md text-pretty text-on-surface-variant">{item.answer}</p>
            {item.link && (
              <Go href={item.link.href} className="button-line mt-2">
                {item.link.label}
                <Icon name="arrowForward" className="text-title-md" />
              </Go>
            )}
          </div>
        </details>
      ))}
    </Reveal>
  );
}
