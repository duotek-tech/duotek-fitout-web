import { about, contact, metadata, process, questions } from "@/content/home";
import { services } from "@/content/services";
import { isComplete } from "@/lib/parts";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";

const link = (path: string) => new URL(path, siteUrl).href;

/** A plain summary of the website for AI assistants, see https://llmstxt.org. */
export function GET() {
  const parts = [
    `# ${metadata.siteName}`,
    `> ${metadata.description}`,
    about.text,
    ...(isComplete
      ? [
          "## Services",
          ...services.map((item) =>
            [`### [${item.title}](${link(`/services/${item.slug}`)})`, item.summary, ...item.parts.map((part) => `- ${part.title}: ${part.points.join("; ")}`)].join("\n"),
          ),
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
