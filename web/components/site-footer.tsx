import { contact, footer, header } from "@/content/home";
import { services } from "@/content/services";
import { PrivacyChoices } from "./analytics";
import { Go } from "./go";
import { Reveal } from "./reveal";

const label = "font-label text-label-sm uppercase";
const link = "nav-link inline-block text-body-md focus-visible:rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-secondary";

export function SiteFooter({ home = false }: { home?: boolean }) {
  const groups = [
    {
      title: footer.pagesTitle,
      links: [...header.nav, { label: header.cta.label, href: header.cta.href }].map((item) => ({ ...item, href: `${home ? "" : "/"}${item.href}` })),
    },
    {
      title: footer.servicesTitle,
      links: services.map((item) => ({ label: item.title, href: `/services/${item.slug}` })),
    },
    { title: footer.groupTitle, links: footer.groupLinks },
  ];
  return (
    <footer className="overflow-clip bg-surface-container-low text-on-surface">
      <div className="room-gutter pt-section pb-gutter-xl">
        <div className="grid gap-gutter-xl sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <p className="text-body-md">{footer.note}</p>
            <p className="mt-2 max-w-[38ch] text-body-sm text-pretty text-on-surface-variant">{footer.pictures}</p>
            <address className="mt-gutter-md flex flex-col items-start text-body-md not-italic">
              <a href={`tel:${contact.phone.value}`} className={link}>
                {contact.phone.label}
              </a>
              <a href={`mailto:${contact.email}`} className={link}>
                {contact.email}
              </a>
            </address>
          </div>
          {groups.map((group, index) => (
            <nav key={group.title} aria-label={group.title} className={index === 1 ? "lg:col-span-4" : "lg:col-span-2"}>
              <p className={`${label} mb-2 text-secondary`}>{group.title}</p>
              <ul role="list">
                {group.links.map((item) => (
                  <li key={item.href}>
                    <Go href={item.href} className={link}>
                      {item.label}
                    </Go>
                  </li>
                ))}
                {group.title === footer.groupTitle && (
                  <li>
                    <PrivacyChoices className={link} />
                  </li>
                )}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-section text-body-sm text-on-surface-variant">{footer.rights}</p>
        <Reveal early>
          <p className="footer-name mt-gutter-md font-display font-semibold whitespace-nowrap">
            <span className="word">
              <span>{footer.brand}</span>
            </span>
          </p>
        </Reveal>
      </div>
    </footer>
  );
}
