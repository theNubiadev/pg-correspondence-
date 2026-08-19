/**
 * Development screenshot harness.
 *
 *   node scripts/shots.mjs [--dark] [--mobile] path [path...]
 *
 * Drives the locally installed Chrome through puppeteer-core (no bundled
 * browser download) using a session cookie minted by scripts/dev-session.ts.
 * Used to eyeball pages during development; not part of the app or its build.
 */

import { mkdir, readFile } from "node:fs/promises";
import puppeteer from "puppeteer-core";

const CHROME =
  process.env.CHROME_PATH ??
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const OUT = ".screenshots";

const args = process.argv.slice(2);
const dark = args.includes("--dark");
const mobile = args.includes("--mobile");
const full = args.includes("--full");
const paths = args.filter((a) => !a.startsWith("--"));
if (paths.length === 0) paths.push("/dashboard");

const cookieHeader = (await readFile("/tmp/pgcms-cookie.txt", "utf8")).trim();
const [name, ...rest] = cookieHeader.split("=");
const value = rest.join("=");

await mkdir(OUT, { recursive: true });

const browser = await puppeteer.launch({
  executablePath: CHROME,
  headless: "shell",
  args: ["--no-sandbox", "--disable-dev-shm-usage", "--force-color-profile=srgb"],
  defaultViewport: mobile
    ? { width: 414, height: 896, deviceScaleFactor: 2 }
    : { width: 1512, height: 950, deviceScaleFactor: 2 },
});

const page = await browser.newPage();
await page.setCookie({ name, value, domain: "localhost", path: "/" });
if (dark) {
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "dark" },
  ]);
}

for (const target of paths) {
  const url = `${BASE}${target}`;
  const label = target.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "") || "root";
  const suffix = `${dark ? "-dark" : ""}${mobile ? "-mobile" : ""}`;
  const file = `${OUT}/${label}${suffix}.png`;

  try {
    await page.goto(url, { waitUntil: "networkidle2", timeout: 60_000 });
    if (dark) {
      await page.evaluate(() => {
        localStorage.setItem("theme", "dark");
        document.documentElement.classList.add("dark");
      });
    }
    // Give charts and entrance animations a beat to settle.
    await new Promise((resolve) => setTimeout(resolve, 1400));
    await page.screenshot({ path: file, fullPage: full });

    const problems = await page.evaluate(() => {
      const overflow = document.documentElement.scrollWidth > window.innerWidth + 1;
      return { overflow, title: document.title };
    });
    console.log(
      `${file}  ${problems.overflow ? "HORIZONTAL OVERFLOW" : "ok"}  "${problems.title}"`,
    );
  } catch (error) {
    console.error(`FAILED ${url}: ${error.message}`);
  }
}

await browser.close();
