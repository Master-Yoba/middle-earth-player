// The phone's over-the-air update (docs/architecture.md, Updates for installed apps): ask the update server for a newer bundle of this build's runtime, download it, and later apply it with a
// restart. The rules over an `OtaHost` (expo-updates in the app, a double in a test); the store it fills is src/ui/update/install.ts. No request is made unless the host is enabled, which it is
// only in a build made with an update server's address (app.config.js), so an unset address means the whole feature is off. Nothing here sends anything about the player: expo-updates sends the
// runtime version, the platform and the id of the running update (PRIVACY.md, The update server).
import { installStore, setInstall, START_INSTALL } from "../../ui/update/install";
import type { FoundUpdate } from "../../ui/update/state";

/** What the run needs of expo-updates. */
export type OtaHost = {
  enabled: boolean;
  /** Asks the server; the manifest is given when an update is available. */
  check: () => Promise<{ available: boolean; manifest?: unknown }>;
  /** Downloads the update the last check found; `isNew` says whether it is a different update from the running one. */
  fetch: () => Promise<{ isNew: boolean; manifest?: unknown }>;
  /** Restarts the app on the downloaded update. */
  reload: () => Promise<void>;
};

const whole = (value: unknown): number | null => (typeof value === "number" && Number.isInteger(value) && value >= 0 ? value : null);

/** The engine and protocol an update's manifest names in its `extra.versions`; a number it lacks is null. */
export function foundOf(manifest: unknown, ready: boolean): FoundUpdate {
  const extra = manifest != null && typeof manifest === "object" ? (manifest as { extra?: unknown }).extra : undefined;
  const versions = extra != null && typeof extra === "object" ? (extra as { versions?: unknown }).versions : undefined;
  const record = versions != null && typeof versions === "object" ? (versions as Record<string, unknown>) : {};
  return { engine: whole(record.engine), protocol: whole(record.protocol), ready };
}

/** Starts the store for a host: whether the build takes updates in the app at all. */
export function startOta(host: OtaHost): void {
  installStore.setState({ ...START_INSTALL, inApp: host.enabled });
}

let running: Promise<void> | null = null;

/** Asks, and downloads what is found. One run at a time: a second call waits for the first. Never throws; a failure leaves the phase `failed`. */
export function checkOta(host: OtaHost, now: () => number): Promise<void> {
  if (!host.enabled) return Promise.resolve();
  running ??= (async () => {
    setInstall({ phase: "checking" });
    try {
      const found = await host.check();
      if (!found.available) {
        setInstall({ phase: "none", update: null, asked: true, answeredAt: now() });
        return;
      }
      setInstall({ phase: "downloading", update: foundOf(found.manifest, false), asked: true, answeredAt: now() });
      const fetched = await host.fetch();
      if (!fetched.isNew) {
        setInstall({ phase: "none", update: null });
        return;
      }
      setInstall({ phase: "ready", update: foundOf(fetched.manifest ?? found.manifest, true) });
    } catch {
      setInstall({ phase: "failed", asked: true });
    }
  })().finally(() => {
    running = null;
  });
  return running;
}

/**
 * Installs the downloaded update: the saves are written first (`beforeRestart`: the queued runs, and the place the app returns to), then the app restarts on the update. Nothing is
 * installed unless an update is ready, and a call is the player's tap: no code path calls it unasked. Returns false when nothing was ready or the restart was refused.
 */
export async function applyOta(host: OtaHost, beforeRestart: () => Promise<void> | void): Promise<boolean> {
  if (!host.enabled || installStore.getState().phase !== "ready") return false;
  try {
    await beforeRestart();
    await host.reload();
    return true;
  } catch {
    setInstall({ phase: "failed" });
    return false;
  }
}
