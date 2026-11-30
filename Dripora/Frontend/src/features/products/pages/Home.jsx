import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import { useProduct } from "../hooks/useProduct";
import { useNavigate } from "react-router";

const CURRENCY_LOCALES = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
};

const formatPrice = (price) => {
  if (!price || price.amount == null) return "—";
  const currency = price.currency || "INR";
  const locale = CURRENCY_LOCALES[currency] || "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(price.amount);
  } catch {
    return `${currency} ${price.amount}`;
  }
};

const Home = () => {

  const navigate = useNavigate()

  const products = useSelector((state) => state.product.products);
  const user = useSelector((state) => state.auth.user);
  const { handleGetAllProducts } = useProduct();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        setLoading(true);
        setError("");
        await handleGetAllProducts();
      } catch (err) {
        if (!ignore) {
          setError(
            err?.response?.data?.message ||
              "Unable to load products right now."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    load();
    return () => {
      ignore = true;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }, [products, search]);

  const openPreview = (product) => {
    setSelectedProduct(product);
    setActiveImageIdx(0);
  };

  const isSeller = user?.role === "seller" || user?.isSeller;

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Top Navbar */}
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
              placeholder="Search collection..."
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

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-14">
        {/* Editorial Header */}
        <header className="mb-10 flex flex-col gap-6 border-b border-zinc-800/80 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "#F5C518" }}
            >
              Curated Collection
            </p>
            <h1
              className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Dress the way you{" "}
              <span style={{ color: "#F5C518" }}>want to feel.</span>
            </h1>
            <p className="mt-3 max-w-lg text-sm text-zinc-400">
              Explore tailored silhouettes and contemporary pieces crafted by
              independent creators on Dripora.
            </p>
          </div>

          <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
            {filteredProducts.length}{" "}
            {filteredProducts.length === 1 ? "Piece" : "Pieces"}
          </p>
        </header>

        {/* Mobile Search */}
        <div className="relative mb-8 sm:hidden">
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
            placeholder="Search collection..."
            className="w-full rounded-xl border border-zinc-800 bg-[#121215] py-3 pr-4 pl-10 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-[#F5C518] focus:ring-2 focus:ring-[#F5C518]/15"
          />
        </div>

        {/* Error */}
        {error && (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && products.length === 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse overflow-hidden rounded-2xl border border-zinc-800/80 bg-[#121215]"
              >
                <div className="aspect-[3/4] w-full bg-zinc-900" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-2/3 rounded bg-zinc-800" />
                  <div className="h-3 w-full rounded bg-zinc-800/70" />
                  <div className="h-4 w-1/3 rounded bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#121215]/60 px-6 py-24 text-center">
            <p
              className="text-2xl font-medium text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {search.trim()
                ? "No matching pieces found"
                : "No pieces available yet"}
            </p>
            <p className="mt-2 max-w-sm text-sm text-zinc-400">
              {search.trim()
                ? "Try a different keyword or clear your search filter."
                : "New drops will appear here as soon as sellers publish them."}
            </p>
            {search.trim() && (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-6 rounded-xl border border-zinc-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-zinc-300 transition-colors hover:border-[#F5C518] hover:text-[#F5C518]"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          /* Product Grid */
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const coverUrl = product.images?.[0]?.url;
              const imageCount = product.images?.length || 0;

              return (
                <article
                  key={product._id}
                  onClick={() => navigate(`/product/${product._id}`)}
                  className="group cursor-pointer overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#121215] transition-all duration-300 hover:border-zinc-600"
                >
                  {/* 3:4 Portrait Cover Image */}
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-zinc-900">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={product.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-zinc-600">
                        No Image
                      </div>
                    )}

                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    {imageCount > 1 && (
                      <span className="absolute top-3 right-3 rounded-full border border-white/10 bg-black/70 px-2.5 py-1 text-[11px] font-medium text-zinc-200 backdrop-blur-sm">
                        {imageCount} photos
                      </span>
                    )}
                  </div>

                  {/* Card Details */}
                  <div className="space-y-3 p-5">
                    <div>
                      <h2 className="truncate text-base font-semibold text-white transition-colors group-hover:text-[#F5C518]">
                        {product.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-800/80 pt-3">
                      <span
                        className="text-sm font-semibold tracking-wide"
                        style={{ color: "#F5C518" }}
                      >
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-[11px] font-medium uppercase tracking-widest text-zinc-500 transition-colors group-hover:text-zinc-300">
                        View →
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Product Quick-View Modal */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-zinc-800 bg-[#121215] shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-[#18181b] text-sm text-zinc-300 transition-colors hover:border-[#F5C518] hover:text-[#F5C518]"
            >
              ×
            </button>

            {/* Gallery */}
            <div className="bg-zinc-950 p-5 md:col-span-6">
              <div className="aspect-[3/4] w-full overflow-hidden rounded-xl bg-zinc-900">
                {selectedProduct.images?.[activeImageIdx]?.url ? (
                  <img
                    src={selectedProduct.images[activeImageIdx].url}
                    alt={selectedProduct.title}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-zinc-600">
                    No Image
                  </div>
                )}
              </div>

              {selectedProduct.images?.length > 1 && (
                <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                  {selectedProduct.images.map((img, idx) => (
                    <button
                      key={img._id || idx}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`h-14 w-11 shrink-0 overflow-hidden rounded-lg border transition-all ${
                        idx === activeImageIdx
                          ? "border-[#F5C518] opacity-100"
                          : "border-zinc-800 opacity-50 hover:opacity-80"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt=""
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: "#F5C518" }}
                >
                  Dripora Piece
                </p>
                <h2
                  className="mt-2 text-2xl font-semibold text-white"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {selectedProduct.title}
                </h2>
                <p
                  className="mt-3 text-xl font-semibold"
                  style={{ color: "#F5C518" }}
                >
                  {formatPrice(selectedProduct.price)}
                </p>

                <div className="my-5 h-px bg-zinc-800" />

                <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                  Description
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
                  {selectedProduct.description}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
