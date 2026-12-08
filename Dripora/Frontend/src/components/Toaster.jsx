import { useEffect, useState } from "react";

let listeners = [];

function emit(nextToast) {
  listeners.forEach((fn) => fn(nextToast));
}

export const toast = {
  success: (message) =>
    emit({ id: crypto.randomUUID(), type: "success", message }),
  error: (message) =>
    emit({ id: crypto.randomUUID(), type: "error", message }),
  warning: (message) =>
    emit({ id: crypto.randomUUID(), type: "warning", message }),
  info: (message) =>
    emit({ id: crypto.randomUUID(), type: "info", message }),
};

const DURATION_MS = 3500;
const MAX_TOASTS = 4;

const TYPE_CONFIG = {
  success: {
    barColor: "var(--accent)",
    iconColor: "text-emerald-500",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
  },
  error: {
    barColor: "#ef4444",
    iconColor: "text-red-500",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
      />
    ),
  },
  warning: {
    barColor: "#f59e0b",
    iconColor: "text-amber-500",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z"
      />
    ),
  },
  info: {
    barColor: "var(--accent)",
    iconColor: "text-[var(--accent)]",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z"
      />
    ),
  },
};

const Toaster = () => {
  const [toasts, setToasts] = useState([]);

  const dismissToast = (id) => {
    setToasts((prev) =>
      prev.map((t) => (t.id === id ? { ...t, exiting: true } : t))
    );
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 200);
  };

  useEffect(() => {
    const handler = (newToast) => {
      setToasts((prev) => [...prev.slice(-(MAX_TOASTS - 1)), newToast]);
      setTimeout(() => {
        dismissToast(newToast.id);
      }, DURATION_MS);
    };

    listeners.push(handler);
    return () => {
      listeners = listeners.filter((fn) => fn !== handler);
    };
  }, []);

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed top-4 right-4 left-4 z-[60] flex flex-col gap-2.5 sm:top-5 sm:right-5 sm:left-auto sm:w-full sm:max-w-sm"
    >
      {toasts.map((item) => {
        const cfg = TYPE_CONFIG[item.type] || TYPE_CONFIG.info;
        return (
          <div
            key={item.id}
            role="status"
            className={`pointer-events-auto relative overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] shadow-xl backdrop-blur-md ${
              item.exiting ? "animate-toast-out" : "animate-toast-in"
            }`}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm">
              <div className="flex items-center gap-3">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className={`h-5 w-5 shrink-0 ${cfg.iconColor}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                >
                  {cfg.icon}
                </svg>
                <span className="leading-snug font-medium">{item.message}</span>
              </div>

              <button
                type="button"
                onClick={() => dismissToast(item.id)}
                aria-label="Dismiss notification"
                className="shrink-0 rounded-md p-1 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Remaining duration progress bar */}
            <div className="h-0.5 w-full bg-[var(--border-color)]">
              <div
                className="animate-toast-progress h-full"
                style={{
                  backgroundColor: cfg.barColor,
                  animationDuration: `${DURATION_MS}ms`,
                }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default Toaster;
