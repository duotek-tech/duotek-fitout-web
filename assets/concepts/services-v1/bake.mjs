// Runs bake.html in Google Chrome and saves the light picture as PNG. Needs Node 24 or newer,
// which can read bays.ts directly.
// Usage: node bake.mjs <folder whose node_modules has playwright-core> <output.png> [passes]
import { createRequire } from "node:module";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { GEOMETRY } from "../../../web/lib/services/bays.ts";
const [, , tools, output, passes = "220"] = process.argv;
const { chromium } = createRequire(resolve(tools, "package.json"))("playwright-core");
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage();
page.on("pageerror", (error) => console.error(error.message));
await page.addInitScript((code) => (window.GEOMETRY = code), GEOMETRY);
await page.goto(new URL(`bake.html?passes=${passes}`, import.meta.url).href);
await page.waitForFunction(() => document.title.startsWith("done"), null, { timeout: 100_000 });
const data = await page.evaluate(() => document.getElementById("c").toDataURL("image/png"));
writeFileSync(output, Buffer.from(data.split(",")[1], "base64"));
console.log(await page.title());
await browser.close();
