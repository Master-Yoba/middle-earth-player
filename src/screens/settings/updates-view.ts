// What Settings, Updates says (docs/design-system.md, Updates for installed apps): the line under the version, from the installer's state, the release check's answer and the clock. Pure.
import type { InstallState } from "../../ui/update/install";
import type { ManualCheck } from "../../ui/update/offer";
import { checkedWhen, installLine, UPDATES_DEV, UPDATES_NO_INSTALL } from "../update/words";

export type UpdatesInputs = {
  install: Pick<InstallState, "phase" | "inApp" | "answeredAt">;
  /** Where Check now's request to GitHub stands (the release check, src/screens/update/check.ts). */
  manual: ManualCheck;
  /** The release page's version on offer, if one is later than this build. */
  offer: string | null;
  /** Whether this build asks GitHub at all: a release build on a phone or the desktop. */
  checks: boolean;
  /** When GitHub last answered (ms), or null. */
  checkedAt: number | null;
  now: number;
};

/** The line under "Version 1.5.0". */
export function updatesLine(input: UpdatesInputs): string {
  const { install, manual, offer, checks, checkedAt, now } = input;
  // What the installer is doing, or has found, comes first: the player is waiting on it.
  if (install.inApp && (install.phase === "checking" || install.phase === "downloading" || install.phase === "ready" || install.phase === "failed")) return installLine(install, now);
  if (manual === "checking") return "Asking the project's server…";
  if (offer !== null) return `Version ${offer} is available.`;
  if (manual === "failed" && !install.inApp) return "The project's server did not answer. Try again later.";
  const at = install.answeredAt ?? checkedAt;
  if (at !== null) return `Up to date · checked ${checkedWhen(at, now)}`;
  if (!checks && !install.inApp) return UPDATES_DEV;
  return install.inApp ? installLine(install, now) : manual === "answered" ? "Up to date · checked today" : UPDATES_NO_INSTALL;
}
