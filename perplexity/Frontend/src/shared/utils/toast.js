const listeners = new Set()
let toastCounter = 0

const STATUS_META = {
  200: { type: 'success', title: 'Success' },
  201: { type: 'success', title: 'Created' },
  400: { type: 'error', title: 'Bad Request' },
  401: { type: 'error', title: 'Unauthorized' },
  403: { type: 'error', title: 'Forbidden' },
  404: { type: 'warning', title: 'Not Found' },
  409: { type: 'warning', title: 'Conflict' },
  422: { type: 'warning', title: 'Validation Error' },
  429: { type: 'warning', title: 'Too Many Requests' },
  500: { type: 'error', title: 'Server Error' },
  502: { type: 'error', title: 'Bad Gateway' },
  503: { type: 'error', title: 'Service Unavailable' },
}

function emit(action) {
  listeners.forEach((listener) => listener(action))
}

export function subscribeToasts(listener) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function dismissToast(id) {
  emit({ type: 'DISMISS', id })
}

export function addToast({
  type = 'info',
  title,
  message,
  code,
  duration = 4000,
}) {
  const id = `toast-${Date.now()}-${++toastCounter}`
  emit({
    type: 'ADD',
    toast: {
      id,
      type,
      title,
      message,
      code,
      duration,
    },
  })
  return id
}

export function extractApiErrorMessage(error, fallback = 'Something went wrong') {
  const data = error?.response?.data
  if (typeof data?.message === 'string' && data.message.trim()) {
    return data.message
  }
  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const firstMsg = data.errors[0]?.msg || data.errors[0]?.message
    if (firstMsg) return firstMsg
  }
  if (!error?.response) {
    return 'Network error. Please check your internet connection.'
  }
  return fallback
}

export const toast = {
  success(message, options = {}) {
    return addToast({
      type: 'success',
      title: options.title || 'Success',
      message,
      code: options.code,
      duration: options.duration ?? 3500,
    })
  },
  error(message, options = {}) {
    return addToast({
      type: 'error',
      title: options.title || 'Error',
      message,
      code: options.code,
      duration: options.duration ?? 4500,
    })
  },
  warning(message, options = {}) {
    return addToast({
      type: 'warning',
      title: options.title || 'Warning',
      message,
      code: options.code,
      duration: options.duration ?? 4000,
    })
  },
  info(message, options = {}) {
    return addToast({
      type: 'info',
      title: options.title || 'Info',
      message,
      code: options.code,
      duration: options.duration ?? 3500,
    })
  },
  fromStatus(status, message, options = {}) {
    const meta = STATUS_META[status] || (
      status >= 500
        ? { type: 'error', title: 'Server Error' }
        : status >= 400
          ? { type: 'error', title: 'Request Failed' }
          : { type: 'success', title: 'Success' }
    )
    return addToast({
      type: options.type || meta.type,
      title: options.title || meta.title,
      message,
      code: status,
      duration: options.duration ?? (meta.type === 'error' ? 4500 : 3500),
    })
  },
  fromApiError(error, fallback = 'Something went wrong') {
    const status = error?.response?.status
    const message = extractApiErrorMessage(error, fallback)
    if (!status) {
      return addToast({
        type: 'error',
        title: 'Network Error',
        message,
        code: 'ERR_NETWORK',
        duration: 4500,
      })
    }
    return this.fromStatus(status, message)
  },
}
