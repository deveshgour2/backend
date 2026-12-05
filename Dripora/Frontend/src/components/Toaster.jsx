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
  info: (message) =>
    emit({ id: crypto.randomUUID(), type: "info", message }),
};

const STYLES = {
  success: {
    dot: "#F5C518",
    border: "border-[#F5C518]/35",
  },
  error: {
    dot: "#f87171",
    border: "border-red-500/40",
  },
  info: {
    dot: "#a1a1aa",
    border: "border-zinc-700",
  },
};

const Toaster = () => {
  const [toasts, setToasts] = useState([]);

  useEffect(() => {
    const handler = (newToast) => {
      setToasts((prev) => [...prev, newToast]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== newToast.id));
      }, 3200);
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
      className="pointer-events-none fixed right-5 bottom-5 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0"
    >
      {toasts.map((item) => {
        const style = STYLES[item.type] || STYLES.info;
        return (
          <div
            key={item.id}
            className={`pointer-events-auto flex items-center justify-between gap-3 rounded-xl border ${style.border} bg-[#121215]/95 px-4 py-3.5 text-sm text-white shadow-2xl backdrop-blur-md transition-all`}
          >
            <div className="flex items-center gap-3">
              <span
                className="h-2 w-2 shrink-0 rounded-full"
                style={{ backgroundColor: style.dot }}
              />
              <span className="leading-snug text-zinc-100">{item.message}</span>
            </div>
            <button
              type="button"
              onClick={() =>
                setToasts((prev) => prev.filter((t) => t.id !== item.id))
              }
              aria-label="Dismiss notification"
              className="text-zinc-500 transition-colors hover:text-white"
            >
              ×
            </button>
          </div>
        );
      })}
    </div>
  );
};

export default Toaster;
