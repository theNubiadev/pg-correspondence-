/**
 * Renders key pages in headless Chrome with a dev session and saves screenshots.
 *
 *   npx tsx --env-file=.env scripts/smoke-screenshots.ts
 *
 * Each shot is taken as a specific user, because the dashboard is scoped: the
 * Provost's office sees the whole register, a department sees only its own queue,
 * and the two layouts have to be checked separately.
 */

import { execSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import puppeteer from "puppeteer-core";

const BASE = process.env.BASE_URL ?? "http://localhost:3000";
const CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

type Shot = {
  as: string;
  path: string;
  name: string;
  width?: number;
  height?: number;
};

const SHOTS: Shot[] = [
  { as: "staff@pgcollege.ui.edu.ng", path: "/dashboard", name: "dashboard-provost" },
  { as: "finance@pgcollege.ui.edu.ng", path: "/dashboard", name: "dashboard-finance" },
  {
    as: "admin@pgcollege.ui.edu.ng",
    path: "/correspondence?view=awaiting",
    name: "register-awaiting",
  },
  {
    as: "staff@pgcollege.ui.edu.ng",
    path: "/dashboard",
    name: "dashboard-tablet",
    width: 1024,
    height: 900,
  },
];

const sessions = new Map<string, string>();

function sessionFor(email: string): string {
  const cached = sessions.get(email);
  if (cached) return cached;

  const cookie = execSync(
    `npx tsx --env-file=.env scripts/dev-session.ts ${email} 2>/dev/null`,
    { encoding: "utf8" },
  )
    .split("\n")
    .find((line) => line.startsWith("pgcms_session="))
    ?.trim();

  if (!cookie) throw new Error(`Could not mint a dev session for ${email}`);
  const value = cookie.slice("pgcms_session=".length);
  sessions.set(email, value);
  return value;
}

async function main() {
  mkdirSync(".screenshots", { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ["--hide-scrollbars"],
  });

  try {
    for (const shot of SHOTS) {
      const page = await browser.newPage();
      await page.setViewport({
        width: shot.width ?? 1440,
        height: shot.height ?? 960,
      });
      await page.setCookie({
        name: "pgcms_session",
        value: sessionFor(shot.as),
        domain: "localhost",
        path: "/",
      });

      await page.goto(`${BASE}${shot.path}`, {
        waitUntil: "networkidle2",
        timeout: 60_000,
      });
      await page
        .waitForSelector("main h1", { timeout: 30_000 })
        .catch(() => undefined);
      await new Promise((resolve) => setTimeout(resolve, 1200));

      const out = `.screenshots/${shot.name}.png`;
      await page.screenshot({ path: out });
      console.log(`saved ${out}  (${shot.as} → ${shot.path})`);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
