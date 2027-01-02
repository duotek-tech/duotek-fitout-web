import { ADDRESS } from "./address";

// Google Analytics 4, as the privacy notice of duotek.ae describes it: nothing is loaded from Google until
// the visitor chooses "Accept all cookies". What visitors write in the form is never sent to Google.

/** The measurement ID of this website, "G-…". It is public. Without it nobody is asked and nothing is counted. */
export const GA_ID: string = "G-K4ZBHLLNF3";

export type Choice = "all" | "essential";
type Gtag = (...args: unknown[]) => void;
declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: Gtag;
  }
}

const KEY = "cookie-choice";
const listeners = new Set<() => void>();
/** "ask" shows the message again, although there is a choice. */
let choice: Choice | "ask" | null | undefined;

const tell = () => listeners.forEach((listener) => listener());
export const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};

export function getChoice() {
  if (choice === undefined) {
    try {
      const saved = localStorage.getItem(KEY);
      choice = saved === "all" || saved === "essential" ? saved : null;
    } catch {
      choice = null;
    }
  }
  return choice;
}

export function choose(next: Choice) {
  choice = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // Without storage the choice holds until the page is closed.
  }
  if (next === "essential") forget();
  tell();
}

export function askAgain() {
  choice = "ask";
  tell();
}

/** Only the real website is counted, not copies on other addresses or on the developer's computer. */
export const isCounted = () => window.location.hostname === new URL(ADDRESS).hostname;

/** Prepares Google Analytics. The script itself is loaded by components/analytics.tsx. */
export function startAnalytics() {
  Object.assign(window, { [`ga-disable-${GA_ID}`]: false });
  if (window.gtag) return;
  const queue = (window.dataLayer ??= []);
  window.gtag = function () {
    // Google reads the "arguments" object itself. An array does not work.
    // eslint-disable-next-line prefer-rest-params
    queue.push(arguments);
  };
  window.gtag("consent", "default", { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied", analytics_storage: "granted" });
  window.gtag("js", new Date());
  window.gtag("config", GA_ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
}

/** Stops counting and removes the cookies of Google Analytics. */
function forget() {
  Object.assign(window, { [`ga-disable-${GA_ID}`]: true });
  const domain = new URL(ADDRESS).hostname;
  document.cookie
    .split("; ")
    .map((cookie) => cookie.split("=")[0])
    .filter((name) => name.startsWith("_ga"))
    .forEach((name) => ["", `; domain=.${domain}`].forEach((where) => (document.cookie = `${name}=; max-age=0; path=/${where}`)));
}

/** Counts something that a visitor does. Never pass on names, addresses or what was typed. */
export const track = (event: string, details: Record<string, string> = {}) => window.gtag?.("event", event, details);
