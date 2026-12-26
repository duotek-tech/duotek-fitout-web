import { Go } from "@/components/go";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { notFound } from "@/content/home";
import { isComplete } from "@/lib/parts";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1} className="room-gutter flex flex-1 flex-col items-start justify-center gap-gutter-md py-40 outline-none">
        <p className="font-label text-label-sm text-secondary uppercase">{notFound.kicker}</p>
        <h1 className="type-section font-display font-semibold">{notFound.title}</h1>
        <p className="text-body-lg text-on-surface-variant">{notFound.text}</p>
        <Go href={notFound.link.href} className="button-fill button-dark mt-gutter-md">
          {notFound.link.label}
        </Go>
      </main>
      {isComplete && <SiteFooter />}
    </>
  );
}
