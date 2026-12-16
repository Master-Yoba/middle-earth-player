// The Origin rule of an upgrade request (docs/architecture.md, Room server, The Worker). A browser sends its page's origin on a WebSocket request and a script cannot change it, so an origin that is not the app's
// is refused. The desktop app sends `app://middle-earth-player`; a phone sends none. A request with no Origin is allowed for that reason: it is not a browser page, and the ticket is the check that counts.

/** Whether a request with this `Origin` header (null when absent) may open a socket, against the comma-separated list of the app's origins. */
export function originAllowed(origin: string | null, allowed: string): boolean {
  if (origin === null) return true;
  return allowed.split(",").map((item) => item.trim()).filter((item) => item !== "").includes(origin);
}
