import { describe, expect, it } from "vitest";

import { nameRow } from "./name-row";
import { NAME_NOT_LOADED, NO_NAME_YET } from "./words";

describe("the display name row of Settings", () => {
  it("hides Change while the name did not load", () => {
    expect(nameRow(null, true)).toEqual({ text: NAME_NOT_LOADED, muted: true, canChange: false });
  });
  it("shows the name with Change once it loaded", () => {
    expect(nameRow("Ann", false)).toEqual({ text: "Ann", muted: false, canChange: true });
  });
  it("shows Change for an account with no name yet", () => {
    expect(nameRow(null, false)).toEqual({ text: NO_NAME_YET, muted: false, canChange: true });
  });
});
