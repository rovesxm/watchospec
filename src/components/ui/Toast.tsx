"use client";

import * as React from "react";
import { X } from "lucide-react";

export type ToastType = "info" | "success" | "warning" | "danger";

interface ToastItem {
  id: string;
  message: string;
  type: ToastType;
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

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const pushToast = React.useCallback(
    (message: string, type: ToastType = "info") => {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 4200);
    },
    []
  );

  const dismiss = (id: string) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  const toneClasses: Record<ToastType, string> = {
    info: "border-[var(--status-info)]/40 bg-[var(--bg-surface)] text-[var(--text-primary)]",
    success:
      "border-[var(--status-success)]/40 bg-[var(--status-success-bg)] text-[var(--status-success)]",
    warning:
      "border-[var(--status-warning)]/40 bg-[var(--status-warning-bg)] text-[var(--status-warning)]",
    danger:
      "border-[var(--status-danger)]/40 bg-[var(--status-danger-bg)] text-[var(--status-danger)]",
  };

  return (
    <ToastContext.Provider value={{ pushToast }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2 px-4 sm:px-0"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`flex items-center justify-between gap-3 rounded-[6px] border px-4 py-3 text-sm shadow-[var(--overlay-shadow)] ${toneClasses[toast.type]}`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
