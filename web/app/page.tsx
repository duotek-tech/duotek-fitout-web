import type { Metadata } from "next";
import { About } from "@/components/about";
import { Data } from "@/components/data";
import { Enquiry } from "@/components/enquiry";
import { Process } from "@/components/process";
import { QuestionList } from "@/components/questions";
import { Reveal } from "@/components/reveal";
import { Room } from "@/components/room";
import { ServiceList } from "@/components/service-list";
import { Services } from "@/components/services";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { Words } from "@/components/words";
import { metadata as content, questions } from "@/content/home";
import { isComplete } from "@/lib/parts";
import { describe, homeData } from "@/lib/site";

export const metadata: Metadata = describe("/", content.title, content.description);

export default function HomePage() {
  return (
    <>
      <Data value={homeData} />
      <SiteHeader home />
      <main id="main-content" tabIndex={-1} className={`flex-1 outline-none ${isComplete ? "" : "overflow-clip"}`}>
        <Room />
        {isComplete && (
          <>
            <Services />
            <ServiceList />
            <Process />
            <About />
            <section id="questions" aria-labelledby="questions-title" className="border-t border-outline-variant bg-surface text-on-surface">
              <div className="room-gutter grid gap-gutter-xl py-section lg:grid-cols-12 lg:py-28">
                <Reveal className="flex flex-col gap-gutter-sm lg:col-span-5">
                  <p className="rise font-label text-label-sm text-secondary uppercase">{questions.kicker}</p>
                  <h2 id="questions-title" className="type-section font-display font-semibold text-balance">
                    <Words text={questions.title} />
                  </h2>
                </Reveal>
                <div className="lg:col-span-7">
                  <QuestionList items={questions.items} name="home" />
                </div>
              </div>
            </section>
            <Enquiry />
          </>
        )}
      </main>
      {isComplete && <SiteFooter home />}
    </>
  );
}
