import { useSelector } from 'react-redux'
import { Navigate } from 'react-router'

const Protected = ({ children }) => {
  const user = useSelector((state) => state.auth.user)
  const loading = useSelector((state) => state.auth.loading)

  if (loading) {
    return (
      <main className="flex min-h-dvh flex-col items-center justify-center bg-[#101314] px-4 text-[#d3d5da]">
        <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1d7f86]/15 ring-1 ring-[#1d7f86]/35">
          <div className="absolute inset-0 animate-ping rounded-2xl bg-[#1d7f86]/20 [animation-duration:1.8s]" />
          <svg
            aria-hidden="true"
            className="h-7 w-7 text-[#4dc4ca]"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.8"
            viewBox="0 0 24 24"
          >
            <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
          </svg>
        </div>
        <p className="mt-5 text-sm font-medium tracking-wide text-[#8b9296]">
          Loading your workspace...
        </p>
      </main>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}

export default Protected
