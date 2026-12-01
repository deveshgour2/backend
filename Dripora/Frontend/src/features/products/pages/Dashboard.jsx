import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { useProduct } from "../hooks/useProduct";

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

const formatDate = (iso) => {
  if (!iso) return "";
  try {
    return new Date(iso).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "";
  }
};

const Dashboard = () => {

  const navigate = useNavigate()

  const { handleGetSellerPoduct } = useProduct();
  const sellerProducts = useSelector((state) => state.product.sellerProducts);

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
        await handleGetSellerPoduct();
      } catch (err) {
        if (!ignore) {
          setError(
            err?.response?.data?.message ||
              "Unable to load your products right now."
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
    if (!q) return sellerProducts;
    return sellerProducts.filter(
      (item) =>
        item.title?.toLowerCase().includes(q) ||
        item.description?.toLowerCase().includes(q)
    );
  }, [sellerProducts, search]);

  const openPreview = (product) => {
    setSelectedProduct(product);
    setActiveImageIdx(0);
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <div className="mx-auto max-w-7xl px-6 py-10 sm:px-8 lg:py-14">
        {/* Top Header */}
        <header className="mb-10 flex flex-col gap-8 border-b border-zinc-800/80 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="mb-5 flex items-center gap-4">
              <Link
                to="/"
                className="text-lg font-bold tracking-widest uppercase"
                style={{ color: "#F5C518", fontFamily: "Inter, sans-serif" }}
              >
                Dripora.
              </Link>
              <span className="h-3.5 w-px bg-zinc-800" />
              <span className="text-xs font-medium tracking-wider text-zinc-400 uppercase">
                Seller Studio
              </span>
            </div>

            <p
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "#F5C518" }}
            >
              Inventory • {sellerProducts.length}{" "}
              {sellerProducts.length === 1 ? "Piece" : "Pieces"}
            </p>
            <h1
              className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Your Collection
            </h1>
            <p className="mt-3 text-sm text-zinc-400">
              Manage and review every garment you have published on Dripora.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {/* Search input */}
            <div className="relative w-full sm:w-64">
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
                placeholder="Search products..."
                className="w-full rounded-xl border border-zinc-800 bg-[#121215] py-3 pr-4 pl-10 text-sm text-white placeholder-zinc-500 outline-none transition-all focus:border-[#F5C518] focus:ring-2 focus:ring-[#F5C518]/15"
              />
            </div>

            {/* Add New Piece CTA */}
            <Link
              to="/seller/create-product"
              className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110 active:scale-[0.98]"
              style={{
                backgroundColor: "#F5C518",
                boxShadow: "0 0 24px rgba(245, 197, 24, 0.2)",
              }}
            >
              <span className="text-base leading-none">+</span>
              <span>Add New Piece</span>
            </Link>
          </div>
        </header>

        {/* Error state */}
        {error && (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && sellerProducts.length === 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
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
          /* Empty state */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#121215]/60 px-6 py-24 text-center">
            <p
              className="text-2xl font-medium text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {search.trim()
                ? "No matching products found"
                : "Your catalog is empty"}
            </p>
            <p className="mt-2 max-w-sm text-sm text-zinc-400">
              {search.trim()
                ? "Try a different keyword or clear your search filter."
                : "Publish your first garment to showcase it to Dripora shoppers."}
            </p>
            {search.trim() ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-6 rounded-xl border border-zinc-700 px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-zinc-300 transition-colors hover:border-[#F5C518] hover:text-[#F5C518]"
              >
                Clear Search
              </button>
            ) : (
              <Link
                to="/seller/create-product"
                className="mt-6 rounded-xl px-7 py-3 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110"
                style={{ backgroundColor: "#F5C518" }}
              >
                Add New Piece
              </Link>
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
                  onClick={() => navigate(`/seller/product/${product._id}`)}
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

                    {/* Subtle gradient overlay */}
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#09090b]/60 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

                    {/* Photo count badge */}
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
                      <span className="text-[11px] text-zinc-500">
                        {formatDate(product.createdAt)}
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      {/* Quick-view Modal for inspecting all images & full description */}
      {selectedProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="relative grid w-full max-w-3xl grid-cols-1 overflow-hidden rounded-2xl border border-zinc-800 bg-[#121215] shadow-2xl md:grid-cols-12"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close button */}
            <button
              type="button"
              onClick={() => setSelectedProduct(null)}
              aria-label="Close preview"
              className="absolute top-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-full border border-zinc-700 bg-[#18181b] text-sm text-zinc-300 transition-colors hover:border-[#F5C518] hover:text-[#F5C518]"
            >
              ×
            </button>

            {/* Gallery side */}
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

            {/* Info side */}
            <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-6">
              <div>
                <p
                  className="text-[11px] font-semibold uppercase tracking-[0.2em]"
                  style={{ color: "#F5C518" }}
                >
                  Dripora Listing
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

              <div className="mt-8 border-t border-zinc-800 pt-4 text-xs text-zinc-500">
                Listed on {formatDate(selectedProduct.createdAt)}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
