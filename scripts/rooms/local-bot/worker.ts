// The bot's Worker as a local run needs it (docs/development.md, Playing a table live): the `FeatPoster` entrypoint the account server's `BOT` binding names, with no Discord behind it. `remind` keeps each reminder it is handed
// and answers sent; a chat report is kept too (`GET /?reports`); `GET /` lists what it kept, so a script reads the message the bot would send. Every other call answers as an unset bot does.
import { WorkerEntrypoint } from "cloudflare:workers";

import type { BotChatReport, BotChatReportOutcome, BotRemind, BotRemindOutcome } from "../../../accounts/env.ts";

const kept: BotRemind[] = [];
const reports: BotChatReport[] = [];

export class FeatPoster extends WorkerEntrypoint {
  async remind(input: BotRemind): Promise<BotRemindOutcome> {
    kept.push(input);
    return { ok: true };
  }

  /** Keeps a chat report as the bot would post it; `GET /?reports` lists them. */
  async postChatReport(input: BotChatReport): Promise<BotChatReportOutcome> {
    reports.push(input);
    return { ok: true };
  }

  async postTable(): Promise<{ ok: false; reason: "not-configured"; message: string }> {
    return { ok: false, reason: "not-configured", message: "The local bot posts nothing" };
  }

  async postReport(): Promise<{ ok: false; reason: "not-configured"; message: string }> {
    return { ok: false, reason: "not-configured", message: "The local bot posts nothing" };
  }

  async post(): Promise<{ ok: false; reason: "unavailable"; message: string }> {
    return { ok: false, reason: "unavailable", message: "The local bot posts nothing" };
  }

  async remove(): Promise<{ ok: true }> {
    return { ok: true };
  }

  async removeMany(): Promise<{ failed: number }> {
    return { failed: 0 };
  }
}

export default {
  fetch(request: Request): Response {
    return Response.json(new URL(request.url).searchParams.has("reports") ? reports : kept);
  },
};
