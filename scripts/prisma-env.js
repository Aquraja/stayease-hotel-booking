const { loadEnvConfig } = require("@next/env");
const { spawnSync } = require("node:child_process");

loadEnvConfig(process.cwd());

const prismaCli = require.resolve("prisma");
const result = spawnSync(process.execPath, [prismaCli, ...process.argv.slice(2)], {
  stdio: "inherit",
  env: process.env
});

if (result.error) {
  console.error("Failed to start Prisma CLI:", result.error.message);
  process.exit(1);
}

process.exit(result.status ?? 1);
