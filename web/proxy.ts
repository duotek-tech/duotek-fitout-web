import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// A password in front of the whole website until its release.
//
//   SITE_PASSWORD  the password. It is set at the hosting company, never in this repository.
//   SITE_ACCESS    "open" takes the password page away, only after the owner has approved the release.
//
// Without both, nobody gets in, so a forgotten setting cannot open the website by accident. Vercel has
// its own login in front of the preview, and "next dev" runs only on the developer's computer.

const COOKIE = "preview";
const DAYS = 30;

const isOpen = () => process.env.SITE_ACCESS === "open" || process.env.VERCEL === "1" || process.env.NODE_ENV === "development";
const digest = (text: string) => createHash("sha256").update(`duotek-interiors:${text}`).digest("hex");
const isSame = (a: string, b: string) => timingSafeEqual(Buffer.from(digest(a)), Buffer.from(digest(b)));

export async function proxy(request: NextRequest) {
  if (isOpen()) return NextResponse.next();
  const password = process.env.SITE_PASSWORD?.trim();
  if (!password) return page("The website is not open yet.", 503);

  const token = digest(password);
  const cookie = request.cookies.get(COOKIE)?.value;
  if (cookie && isSame(cookie, token)) {
    const response = NextResponse.next();
    // The network of the hosting company must not keep copies that it would show without a password.
    response.headers.set("Cache-Control", /\.\w+$|^\/_next\//.test(request.nextUrl.pathname) ? "private, max-age=3600" : "private, no-cache");
    response.headers.set("X-Robots-Tag", "noindex");
    return response;
  }

  // To make a picture smaller, Next.js asks this server for the original, without any headers. A request
  // from outside always names the host. The small picture itself is behind the password.
  if (!request.headers.get("host") && /\.(webp|png|jpg)$/.test(request.nextUrl.pathname)) return NextResponse.next();

  if (request.method !== "POST") return page("Please enter the password to see the website.", 401, true);
  const entry = await request.formData().then((form) => form.get("password"), () => null);
  if (typeof entry !== "string" || !isSame(entry.trim(), password)) {
    // Slows down programs that try many passwords.
    await new Promise((resolve) => setTimeout(resolve, 1000));
    return page("This password is not right. Please try again.", 401, true, true);
  }
  const isSecure = (request.headers.get("x-forwarded-proto") ?? request.nextUrl.protocol).startsWith("https");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? request.nextUrl.host;
  const { pathname, search } = request.nextUrl;
  const response = NextResponse.redirect(new URL(pathname + search, `http${isSecure ? "s" : ""}://${host}`), 303);
  response.headers.set("Cache-Control", "private, no-store");
  response.headers.append("Set-Cookie", `${COOKIE}=${token}; Path=/; Max-Age=${DAYS * 86400}; HttpOnly; SameSite=Lax${isSecure ? "; Secure" : ""}`);
  return response;
}

/** The page stands alone, because every other file of the website is closed as well. */
function page(text: string, status: number, hasForm = false, isError = false) {
  const form = `<form method="post"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="current-password" required autofocus${isError ? ' aria-invalid="true" aria-describedby="text"' : ""}><button>Open the website</button></form>`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Duotek Interiors</title><style>
*{box-sizing:border-box}body{margin:0;min-height:100svh;display:grid;place-items:center;padding:24px;background:#faf9f5;color:#171717;font:16px/1.5 "Instrument Sans",system-ui,sans-serif}
main{width:100%;max-width:360px}h1{margin:0 0 8px;font:600 26px/1.2 Syne,"Instrument Sans",system-ui,sans-serif}p{margin:0 0 28px;color:#55524c}p.error{color:#a3201b}
label{display:block;margin-bottom:6px;font-weight:600}input,button{width:100%;min-height:48px;padding:0 14px;border:1px solid #171717;border-radius:2px;font:inherit}input{background:#fff;color:inherit}
button{margin-top:12px;background:#171717;color:#fff;font-weight:600;cursor:pointer}:focus-visible{outline:3px solid #8a6a4f;outline-offset:2px}
</style></head><body><main><h1>Duotek Interiors</h1><p id="text"${isError ? ' class="error" role="alert"' : ""}>${text}</p>${hasForm ? form : ""}</main></body></html>`;
  return new NextResponse(html, { status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex" } });
}
