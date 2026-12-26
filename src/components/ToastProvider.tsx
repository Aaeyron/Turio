"use client";

import React, { createContext, useCallback, useContext, useState } from "react";
import { CheckCircle2, Info, AlertCircle, Sparkles, X } from "lucide-react";
import { cn } from "@/lib/utils";

type ToastKind = "success" | "info" | "warning" | "sparkle";

interface ToastItem {
  id: string;
  message: string;
  kind: ToastKind;
}

interface ToastContextValue {
  notify: (message: string, kind?: ToastKind) => void;
}

const ToastContext = createContext<ToastContextValue>({ notify: () => {} });

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback((message: string, kind: ToastKind = "success") => {
    const id = `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, message, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismiss = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        className="no-print fixed right-4 left-4 bottom-28 md:bottom-6 md:left-auto md:w-96 z-50 flex flex-col gap-2 pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={cn(
              "animate-turio-slide-up pointer-events-auto flex items-center gap-3 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-float",
              t.kind === "success" && "bg-primary-container border-primary/25 text-on-primary-container",
              t.kind === "sparkle" && "bg-secondary-container border-secondary/25 text-on-secondary-container",
              t.kind === "info" && "bg-tertiary-container border-tertiary/25 text-on-tertiary-container",
              t.kind === "warning" && "bg-coral-container border-coral/25 text-on-coral-container"
            )}
          >
            {t.kind === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            {t.kind === "sparkle" && <Sparkles className="w-4 h-4 shrink-0" />}
            {t.kind === "info" && <Info className="w-4 h-4 shrink-0" />}
            {t.kind === "warning" && <AlertCircle className="w-4 h-4 shrink-0" />}
            <span className="flex-1 leading-snug">{t.message}</span>
            <button
              type="button"
              onClick={() => dismiss(t.id)}
              className="flex h-7 w-7 items-center justify-center rounded-full opacity-70 hover:opacity-100 hover:bg-surface/40 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
