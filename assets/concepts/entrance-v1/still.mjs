// Saves the two still pictures of the entrance that the page shows while it loads.
// Usage: node still.mjs <folder whose node_modules has playwright-core> <page address> <output folder>
import { createRequire } from "node:module";
import { join, resolve } from "node:path";
const [, , tools, address, output] = process.argv;
const { chromium } = createRequire(resolve(tools, "package.json"))("playwright-core");
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
await Promise.all(
  [["entrance", 1600, 900, 1], ["entrance-tall", 414, 896, 2]].map(async ([name, width, height, deviceScaleFactor]) => {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
    await page.goto(address);
    await page.waitForFunction(() => document.querySelector("#room")?.dataset.live === "");
    // Keep the layout, hide everything but the picture.
    await page.addStyleTag({ content: "body * { visibility: hidden !important } canvas { visibility: visible !important }" });
    await page.waitForTimeout(6000);
    await page.screenshot({ path: join(output, `${name}.png`) });
  }),
);
await browser.close();
