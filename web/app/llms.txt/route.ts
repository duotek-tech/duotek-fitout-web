import { about, contact, metadata, process, questions, services } from "@/content/home";
import { services as pages } from "@/content/services";
import { isComplete } from "@/lib/parts";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

const link = (path: string) => (siteUrl ? new URL(path, siteUrl).href : path);

/** A plain summary of the website for AI assistants, see https://llmstxt.org. */
export function GET() {
  const parts = [
    `# ${metadata.siteName}`,
    `> ${metadata.description}`,
    about.text,
    ...(isComplete
      ? [
          "## Services",
          services.items
            .map((item) => `- [${item.title}](${link(`/services/${item.slug}`)}): ${pages.find((page) => page.slug === item.slug)?.lead}`)
            .join("\n"),
          "## Process",
          process.phases.map((phase, index) => `${index + 1}. ${phase.title}: ${phase.description}`).join("\n"),
          "## Questions",
          ...questions.items.map((item) => `### ${item.question}\n\n${item.answer}`),
        ]
      : []),
    "## Contact",
    [
      `- Company: ${contact.company} (${about.group.name})`,
      `- Phone: ${contact.phone.label}`,
      `- Email: ${contact.email}`,
      `- Address: ${contact.street}, ${contact.city}, UAE`,
    ].join("\n"),
  ];
  return new Response(`${parts.join("\n\n")}\n`, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
