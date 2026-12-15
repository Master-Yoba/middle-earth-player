// `pnpm rooms deploy --target test|production [--dry-run]`: puts the room server on Cloudflare (docs/development.md, The room server on Cloudflare). It runs `wrangler deploy` from `rooms/`: the test target is the
// default environment (a workers.dev name), production is `--env production` (`rooms.ringsplayer.app`). The Durable Object's migration is part of the deploy, and the room keeps no database to migrate. `--dry-run`
// builds the Worker and checks `rooms/wrangler.toml` and deploys nothing. Wrangler is the repository's pinned dev dependency; it reads CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID from the environment.
// Deploy the account server first: the room's service binding names it, and a binding to a Worker that does not exist fails the deploy.
import { spawnSync } from "node:child_process";
import path from "node:path";

import { flagValue } from "../args.ts";
import { pnpmCommand } from "../desktop/shell.ts";
import { runScript, type Log } from "../log.ts";
import { deployArgs, wranglerCommand } from "../webapp/wrangler.ts";

const ROOMS = path.resolve(import.meta.dirname, "..", "..", "rooms");

async function main(log: Log): Promise<void> {
  const args = process.argv.slice(2);
  const target = flagValue(args, "--target");
  if (target !== "test" && target !== "production") throw new Error("--target is test or production");
  const dryRun = args.includes("--dry-run");
  const env: NodeJS.ProcessEnv = { ...process.env, WRANGLER_SEND_METRICS: "false", CI: "1" };
  if (!dryRun && (!env["CLOUDFLARE_API_TOKEN"] || !env["CLOUDFLARE_ACCOUNT_ID"])) throw new Error("CLOUDFLARE_API_TOKEN and CLOUDFLARE_ACCOUNT_ID are not set");
  const wrangler = wranglerCommand(deployArgs(target, dryRun));
  log.notice(`wrangler ${wrangler.slice(2).join(" ")}`);
  const pnpm = pnpmCommand(wrangler);
  const status = spawnSync(pnpm.command, pnpm.args, { cwd: ROOMS, shell: pnpm.shell, stdio: ["ignore", "inherit", "inherit"], env }).status;
  if (status !== 0) throw new Error("wrangler deploy failed");
  log.notice(dryRun ? `dry run of the ${target} target passed` : `deployed the ${target} target`);
}

await runScript("rooms:deploy", main);
