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
    setToasts((prev) => [...prev.slice(-3), { id, message, kind }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismiss = (id: string) => setToasts((prev) => prev.filter((t) => t.id !== id));

  return (
    <ToastContext.Provider value={{ notify }}>
      {children}
      <div
        className="no-print fixed right-4 left-4 bottom-24 md:bottom-6 md:left-auto md:w-96 z-50 flex flex-col gap-2 pointer-events-none"
        aria-live="polite"
      >
        {toasts.map((t) => (
          <div
            key={t.id}
            className={cn(
              "animate-turio-pop pointer-events-auto flex items-center gap-2.5 rounded-2xl border px-4 py-3 text-sm font-semibold shadow-cozy-lg",
              t.kind === "success" && "bg-[#E7F4F0] border-[#BFE2D6] text-[#1F5E50]",
              t.kind === "sparkle" && "bg-[#FFF6DF] border-[#F6DF9F] text-[#7D5708]",
              t.kind === "info" && "bg-[#EFEFFD] border-[#D6D2FA] text-[#4539A5]",
              t.kind === "warning" && "bg-[#FFECE8] border-[#F8C8BE] text-[#A23E2B]"
            )}
          >
            {t.kind === "success" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
            {t.kind === "sparkle" && <Sparkles className="w-4 h-4 shrink-0" />}
            {t.kind === "info" && <Info className="w-4 h-4 shrink-0" />}
            {t.kind === "warning" && <AlertCircle className="w-4 h-4 shrink-0" />}
            <span className="flex-1 leading-snug">{t.message}</span>
            <button
              onClick={() => dismiss(t.id)}
              className="opacity-60 hover:opacity-100 p-0.5 cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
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
