import { useEffect, useState } from 'react'
import { dismissToast, subscribeToasts } from '../utils/toast'

const VARIANT_STYLES = {
  success: {
    container: 'border-emerald-500/30 bg-[#141d1c]/95 text-emerald-50 shadow-emerald-950/40',
    iconBg: 'bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/30',
    badge: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    bar: 'bg-emerald-400',
  },
  error: {
    container: 'border-rose-500/35 bg-[#1e1517]/95 text-rose-50 shadow-rose-950/40',
    iconBg: 'bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30',
    badge: 'bg-rose-500/15 text-rose-300 border-rose-500/30',
    bar: 'bg-rose-400',
  },
  warning: {
    container: 'border-amber-500/35 bg-[#1e1b14]/95 text-amber-50 shadow-amber-950/40',
    iconBg: 'bg-amber-500/15 text-amber-400 ring-1 ring-amber-500/30',
    badge: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    bar: 'bg-amber-400',
  },
  info: {
    container: 'border-[#1d7f86]/45 bg-[#141b1c]/95 text-[#e6f3f4] shadow-black/50',
    iconBg: 'bg-[#1d7f86]/20 text-[#4dc4ca] ring-1 ring-[#1d7f86]/40',
    badge: 'bg-[#1d7f86]/20 text-[#7fdde1] border-[#1d7f86]/40',
    bar: 'bg-[#2499a1]',
  },
}

function ToastIcon({ type }) {
  if (type === 'success') {
    return (
      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
        <path d="m5 13 4 4L19 7" />
      </svg>
    )
  }
  if (type === 'error') {
    return (
      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="9" />
        <path d="m15 9-6 6M9 9l6 6" />
      </svg>
    )
  }
  if (type === 'warning') {
    return (
      <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
        <path d="M12 9v4M12 17h.01" />
        <path d="M10.3 3.9 1.8 18.2A2 2 0 0 0 3.5 21h17a2 2 0 0 0 1.7-2.8L13.7 3.9a2 2 0 0 0-3.4 0Z" />
      </svg>
    )
  }
  return (
    <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4M12 8h.01" />
    </svg>
  )
}

function ToastItem({ toast }) {
  const style = VARIANT_STYLES[toast.type] || VARIANT_STYLES.info

  useEffect(() => {
    if (!toast.duration) return undefined
    const timer = setTimeout(() => {
      dismissToast(toast.id)
    }, toast.duration)
    return () => clearTimeout(timer)
  }, [toast.id, toast.duration])

  return (
    <div
      aria-live={toast.type === 'error' ? 'assertive' : 'polite'}
      className={`toast-enter pointer-events-auto relative w-full max-w-sm overflow-hidden rounded-xl border p-3.5 shadow-2xl backdrop-blur-md ${style.container}`}
      role="status"
    >
      <div className="flex items-start gap-3">
        <div className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${style.iconBg}`}>
          <ToastIcon type={toast.type} />
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <p className="truncate text-sm font-semibold tracking-tight">{toast.title}</p>
            {toast.code !== undefined && toast.code !== null && (
              <span className={`inline-flex shrink-0 items-center rounded-md border px-1.5 py-0.5 font-mono text-[11px] font-semibold leading-none ${style.badge}`}>
                {toast.code}
              </span>
            )}
          </div>
          {toast.message && (
            <p className="mt-1 text-xs leading-5 text-white/80 break-words">
              {toast.message}
            </p>
          )}
        </div>

        <button
          aria-label="Close notification"
          className="shrink-0 rounded-lg p-1 text-white/50 transition hover:bg-white/10 hover:text-white"
          onClick={() => dismissToast(toast.id)}
          type="button"
        >
          <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {toast.duration > 0 && (
        <div
          className={`toast-progress absolute bottom-0 left-0 h-0.5 ${style.bar}`}
          style={{ animationDuration: `${toast.duration}ms` }}
        />
      )}
    </div>
  )
}

export default function Toaster() {
  const [toasts, setToasts] = useState([])

  useEffect(() => {
    return subscribeToasts((action) => {
      if (action.type === 'ADD') {
        setToasts((prev) => [...prev.slice(-4), action.toast])
      } else if (action.type === 'DISMISS') {
        setToasts((prev) => prev.filter((item) => item.id !== action.id))
      }
    })
  }, [])

  if (toasts.length === 0) return null

  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed right-4 top-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col gap-2.5 sm:right-5 sm:top-5"
    >
      {toasts.map((item) => (
        <ToastItem key={item.id} toast={item} />
      ))}
    </div>
  )
}
