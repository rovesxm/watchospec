"use client";

import * as React from "react";

/**
 * Debounces rapid input changes (e.g. search queries, budget inputs) so filtering
 * stays responsive at 60fps without blocking UI frames.
 */
export function useDebouncedValue<T>(value: T, delayMs = 150): T {
  const [debounced, setDebounced] = React.useState(value);

  React.useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebounced(value);
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
