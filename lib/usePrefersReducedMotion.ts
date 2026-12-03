import { useSyncExternalStore } from "react";

const QUERY = "(prefers-reduced-motion: reduce)";

// useSyncExternalStore subscribes a component to something outside React
// (here, the OS "reduce motion" setting) and re-renders when it changes.
// It avoids the useState + useEffect pattern, which would render once with
// the wrong value before the effect corrects it.
function subscribe(onChange: () => void) {
  const media = window.matchMedia(QUERY);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

export function usePrefersReducedMotion(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(QUERY).matches, // in the browser
    () => false, // during server rendering, where there's no window
  );
}
