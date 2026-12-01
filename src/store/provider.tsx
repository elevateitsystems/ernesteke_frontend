"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Provider } from "react-redux";
import { hydrate, makeStore, type RootState } from ".";
import { resumeSimulations } from "./actions";

/** Bump the version when the shape of the saved demo data changes. */
const STORAGE_KEY = "alihome-demo:v1";

const HydratedContext = createContext(false);

/** False during server rendering and until the saved demo data has been loaded. */
export const useHydrated = () => useContext(HydratedContext);

function parse(raw: string | null): RootState | null {
  if (!raw) return null;
  try {
    return JSON.parse(raw) as RootState;
  } catch {
    return null;
  }
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [store] = useState(makeStore);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const read = () => {
      try {
        return parse(window.localStorage.getItem(STORAGE_KEY));
      } catch {
        return null; // storage can be blocked; the demo still works in memory
      }
    };
    const saved = read();
    if (saved) store.dispatch(hydrate(saved));

    const unsubscribe = store.subscribe(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store.getState()));
      } catch {
        /* quota exceeded or blocked: keep going without persistence */
      }
    });

    // Keeps two tabs in step, e.g. the customer app in one and the provider app in another.
    const onStorage = (event: StorageEvent) => {
      if (event.key !== STORAGE_KEY) return;
      const next = parse(event.newValue);
      if (next) store.dispatch(hydrate(next));
    };
    window.addEventListener("storage", onStorage);
    store.dispatch(resumeSimulations());

    // eslint-disable-next-line react-hooks/set-state-in-effect -- browser storage is only readable after mount
    setReady(true);
    return () => {
      unsubscribe();
      window.removeEventListener("storage", onStorage);
    };
  }, [store]);

  return (
    <Provider store={store}>
      <HydratedContext.Provider value={ready}>{children}</HydratedContext.Provider>
    </Provider>
  );
}
