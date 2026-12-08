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
  const navigate = useNavigate();
  const { handleGetSellerPoduct } = useProduct();
  const sellerProducts = useSelector((state) => state.product.sellerProducts) || [];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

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

  const { totalVariants, totalStock } = useMemo(() => {
    let variantsCount = 0;
    let stockCount = 0;
    sellerProducts.forEach((p) => {
      const variants = p.variants || [];
      variantsCount += variants.length;
      variants.forEach((v) => {
        stockCount += Number(v.stock) || 0;
      });
    });
    return { totalVariants: variantsCount, totalStock: stockCount };
  }, [sellerProducts]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Top Header */}
        <header className="mb-10 flex flex-col gap-8 border-b border-[var(--border-color)] pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              Seller Studio • Inventory
            </p>
            <h1 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              Your Collection
            </h1>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              Manage your published garments, variants, and live stock.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative w-full sm:w-64">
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
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search studio..."
                className="w-full rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] py-3 pr-4 pl-10 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none transition-all focus:border-[var(--accent)]"
              />
            </div>

            <Link
              to="/seller/create-product"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <span className="text-base leading-none">+</span>
              <span>Add New Piece</span>
            </Link>
          </div>
        </header>

        {/* Studio Overview Stats */}
        <section className="mb-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)]">
              Published Pieces
            </p>
            <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
              {sellerProducts.length}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)]">
              Total Variants
            </p>
            <p className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
              {totalVariants}
            </p>
          </div>
          <div className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm">
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)]">
              Units in Stock
            </p>
            <p className="mt-2 text-2xl font-semibold text-[var(--accent)]">
              {totalStock}
            </p>
          </div>
        </section>

        {/* Error state */}
        {error && (
          <div className="mb-8 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {loading && sellerProducts.length === 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="animate-pulse overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)]"
              >
                <div className="aspect-[3/4] w-full bg-[var(--bg-muted)]" />
                <div className="space-y-3 p-5">
                  <div className="h-4 w-2/3 rounded bg-[var(--border-color)]" />
                  <div className="h-3 w-full rounded bg-[var(--border-color)] opacity-70" />
                  <div className="h-4 w-1/3 rounded bg-[var(--border-color)]" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-24 text-center">
            <p className="font-editorial text-2xl font-medium text-[var(--text-primary)]">
              {search.trim()
                ? "No matching products found"
                : "Your studio catalog is empty"}
            </p>
            <p className="mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
              {search.trim()
                ? "Try a different keyword or clear your search filter."
                : "Publish your first garment to showcase it to Dripora shoppers."}
            </p>
            {search.trim() ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="mt-6 rounded-lg border border-[var(--border-color)] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Clear Search
              </button>
            ) : (
              <Link
                to="/seller/create-product"
                className="mt-6 rounded-lg bg-[var(--accent)] px-7 py-3 text-xs font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110"
              >
                Add New Piece
              </Link>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const coverUrl = product.images?.[0]?.url;
              const variantCount = product.variants?.length || 0;

              return (
                <article
                  key={product._id}
                  onClick={() => navigate(`/seller/product/${product._id}`)}
                  className="group cursor-pointer overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] shadow-sm transition-all duration-300 hover:border-[var(--accent)]/60 hover:shadow-md"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-muted)]">
                    {coverUrl ? (
                      <img
                        src={coverUrl}
                        alt={product.title}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[var(--text-secondary)]">
                        No Image
                      </div>
                    )}

                    <span className="absolute top-3 right-3 rounded-md border border-white/15 bg-black/75 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
                      {variantCount}{" "}
                      {variantCount === 1 ? "variant" : "variants"}
                    </span>
                  </div>

                  <div className="space-y-3 p-5">
                    <div>
                      <h2 className="font-editorial truncate text-lg font-medium text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                        {product.title}
                      </h2>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3">
                      <span className="text-sm font-semibold tracking-wide text-[var(--accent)]">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-[11px] text-[var(--text-secondary)]">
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
    </div>
  );
};

export default Dashboard;
