const { loadEnvConfig } = require("@next/env");
const { spawnSync } = require("node:child_process");

loadEnvConfig(process.cwd());

const result = spawnSync(
  process.execPath,
  [require.resolve("ts-node/dist/bin.js"), "prisma/seed.ts"],
  { stdio: "inherit", env: process.env },
);

if (result.error) {
  console.error("Failed to start the database seed:", result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
