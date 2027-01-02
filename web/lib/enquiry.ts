import { enquiry } from "@/content/home";

// Enquiries go the same way as those from duotek.ae: Web3Forms sends an email to Duotek, and a Google
// Apps Script adds a line to the enquiry sheet. Both addresses are made for use in a public page.
const EMAIL = { url: "https://api.web3forms.com/submit", key: "c4aa15c7-6c6f-4710-814a-abb81bd245cd" };
const SHEET = "https://script.google.com/macros/s/AKfycbyc0VYhFOqkodzfkvNZtUHGO7rGOXL-ZHBbFh49ZEnkLWtJZcZ1ghMaiFB1QpO_Aq68cw/exec";
const PATIENCE = 20_000;

const accepted = async (request: Promise<Response>) => {
  const response = await request;
  const answer = (await response.json()) as { success?: boolean };
  if (!response.ok || !answer.success) throw new Error(`The enquiry was not accepted (${response.status})`);
};

/** Resolves as soon as one of the two has the enquiry, and fails only if neither has it. */
export async function sendEnquiry(form: FormData) {
  const read = (name: string) => String(form.get(name) ?? "").trim();
  const { fields } = enquiry;
  const details = (["company", "area", "notes"] as const)
    .filter((name) => read(name))
    .map((name) => `${fields[name].label}: ${read(name)}`)
    .join("\n\n");
  const person = { name: read("name"), email: read("email"), message: details || "No further details." };

  const email = new FormData();
  Object.entries({ access_key: EMAIL.key, subject: enquiry.subject, from_name: "Duotek Interiors Website", ...person }).forEach(([name, value]) => email.set(name, value));
  // A program ticked the hidden box. Web3Forms drops such messages, and the sheet does not get them.
  const isBot = form.has("botcheck");
  if (isBot) email.set("botcheck", "on");

  // The sheet has the columns of the form on duotek.ae.
  const line = new URLSearchParams({ website: window.location.hostname, page: window.location.pathname, phone: "", service: "Interiors and fit-out", ...person });
  const signal = AbortSignal.timeout(PATIENCE);
  const post = (url: string, body: BodyInit, init?: RequestInit) => accepted(fetch(url, { method: "POST", body, signal, ...init }));
  const sent = [post(EMAIL.url, email, { headers: { Accept: "application/json" } })];
  if (!isBot) sent.push(post(SHEET, line, { keepalive: true }));
  await Promise.any(sent);
}
