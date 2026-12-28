/**
 * Apply Prisma migrations and seed the published Postgres database.
 * Skips when DATABASE_URL is unset so local/framework builds still pass.
 * Never logs the connection string.
 */
import { spawnSync } from "node:child_process";

const url = process.env.DATABASE_URL?.trim() ?? "";
if (url === "") {
  console.log("prepare-db: DATABASE_URL unset, skip");
  process.exit(0);
}

function run(command, args) {
  const result = spawnSync(command, args, {
    stdio: "inherit",
    env: process.env,
    shell: false,
  });
  if (result.error) {
    console.error(`prepare-db: failed to start ${command}`);
    process.exit(1);
  }
  if (result.status !== 0) {
    process.exit(result.status ?? 1);
  }
}

console.log("prepare-db: applying migrations");
run("npx", ["prisma", "migrate", "deploy"]);
console.log("prepare-db: seeding catalog if empty");
run("npx", ["prisma", "db", "seed"]);
console.log("prepare-db: done");
