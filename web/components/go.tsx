import Link from "next/link";
import type { ComponentProps } from "react";

/** A link. Pages of this website open without loading everything again; other links are plain ones. */
export function Go({ href, ...rest }: ComponentProps<"a"> & { href: string }) {
  return href.startsWith("/") ? <Link href={href} {...rest} /> : <a href={href} {...rest} />;
}
