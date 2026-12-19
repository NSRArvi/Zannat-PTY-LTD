"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from "lucide-react";

const ToastContext = createContext(null);

const TOAST_STYLES = {
  error: {
    container: "bg-[#fef2f2] border-[#fecaca] text-[#dc2626]",
    icon: AlertCircle,
    iconColor: "text-[#dc2626]",
    closeHover: "hover:bg-[#fee2e2]",
  },
  success: {
    container: "bg-[#f0fdf4] border-[#bbf7d0] text-[#16a34a]",
    icon: CheckCircle2,
    iconColor: "text-[#16a34a]",
    closeHover: "hover:bg-[#dcfce7]",
  },
  warning: {
    container: "bg-[#fffbeb] border-[#fde68a] text-[#d97706]",
    icon: AlertTriangle,
    iconColor: "text-[#d97706]",
    closeHover: "hover:bg-[#fef3c7]",
  },
  info: {
    container: "bg-[#eff6ff] border-[#bfdbfe] text-[#2563eb]",
    icon: Info,
    iconColor: "text-[#2563eb]",
    closeHover: "hover:bg-[#dbeafe]",
  },
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ message, type = "info", duration = 4500 }) => {
      if (!message) return;
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { id, message, type }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const toast = useMemo(
    () => ({
      error: (message, duration) =>
        addToast({ message, type: "error", duration }),
      success: (message, duration) =>
        addToast({ message, type: "success", duration }),
      warning: (message, duration) =>
        addToast({ message, type: "warning", duration }),
      info: (message, duration) =>
        addToast({ message, type: "info", duration }),
    }),
    [addToast]
  );

  return (
    <ToastContext.Provider value={{ toast }}>
      {children}

      {/* Top-Right Toast Container */}
      <div
        aria-live="polite"
        className="fixed top-5 right-5 z-[100] flex flex-col gap-3 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
      >
        {toasts.map((item) => {
          const style = TOAST_STYLES[item.type] || TOAST_STYLES.info;
          const Icon = style.icon;

          return (
            <div
              key={item.id}
              role="alert"
              className={`pointer-events-auto flex items-start gap-3 p-4 rounded-xl border shadow-lg animate-in fade-in slide-in-from-right-5 duration-200 ${style.container}`}
            >
              <Icon className={`w-5 h-5 shrink-0 mt-0.5 ${style.iconColor}`} />
              <p className="text-sm font-medium flex-1 leading-snug">
                {item.message}
              </p>
              <button
                type="button"
                onClick={() => removeToast(item.id)}
                aria-label="Close notification"
                className={`p-1 rounded-lg transition-colors shrink-0 cursor-pointer ${style.closeHover}`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return ctx;
}
