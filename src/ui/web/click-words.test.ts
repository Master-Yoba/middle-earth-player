// The web's "Click" for the phone's "Tap" (click-words.ts).
import { afterEach, describe, expect, it, vi } from "vitest";

import { clickChildren, clickWords } from "./click-words.ts";

describe("clickWords", () => {
  it("words the instructions of the table's tray and the spotlight for a mouse", () => {
    expect(clickWords("Tap a glowing card to play it, or drag it.")).toBe("Click or drag a glowing card to play.");
    expect(clickWords("Tap a glowing card to play it, or drag it.").length).toBeLessThanOrEqual(38);
    expect(clickWords("Tap again: planning ends")).toBe("Click again: planning ends");
    expect(clickWords("X is what you pay. Tap a hero to take one resource from its pool.")).toBe("X is what you pay. Click a hero to take one resource from its pool.");
    expect(clickWords("A replay of each attack that deals or blocks damage. Tap to skip.")).toBe("A replay of each attack that deals or blocks damage. Click to skip.");
    expect(clickWords("Setup · tap to see the card")).toBe("Setup · click to see the card");
    expect(clickWords("When tapped")).toBe("When clicked");
  });

  it("words a double tap as a click, a hold as a right click and a tap-or-swipe as a click", () => {
    expect(clickWords("Double tap to show the card")).toBe("Click to show the card");
    expect(clickWords("double tap to open")).toBe("click to open");
    expect(clickWords("Hold a card to read it.")).toBe("Right-click a card to read it.");
    expect(clickWords("When tapped keeps it until you tap or swipe it, or the next one replaces it.")).toBe("When clicked keeps it until you click it, or the next one replaces it.");
    expect(clickChildren("Hold a card to read it.")).toBe("Right-click a card to read it.");
  });

  it("leaves other words alone", () => {
    expect(clickWords("Tapestry of the tapering Tapir")).toBe("Tapestry of the tapering Tapir");
    expect(clickWords("Exhaust a hero")).toBe("Exhaust a hero");
  });
});

describe("clickWords in Italian", () => {
  it("words the instructions for a mouse: Tocca is Clicca, a hold is a right click, one tap is one click", () => {
    expect(clickWords("Tocca di nuovo: la pianificazione finisce", "it")).toBe("Clicca di nuovo: la pianificazione finisce");
    expect(clickWords("Tocca un eroe per prendere una risorsa dalla sua riserva.", "it")).toBe("Clicca un eroe per prendere una risorsa dalla sua riserva.");
    expect(clickWords("Tocca una carta luminosa per giocarla, o trascinala.", "it")).toBe("Clicca o trascina una carta luminosa.");
    expect(clickWords("Tocca una carta luminosa per giocarla, o trascinala.", "it").length).toBeLessThanOrEqual(38);
    expect(clickWords("solo quando tocchi Scarica", "it")).toBe("solo quando clicchi Scarica");
    expect(clickWords("Aspetta un tocco", "it")).toBe("Aspetta un clic");
    expect(clickWords("Un tocco", "it")).toBe("Un clic");
    expect(clickWords("chiedono un secondo tocco", "it")).toBe("chiedono un secondo clic");
    expect(clickWords("Doppio tocco per mostrare la carta", "it")).toBe("Clic per mostrare la carta");
    expect(clickWords("Tieni premuto per leggerla.", "it")).toBe("Clic destro per leggerla.");
    expect(clickWords("Tieni premuto sull'indirizzo per copiarlo", "it")).toBe("Clic destro sull'indirizzo per copiarlo");
  });

  it("leaves the touch settings, a key to hold and the English words alone", () => {
    expect(clickWords("Impostazioni per vista, tocco e movimento.", "it")).toBe("Impostazioni per vista, tocco e movimento.");
    expect(clickWords("Tieni premuto Alt (Opzione su Mac)", "it")).toBe("Tieni premuto Alt (Opzione su Mac)");
    expect(clickWords("Tap again: planning ends", "it")).toBe("Tap again: planning ends");
    expect(clickWords("Tocca di nuovo")).toBe("Tocca di nuovo");
    expect(clickChildren("Tocca di nuovo", "it")).toBe("Clicca di nuovo");
  });
});

describe("clickChildren", () => {
  it("words each string of a list of children and returns the same list when nothing changed", () => {
    expect(clickChildren(["Tap ", "Aragorn"])).toEqual(["Click ", "Aragorn"]);
    const same = ["Aragorn", "Gimli"];
    expect(clickChildren(same)).toBe(same);
    expect(clickChildren(null)).toBeNull();
    expect(clickChildren(3)).toBe(3);
  });
});

describe("clickChildren on a touch screen", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  const wording = async (webApp: boolean, coarse: boolean, desktop = false, anyCoarse = false) => {
    vi.resetModules();
    vi.unstubAllEnvs();
    if (webApp) vi.stubEnv("EXPO_PUBLIC_WEBAPP", "1");
    if (desktop) vi.stubEnv("EXPO_PUBLIC_DESKTOP", "1");
    vi.stubGlobal("matchMedia", (query: string) => ({ matches: (query === "(pointer: coarse)" && coarse) || (query === "(any-pointer: coarse)" && anyCoarse) }));
    return (await import("./click-words.ts")).clickChildren("Tap to skip");
  };

  it("keeps Tap where the main pointer is a finger, in the web app only", async () => {
    expect(await wording(true, true)).toBe("Tap to skip");
    expect(await wording(true, false)).toBe("Click to skip");
    expect(await wording(false, true)).toBe("Click to skip");
  });

  it("keeps Tap on the desktop where the computer has a touchscreen, whatever its main pointer", async () => {
    expect(await wording(false, false, true, true)).toBe("Tap to skip");
    expect(await wording(false, false, true, false)).toBe("Click to skip");
    expect(await wording(false, false, false, true)).toBe("Click to skip");
  });
});
