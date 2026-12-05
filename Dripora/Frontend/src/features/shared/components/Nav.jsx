import { Link, useLocation, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { setSearchQuery } from "../../products/state/product.slice";

const Nav = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const user = useSelector((state) => state.auth.user);
  const cartItems = useSelector((state) => state.cart.items || []);
  const search = useSelector((state) => state.product.searchQuery || "");

  const cartCount = cartItems.reduce(
    (sum, item) => sum + (Number(item.quantity) || 1),
    0
  );

  const isSeller = user?.role === "seller";

  const handleSearchChange = (e) => {
    const value = e.target.value;
    dispatch(setSearchQuery(value));
    if (location.pathname !== "/" && value.trim()) {
      navigate("/");
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 sm:px-8">
        <Link
          to="/"
          className="text-xl font-bold tracking-widest uppercase"
          style={{ color: "#F5C518", fontFamily: "Inter, sans-serif" }}
        >
          Dripora.
        </Link>

        {/* Search Product */}
        <div className="relative flex-1 max-w-sm">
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
            onChange={handleSearchChange}
            placeholder="Search products..."
            className="w-full rounded-xl border border-zinc-800 bg-[#121215] py-2.5 pr-9 pl-10 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-[#F5C518] focus:ring-2 focus:ring-[#F5C518]/15"
          />
          {search && (
            <button
              type="button"
              onClick={() => dispatch(setSearchQuery(""))}
              aria-label="Clear search"
              className="absolute top-1/2 right-3 -translate-y-1/2 text-sm text-zinc-500 transition-colors hover:text-white"
            >
              ×
            </button>
          )}
        </div>

        {/* Auth / Cart / Studio links */}
        <div className="flex items-center gap-3">
          <Link
            to="/cart"
            aria-label="Shopping Cart"
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-zinc-700 bg-[#121215] text-[#F5C518] transition-colors hover:border-[#F5C518] hover:bg-[#18181b]"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M2.25 3h1.386c.51 0 .955.343 1.087.835l.383 1.437M7.5 14.25a3 3 0 00-3 3h15.75m-12.75-3h11.218c1.121-2.3 2.1-4.684 2.924-7.138a60.114 60.114 0 00-16.536-1.84M7.5 14.25L5.106 5.272M6 20.25a.75.75 0 11-1.5 0 .75.75 0 011.5 0zm12.75 0a.75.75 0 11-1.5 0 .75.75 0 011.5 0z"
              />
            </svg>
            {cartCount > 0 && (
              <span
                className="absolute -top-1.5 -right-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full px-1 text-[10px] font-bold text-black"
                style={{ backgroundColor: "#F5C518" }}
              >
                {cartCount}
              </span>
            )}
          </Link>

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
  );
};

export default Nav;