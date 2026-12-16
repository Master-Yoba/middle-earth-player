// The app's foreground and background for every open online table (docs/architecture.md, Online session, The store): in the background the stores stop sending and close their sockets, and on return each connects again at
// once and resumes. One listener serves every store, and it is removed when the last one closes. On the web `AppState` follows the page's visibility.
import { AppState } from "react-native";

import { openStores } from "../../campaign/online";

type Listen = (listener: (state: string) => void) => () => void;

const appState: Listen = (listener) => {
  const subscription = AppState.addEventListener("change", listener);
  return () => subscription.remove();
};

let stop: (() => void) | null = null;

/** Starts the one listener, or does nothing when it runs. `listen` is a seam for the tests. Returns the stop. */
export function followAppState(listen: Listen = appState): () => void {
  if (stop === null) {
    const off = listen((state) => {
      if (state === "background") for (const store of openStores()) store.background();
      else if (state === "active") for (const store of openStores()) store.foreground();
    });
    stop = () => {
      off();
      stop = null;
    };
  }
  return stop;
}
