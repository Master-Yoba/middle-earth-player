import { describe, expect, it } from "vitest";

import { publishReaderActions, readerActionsOf, subscribeReaderActions } from "./reader-actions";
import { twoHanded } from "./seat-fixture";
import { createTableStore } from "./store";

const { state, ctx } = twoHanded();
const made = () => createTableStore({ ctx, game: state });

describe("the screen reader's actions on a card", () => {
  it("are none for a table that registered none, and the layer's once it does", () => {
    const table = made();
    expect(readerActionsOf(table).of("i1")).toEqual([]);
    const ran: string[] = [];
    publishReaderActions(table, { of: (id) => [{ name: "point", label: `Point at ${id}` }], run: (id, name) => void ran.push(`${id}:${name}`) });
    expect(readerActionsOf(table).of("i1")).toEqual([{ name: "point", label: "Point at i1" }]);
    readerActionsOf(table).run("i1", "point");
    expect(ran).toEqual(["i1:point"]);
  });

  it("tell a reader of each change, keep one table's apart from another's and go when taken away", () => {
    const [a, b] = [made(), made()];
    let calls = 0;
    const off = subscribeReaderActions(a, () => (calls += 1));
    publishReaderActions(a, { of: () => [{ name: "x", label: "X" }], run: () => undefined });
    publishReaderActions(a, null);
    expect(calls).toBe(2);
    expect(readerActionsOf(a).of("i1")).toEqual([]);
    publishReaderActions(b, { of: () => [{ name: "x", label: "X" }], run: () => undefined });
    expect(calls).toBe(2);
    off();
    publishReaderActions(a, null);
    expect(calls).toBe(2);
  });
});
