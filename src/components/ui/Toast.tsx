"use client";

import * as React from "react";
import { X } from "lucide-react";

export type ToastType = "info" | "success" | "warning" | "danger";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
  fadingOut: boolean;
}

interface ToastContextValue {
  pushToast: (message: string, type?: ToastType) => void;
}

const ToastContext = React.createContext<ToastContextValue>({
  pushToast: () => {},
});

export function useToast() {
  return React.useContext(ToastContext);
}

const AUTO_DISMISS_MS = 1800;
const FADE_DURATION_MS = 220;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [activeToast, setActiveToast] = React.useState<ToastItem | null>(null);
  const timersRef = React.useRef<{ fade?: number; clear?: number }>({});

  const clearTimers = React.useCallback(() => {
    if (timersRef.current.fade !== undefined) {
      window.clearTimeout(timersRef.current.fade);
      timersRef.current.fade = undefined;
    }
    if (timersRef.current.clear !== undefined) {
      window.clearTimeout(timersRef.current.clear);
      timersRef.current.clear = undefined;
    }
  }, []);

  React.useEffect(() => clearTimers, [clearTimers]);

  const dismiss = React.useCallback(() => {
    clearTimers();
    setActiveToast((prev) => (prev ? { ...prev, fadingOut: true } : null));
    timersRef.current.clear = window.setTimeout(() => {
      setActiveToast(null);
    }, FADE_DURATION_MS);
  }, [clearTimers]);

  const pushToast = React.useCallback(
    (message: string, type: ToastType = "info") => {
      clearTimers();
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      // Replace any visible toast immediately so notifications never stack
      setActiveToast({ id, message, type, fadingOut: false });

      timersRef.current.fade = window.setTimeout(() => {
        setActiveToast((prev) =>
          prev?.id === id ? { ...prev, fadingOut: true } : prev
        );
      }, Math.max(200, AUTO_DISMISS_MS - FADE_DURATION_MS));

      timersRef.current.clear = window.setTimeout(() => {
        setActiveToast((prev) => (prev?.id === id ? null : prev));
      }, AUTO_DISMISS_MS);
    },
    [clearTimers]
  );

  const toneClasses: Record<ToastType, string> = {
    info: "border-[var(--accent-gold)]/45 bg-[var(--bg-surface)] text-[var(--text-primary)]",
    success:
      "border-[var(--accent-gold)]/55 bg-[var(--bg-surface)] text-[var(--text-primary)]",
    warning:
      "border-[var(--status-warning)]/45 bg-[var(--status-warning-bg)] text-[var(--status-warning)]",
    danger:
      "border-[var(--status-danger)]/45 bg-[var(--status-danger-bg)] text-[var(--status-danger)]",
  };

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed bottom-20 right-4 z-50 flex w-full max-w-sm justify-end px-4 sm:px-0 lg:bottom-5"
      >
        {activeToast && (
          <div
            key={activeToast.id}
            role="status"
            className={`pointer-events-auto flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg transition-[opacity,transform] duration-200 ease-out ${
              toneClasses[activeToast.type]
            } ${
              activeToast.fadingOut
                ? "translate-y-1 opacity-0"
                : "translate-y-0 opacity-100"
            }`}
          >
            <span className="min-w-0 font-medium">{activeToast.message}</span>
            <button
              type="button"
              onClick={dismiss}
              aria-label="Dismiss notification"
              className="shrink-0 rounded-full p-1 text-[var(--text-secondary)] transition-opacity hover:text-[var(--text-primary)]"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        )}
      </div>
    </ToastContext.Provider>
  );
}
