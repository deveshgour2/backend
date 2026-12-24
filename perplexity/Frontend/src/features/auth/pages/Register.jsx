import { useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router'
import { useAuth } from '../hooks/useAuth'
import { useSelector } from 'react-redux'
import { toast } from '../../../shared/utils/toast'

const Register = () => {
  const [email, setEmail] = useState('')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const user = useSelector((state) => state.auth.user)
  const loading = useSelector((state) => state.auth.loading)

  const { handleRegister } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (isSubmitting) return

    const trimmedUsername = username.trim()
    const trimmedEmail = email.trim()

    if (trimmedUsername.length < 3 || trimmedUsername.length > 30 || !/^[a-zA-Z0-9_]+$/.test(trimmedUsername)) {
      toast.warning('Username must be 3-30 characters using only letters, numbers, and underscores.', {
        title: 'Invalid Username',
        code: '400',
      })
      return
    }

    if (password.length < 8) {
      toast.warning('Password must be at least 8 characters long.', {
        title: 'Weak Password',
        code: '400',
      })
      return
    }

    setIsSubmitting(true)
    const ok = await handleRegister({
      username: trimmedUsername,
      email: trimmedEmail,
      password,
    })
    setIsSubmitting(false)

    if (ok) {
      navigate('/login', { replace: true })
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
            Create an account
          </h1>
          <p className="mt-2 text-sm text-[#8b9296]">
            Join Prompto to start exploring ideas with AI.
          </p>
        </div>

        <form className="space-y-4" onSubmit={handleSubmit}>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#d3d5da]" htmlFor="register-email">
              Email
            </label>
            <input
              autoComplete="email"
              className="w-full rounded-xl border border-white/10 bg-[#101314] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#5c6368] focus:border-[#1d7f86] focus:ring-2 focus:ring-[#1d7f86]/30"
              id="register-email"
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              required
              type="email"
              value={email}
            />
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#d3d5da]" htmlFor="register-username">
              Username
            </label>
            <input
              autoComplete="username"
              className="w-full rounded-xl border border-white/10 bg-[#101314] px-4 py-3 text-sm text-white outline-none transition placeholder:text-[#5c6368] focus:border-[#1d7f86] focus:ring-2 focus:ring-[#1d7f86]/30"
              id="register-username"
              onChange={(event) => setUsername(event.target.value)}
              placeholder="your_username"
              required
              type="text"
              value={username}
            />
            <p className="mt-1 text-xs text-[#8b9296]">
              3–30 characters using letters, numbers, or underscores.
            </p>
          </div>

          <div>
            <label className="mb-1.5 block text-sm font-medium text-[#d3d5da]" htmlFor="register-password">
              Password
            </label>
            <div className="relative">
              <input
                autoComplete="new-password"
                className="w-full rounded-xl border border-white/10 bg-[#101314] py-3 pl-4 pr-11 text-sm text-white outline-none transition placeholder:text-[#5c6368] focus:border-[#1d7f86] focus:ring-2 focus:ring-[#1d7f86]/30"
                id="register-password"
                onChange={(event) => setPassword(event.target.value)}
                placeholder="At least 8 characters"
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
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1d7f86] px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-[#1d7f86]/20 transition hover:bg-[#2499a1] focus:outline-none focus:ring-2 focus:ring-[#1d7f86] focus:ring-offset-2 focus:ring-offset-[#171a1b] disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSubmitting}
            type="submit"
          >
            {isSubmitting && (
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
            )}
            {isSubmitting ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#8b9296]">
          Already have an account?{' '}
          <Link className="font-semibold text-[#4dc4ca] transition hover:text-[#7fdde1]" to="/login">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  )
}

export default Register
