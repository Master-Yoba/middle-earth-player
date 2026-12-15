// The sentence for each refusal of a move: it names the reason, and a reason it does not know stays visible.
import { describe, expect, it } from "vitest";

import { refusedWords } from "./refusal-words.ts";

describe("refusedWords", () => {
  it("says why a move was not taken", () => {
    expect(refusedWords("stale")).toMatch(/other player moved first/);
    expect(refusedWords("over")).toMatch(/over/);
  });

  it("names a reason it does not know", () => {
    expect(refusedWords("weird_reason")).toContain("weird_reason");
  });
});
