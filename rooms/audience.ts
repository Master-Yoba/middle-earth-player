// Who may read what of the room's picture (docs/architecture.md, Room server, The pure room): the list of spectators by name goes to the seats only. A handler builds the whole picture; `forAudience` splits each
// `room` and `joined` message by the role of its sockets, so no handler has to remember it.
import type { RoomView, ServerMessage } from "../src/campaign/online/protocol/index.ts";
import type { Effect, RoomState } from "./types.ts";

const stripped = (view: RoomView): RoomView => {
  const { watchers: _names, ...rest } = view;
  return rest;
};

const withoutNames = (message: ServerMessage): ServerMessage => (message.type === "room" ? { ...message, room: stripped(message.room) } : message.type === "joined" ? { ...message, room: stripped(message.room) } : message);

/** The effects with every picture of the room split: the seats get the list of spectators, everyone else gets the picture without it. */
export function forAudience(effects: Effect[], room: RoomState): Effect[] {
  return effects.flatMap((effect): Effect[] => {
    if (effect.type !== "send" || (effect.message.type !== "room" && effect.message.type !== "joined")) return [effect];
    const seated = effect.to.filter((socket) => {
      const connection = room.connections[socket];
      return connection?.stage === "live" && connection.seat !== null;
    });
    if (seated.length === effect.to.length) return [effect];
    const others = effect.to.filter((socket) => !seated.includes(socket));
    return [...(seated.length > 0 ? [{ ...effect, to: seated }] : []), { ...effect, to: others, message: withoutNames(effect.message) }];
  });
}
