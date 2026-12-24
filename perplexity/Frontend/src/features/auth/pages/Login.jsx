import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useSelector } from 'react-redux'
import { toast } from '../../../shared/utils/toast'

const Login = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const user = useSelector((state) => state.auth.user)
  const loading = useSelector((state) => state.auth.loading)

  const { handleLogin } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    const verified = searchParams.get('verified')
    const verifyError = searchParams.get('verifyError')

    if (verified === 'true') {
      toast.fromStatus(200, 'Your email has been verified. You can now sign in.', {
        title: 'Email Verified',
        duration: 5000,
      })
      setSearchParams({}, { replace: true })
    } else if (verifyError) {
      toast.error(verifyError, {
        title: 'Email Verification Failed',
        code: 400,
        duration: 5000,
      })
      setSearchParams({}, { replace: true })
    }
  }, [searchParams, setSearchParams])

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    setIsSubmitting(true)
    const ok = await handleLogin({ email: email.trim(), password })
    setIsSubmitting(false)

    if (ok) {
      navigate('/', { replace: true })
    }
  }

  if (!loading && user) {
    return <Navigate to="/" replace />
  }

  return (
    <main className="relative flex min-h-dvh items-center justify-center overflow-hidden bg-[#101314] px-4 py-12 text-[#d3d5da]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-40 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-[#1d7f86]/15 blur-3xl"
      />

      <section className="relative w-full max-w-md rounded-2xl border border-white/10 bg-[#171a1b]/90 p-7 shadow-2xl shadow-black/50 backdrop-blur-xl sm:p-8">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1d7f86] shadow-lg shadow-[#1d7f86]/25">
            <svg
              aria-hidden="true"
              className="h-6 w-6 text-white"
              fill="none"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.9"
              viewBox="0 0 24 24"
            >
              <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
            </svg>
          </div>
          <p className="mb-1.5 text-xs font-semibold uppercase tracking-[0.24em] text-[#4dc4ca]">
            Prompto
          </p>
          <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Welcome back
          </h1>
          <p className="mt-2 text-sm text-[#8b9296]">
            Sign in to continue your conversations.
          </p>
        </div>

        <form className="space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="mb-2 block text-sm font-medium text-[#d3d5da]" htmlFor="login-email">
              Email
            </label>
            <input
              autoComplete="email"
              className="w-full rounded-xl border border-white/10 bg-[#101314] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#5c6368] focus:border-[#1d7f86] focus:ring-2 focus:ring-[#1d7f86]/30"
              id="login-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-[#d3d5da]" htmlFor="login-password">
              Password
            </label>
            <div className="relative">
              <input
                autoComplete="current-password"
                className="w-full rounded-xl border border-white/10 bg-[#101314] py-3 pl-4 pr-11 text-sm text-white outline-none transition placeholder:text-[#5c6368] focus:border-[#1d7f86] focus:ring-2 focus:ring-[#1d7f86]/30"
                id="login-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Enter your password"
                required
                type={showPassword ? 'text' : 'password'}
                value={password}
              />
              <button
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-[#8b9296] transition hover:bg-white/10 hover:text-white"
                onClick={() => setShowPassword((prev) => !prev)}
                type="button"
              >
                {showPassword ? (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-3.17 4.5M1 1l22 22" />
                  </svg>
                ) : (
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8" viewBox="0 0 24 24">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <button
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d7f86] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#1d7f86]/20 transition hover:bg-[#2499a1] focus:outline-none focus:ring-2 focus:ring-[#1d7f86] focus:ring-offset-2 focus:ring-offset-[#171a1b] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            )}
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#8b9296]">
          Don&apos;t have an account?{' '}
          <Link className="font-semibold text-[#4dc4ca] transition hover:text-[#7fdde1]" to="/register">
            Create one
          </Link>
        </p>
      </section>
    </main>
  )
}

export default Login
