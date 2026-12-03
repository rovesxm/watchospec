"use client";

import * as React from "react";

export interface CompareTrayItem {
  slug: string;
  brand: string;
  name: string;
}

interface CompareTrayContextValue {
  items: CompareTrayItem[];
  addItem: (item: CompareTrayItem) => { added: boolean; reason?: string };
  removeItem: (slug: string) => void;
  clearItems: () => void;
  hasItem: (slug: string) => boolean;
}

const STORAGE_KEY = "watchospec-compare-tray";

const CompareTrayContext = React.createContext<CompareTrayContextValue>({
  items: [],
  addItem: () => ({ added: false }),
  removeItem: () => {},
  clearItems: () => {},
  hasItem: () => false,
});

export function useCompareTray() {
  return React.useContext(CompareTrayContext);
}

export function CompareTrayProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [items, setItems] = React.useState<CompareTrayItem[]>([]);

  React.useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CompareTrayItem[];
        if (Array.isArray(parsed)) {
          setItems(parsed.slice(0, 4));
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }, []);

  const persist = (next: CompareTrayItem[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota issues
    }
  };

  const addItem = React.useCallback(
    (item: CompareTrayItem) => {
      if (items.some((i) => i.slug === item.slug)) {
        return { added: false, reason: "Already in compare tray." };
      }
      if (items.length >= 4) {
        return { added: false, reason: "You can compare up to 4 watches." };
      }
      persist([...items, item]);
      return { added: true };
    },
    [items]
  );

  const removeItem = React.useCallback(
    (slug: string) => {
      persist(items.filter((i) => i.slug !== slug));
    },
    [items]
  );

  const clearItems = React.useCallback(() => {
    persist([]);
  }, []);

  const hasItem = React.useCallback(
    (slug: string) => items.some((i) => i.slug === slug),
    [items]
  );

  return (
    <CompareTrayContext.Provider
      value={{ items, addItem, removeItem, clearItems, hasItem }}
    >
      {children}
    </CompareTrayContext.Provider>
  );
}
