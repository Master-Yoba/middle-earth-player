// The Resign request in the dock (docs/architecture.md, Online session, The screens; docs/design-system-table.md, Online table): the other player's request is a decision of the dock, Keep playing as its primary and Agree as
// its secondary (a second tap, since it ends the game as a loss); the player's own request shows who it waits for and a Withdraw. Pure: the table view passes the answer in.
import type { DockButton } from "../../play/choice/table-choice";
import type { OnlineRequest } from "../table/view";
import { RESIGN_AGREE, RESIGN_KEEP, RESIGN_WITHDRAW, resignAsked, resignWaiting } from "./words";

const KEEP: DockButton = { label: RESIGN_KEEP, action: { kind: "close" }, arm: false, testID: "online-resign-keep" };
const AGREE: DockButton = { label: RESIGN_AGREE, action: { kind: "close" }, arm: true, armed: "Tap again: the game ends as a loss", testID: "online-resign-agree" };
const WITHDRAW: DockButton = { label: RESIGN_WITHDRAW, action: { kind: "close" }, arm: false, testID: "online-resign-withdraw" };

/** The dock's request, or null when no Resign is open. `proposal.seat` is the seat that asked; `reply(ok)` sends the answer, and `ok` false from the asker takes the request back. */
export function requestOf(proposal: { seat: number; what: { kind: string } } | null, seat: number | null, name: string, reply: (ok: boolean) => void): OnlineRequest | null {
  if (!proposal || proposal.what.kind !== "resign" || seat === null) return null;
  if (proposal.seat === seat) return { title: resignWaiting(name), primary: null, secondary: [WITHDRAW], answer: () => reply(false) };
  return { title: resignAsked(name), primary: KEEP, secondary: [AGREE], answer: (button) => reply(button.testID === AGREE.testID) };
}
