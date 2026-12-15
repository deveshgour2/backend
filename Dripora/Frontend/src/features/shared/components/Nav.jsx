import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { setSearchQuery } from "../../products/state/product.slice";
import ThemeToggle from "../../../components/ThemeToggle";

const Nav = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const user = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart.items || []);
  const wishlistItems = useSelector((state) => state.wishlist?.wishlist || []);
  const search = useSelector((state) => state.product.searchQuery || "");

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const cartCount = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );
  const wishlistCount = wishlistItems.length;

  const isSeller = user?.role === "seller";

  const handleSearchChange = (e) => {
    const value = e.target.value;
    dispatch(setSearchQuery(value));
    if (location.pathname !== "/" && value.trim()) {
      navigate("/");
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-[var(--border-color)] bg-[var(--bg-primary)]/90 backdrop-blur-md transition-colors duration-200">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4 sm:px-8">
        {/* Left: Brand + Editorial Links */}
        <div className="flex items-center gap-8">
          <Link
            to="/"
            className="text-xl font-bold tracking-[0.2em] uppercase text-[var(--accent)]"
          >
            Dripora.
          </Link>

          <div className="hidden items-center gap-6 md:flex">
            <Link
              to="/"
              className={`text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                location.pathname === "/"
                  ? "text-[var(--accent)]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Collection
            </Link>
            {isSeller && (
              <Link
                to="/seller/dashboard"
                className={`text-xs font-medium uppercase tracking-[0.18em] transition-colors ${
                  location.pathname.startsWith("/seller")
                    ? "text-[var(--accent)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                Studio
              </Link>
            )}
          </div>
        </div>

        {/* Center: Search Product (sm+) */}
        <div className="relative hidden flex-1 max-w-sm sm:block">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]"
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
            onChange={handleSearchChange}
            placeholder="Search pieces..."
            className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] py-2 pr-9 pl-10 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none transition-all focus:border-[var(--accent)]"
          />
          {search && (
            <button
              type="button"
              onClick={() => dispatch(setSearchQuery(""))}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            >
              ×
            </button>
          )}
        </div>

        {/* Right: Theme Toggle + Wishlist + Cart + Auth / Studio + Mobile Menu */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <ThemeToggle />

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.75}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
              />
            </svg>
            {wishlistCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--accent-text)]">
                {wishlistCount}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping Bag"
            className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--accent)] transition-colors hover:border-[var(--accent)]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.75}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
              />
            </svg>
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-[var(--accent)] px-1 text-[10px] font-bold text-[var(--accent-text)]">
                {cartCount}
              </span>
            )}
          </Link>

          <div className="hidden items-center gap-3 sm:flex">
            {isSeller ? (
              <Link
                to="/seller/dashboard"
                className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110"
              >
                Seller Studio
              </Link>
            ) : !user ? (
              <>
                <Link
                  to="/login"
                  className="px-3 py-2 text-xs font-semibold uppercase tracking-widest text-[var(--text-primary)] transition-colors hover:text-[var(--accent)]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110"
                >
                  Join
                </Link>
              </>
            ) : (
              <span className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3 py-2 text-xs font-medium tracking-wide text-[var(--text-secondary)]">
                {user.fullName || user.email}
              </span>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] sm:hidden"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={1.75}
            >
              {mobileMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="space-y-4 border-t border-[var(--border-color)] bg-[var(--bg-primary)] px-5 py-5 sm:hidden">
          <div className="relative">
            <input
              type="text"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search pieces..."
              className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none focus:border-[var(--accent)]"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className="py-2 text-xs font-semibold uppercase tracking-widest text-[var(--text-primary)]"
            >
              Collection
            </Link>
            {isSeller ? (
              <Link
                to="/seller/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg bg-[var(--accent)] px-4 py-2.5 text-center text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]"
              >
                Seller Studio
              </Link>
            ) : !user ? (
              <div className="flex gap-3 pt-1">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-lg border border-[var(--border-color)] py-2.5 text-center text-xs font-semibold uppercase tracking-widest text-[var(--text-primary)]"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 rounded-lg bg-[var(--accent)] py-2.5 text-center text-xs font-bold uppercase tracking-widest text-[var(--accent-text)]"
                >
                  Join
                </Link>
              </div>
            ) : (
              <p className="py-1 text-xs text-[var(--text-secondary)]">
                Signed in as {user.fullName || user.email}
              </p>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Nav;
