import EmbeddedPostgres from "embedded-postgres";
import fs from "fs";
import path from "path";

const dataDir = path.resolve("data/pg");
const port = Number(process.env.PG_PORT || 5432);
const user = process.env.PG_USER || "postgres";
const password = process.env.PG_PASSWORD || "postgres";

fs.mkdirSync(dataDir, { recursive: true });

const pg = new EmbeddedPostgres({
  databaseDir: dataDir,
  user,
  password,
  port,
  persistent: true,
  onLog: (message) => process.stdout.write(`[pg] ${message}`),
  onError: (message) => process.stderr.write(`[pg:err] ${message}`),
});

const alreadyInitialized = fs.existsSync(path.join(dataDir, "PG_VERSION"));

if (!alreadyInitialized) {
  console.log("Initializing embedded Postgres cluster...");
  await pg.initialise();
} else {
  console.log("Using existing embedded Postgres data directory...");
}

console.log(`Starting Postgres on port ${port}...`);
await pg.start();

try {
  await pg.createDatabase("pg_correspondence");
  console.log("Created database pg_correspondence");
} catch (error) {
  const message = String(error?.message || error);
  if (/already exists/i.test(message)) {
    console.log("Database pg_correspondence already exists");
  } else {
    console.warn("createDatabase note:", message);
  }
}

console.log(`Postgres ready at postgresql://${user}:****@localhost:${port}/pg_correspondence`);
console.log("Leave this process running. Press Ctrl+C to stop.");

const shutdown = async () => {
  try {
    await pg.stop();
  } finally {
    process.exit(0);
  }
};

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);

// Keep alive
await new Promise(() => {});
