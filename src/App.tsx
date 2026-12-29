import { useSyncExternalStore } from "react";
import { Plots } from "./Plots";
import { Walk } from "./Walk";

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};

export function App() {
  const hash = useSyncExternalStore(subscribe, () => window.location.hash);
  return hash === "#plots" ? <Plots /> : <Walk />;
}
