// The display name row of the Online play page of Settings: the name, or why there is none, and whether Change shows. Change waits for the name to load; Try again below the list is the way out of a lost name.
import { NAME_NOT_LOADED, NO_NAME_YET } from "./words";

export function nameRow(name: string | null, lostName: boolean): { text: string; muted: boolean; canChange: boolean } {
  return lostName ? { text: NAME_NOT_LOADED, muted: true, canChange: false } : { text: name ?? NO_NAME_YET, muted: false, canChange: true };
}
