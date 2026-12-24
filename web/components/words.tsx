import type { CSSProperties } from "react";

/**
 * Splits a heading into words that can move one by one. "&" stays with the word after
 * it. On phones a long hyphenated word may break at its hyphens. Screen readers get the
 * plain sentence.
 */
export function Words({ text }: { text: string }) {
  const words = text
    .replaceAll("& ", "&\u00a0")
    .split(" ")
    .map((word) => (word.length > 10 ? word.split(/(?<=-)/) : [word]));
  const before = words.map((_, index) => words.slice(0, index).flat().length);
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((parts, index) => (
          <span key={index}>
            <span className="md:whitespace-nowrap">
              {parts.map((part, offset) => (
                <span key={offset} className="word">
                  <span style={{ "--i": before[index] + offset } as CSSProperties}>{part}</span>
                </span>
              ))}
            </span>{" "}
          </span>
        ))}
      </span>
    </>
  );
}
