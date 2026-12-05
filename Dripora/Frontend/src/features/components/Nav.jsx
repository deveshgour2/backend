import React, { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { useSelector } from 'react-redux'


const Nav = () => {

    const user = useSelector(state => state.auth.user)
    const [search, setSearch] = useState("");

    const isSeller = user?.role === "seller"
    const products = useSelector(state => state.product.products || [])

    const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }, [products, search]);

  return (
       <nav className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 sm:px-8">
          <Link
            to="/"
            className="text-xl font-bold tracking-widest uppercase"
            style={{ color: "#F5C518", fontFamily: "Inter, sans-serif" }}
          >
            Dripora.
          </Link>

          {/* Search (desktop) */}
          <div className="relative hidden w-full max-w-sm sm:block">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-500"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.75}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
              />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search in collection..."
              className="w-full rounded-xl border border-zinc-800 bg-[#121215] py-2.5 pr-4 pl-10 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-[#F5C518] focus:ring-2 focus:ring-[#F5C518]/15"
            />
          </div>

          {/* Auth / Studio links */}
          <div className="flex items-center gap-3">
            {isSeller ? (
              <Link
                to="/seller/dashboard"
                className="rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110"
                style={{ backgroundColor: "#F5C518" }}
              >
                Seller Studio
              </Link>
            ) : !user ? (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-xs font-semibold uppercase tracking-widest text-zinc-300 transition-colors hover:text-[#F5C518]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-xl px-4 py-2 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110"
                  style={{ backgroundColor: "#F5C518" }}
                >
                  Join
                </Link>
              </>
            ) : (
              <span className="text-xs font-medium tracking-wide text-zinc-400">
                {user.fullName || user.email}
              </span>
            )}
          </div>
        </div>
      </nav>
  )
}

export default Nav