/**
 * Mints a session cookie for local verification and smoke testing.
 *
 *   npx tsx --env-file=.env scripts/dev-session.ts admin@pgcollege.ui.edu.ng
 *
 * Prints a `Cookie:` header you can pass to curl or paste into the browser's
 * devtools. Refuses to run when NODE_ENV is production — this is a development
 * convenience, not a back door.
 */

import { PrismaClient } from "@prisma/client";
import { createHash, randomBytes } from "node:crypto";
import { SignJWT } from "jose";

if (process.env.NODE_ENV === "production") {
  console.error("Refusing to mint a session outside development.");
  process.exit(1);
}

const prisma = new PrismaClient();

async function main() {
  const email = (
    process.argv[2] ?? "admin@pgcollege.ui.edu.ng"
  ).toLowerCase();

  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, role: true },
  });

  if (!user) {
    console.error(`No user with email ${email}`);
    process.exit(1);
  }

  const maxAge = Number.parseInt(process.env.SESSION_MAX_AGE ?? "28800", 10);
  const raw = randomBytes(32).toString("base64url");

  const session = await prisma.session.create({
    data: {
      userId: user.id,
      tokenHash: createHash("sha256").update(raw).digest("hex"),
      ipAddress: "127.0.0.1",
      userAgent: "dev-session-script",
      expiresAt: new Date(Date.now() + maxAge * 1000),
    },
    select: { id: true },
  });

  const secret = new TextEncoder().encode(process.env.AUTH_SECRET);
  const now = Math.floor(Date.now() / 1000);
  const jwt = await new SignJWT({ sid: session.id })
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setSubject(user.id)
    .setIssuer("pgcms")
    .setAudience("pgcms:web")
    .setIssuedAt(now)
    .setExpirationTime(now + maxAge)
    .sign(secret);

  console.log(`pgcms_session=${jwt}`);
  console.error(`\n# signed in as ${user.email} (${user.role})`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
