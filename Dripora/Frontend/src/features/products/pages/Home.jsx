import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router";
import { useProduct } from "../hooks/useProduct";
import { setSearchQuery } from "../state/product.slice";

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
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const products = useSelector((state) => state.product.products) || [];
  const search = useSelector((state) => state.product.searchQuery || "");
  const { handleGetAllProducts } = useProduct();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState("featured");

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
    const base = q
      ? products.filter(
          (item) =>
            item.title?.toLowerCase().includes(q) ||
            item.description?.toLowerCase().includes(q)
        )
      : [...products];

    if (sortBy === "price-asc") {
      return [...base].sort(
        (a, b) => (a.price?.amount || 0) - (b.price?.amount || 0)
      );
    }
    if (sortBy === "price-desc") {
      return [...base].sort(
        (a, b) => (b.price?.amount || 0) - (a.price?.amount || 0)
      );
    }
    if (sortBy === "newest") {
      return [...base].sort(
        (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
      );
    }
    return base;
  }, [products, search, sortBy]);

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      {/* ── Editorial Hero Section ── */}
      <section className="relative overflow-hidden border-b border-[var(--border-color)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:py-20">
          {/* Left Copy */}
          <div className="lg:col-span-6">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
              Atelier Season • New Arrivals
            </p>
            <h1 className="font-editorial mt-4 text-4xl font-medium leading-[1.08] tracking-tight text-[var(--text-primary)] sm:text-5xl lg:text-6xl">
              Dress the way you{" "}
              <span className="italic text-[var(--accent)]">want to feel.</span>
            </h1>
            <p className="mt-6 max-w-md text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
              Architectural silhouettes, tactile fabrics, and independent drops
              curated for modern wardrobes.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-4">
              <a
                href="#collection"
                className="rounded-lg bg-[var(--accent)] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-text)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                Explore Collection
              </a>
              <span className="text-xs uppercase tracking-[0.18em] text-[var(--text-secondary)]">
                {products.length} {products.length === 1 ? "Piece" : "Pieces"}{" "}
                Available
              </span>
            </div>
          </div>

          {/* Right Editorial Photography */}
          <div className="grid grid-cols-2 gap-4 lg:col-span-6">
            <div className="aspect-[3/4] overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)]">
              <img
                src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=900&q=80&fit=crop"
                alt="Dripora Menswear Editorial"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            <div className="mt-8 aspect-[3/4] overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)]">
              <img
                src="https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=900&q=80&fit=crop"
                alt="Dripora Womenswear Editorial"
                className="h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Collection Catalog ── */}
      <main
        id="collection"
        className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20"
      >
        {/* Filter & Sort Bar */}
        <div className="mb-10 flex flex-col gap-4 border-b border-[var(--border-color)] pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
              Curated Edit
            </p>
            <h2 className="font-editorial mt-1.5 text-2xl font-medium text-[var(--text-primary)] sm:text-3xl">
              {search.trim()
                ? `Results for "${search.trim()}"`
                : "All Collection"}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {search.trim() && (
              <button
                type="button"
                onClick={() => dispatch(setSearchQuery(""))}
                className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Clear Search ×
              </button>
            )}

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort products"
              className="cursor-pointer rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-2 text-xs font-medium uppercase tracking-wider text-[var(--text-primary)] outline-none transition-colors focus:border-[var(--accent)]"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Newest Arrivals</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-8 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
            {error}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && products.length === 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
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
                ? "No matching pieces found"
                : "No pieces available yet"}
            </p>
            <p className="mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
              {search.trim()
                ? "Try another keyword or clear your search filter."
                : "New drops will appear here as soon as sellers publish them."}
            </p>
            {search.trim() && (
              <button
                type="button"
                onClick={() => dispatch(setSearchQuery(""))}
                className="mt-6 rounded-lg border border-[var(--border-color)] px-5 py-2.5 text-xs font-semibold uppercase tracking-widest text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Clear Search
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => {
              const coverUrl = product.images?.[0]?.url;
              const imageCount = product.images?.length || 0;

              return (
                <article
                  key={product._id}
                  onClick={() => navigate(`/product/${product._id}`)}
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

                    {imageCount > 1 && (
                      <span className="absolute top-3 right-3 rounded-md border border-white/15 bg-black/70 px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-white backdrop-blur-sm">
                        {imageCount} photos
                      </span>
                    )}
                  </div>

                  <div className="space-y-3 p-5">
                    <div>
                      <h3 className="font-editorial truncate text-lg font-medium text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                        {product.title}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-3">
                      <span className="text-sm font-semibold tracking-wide text-[var(--accent)]">
                        {formatPrice(product.price)}
                      </span>
                      <span className="text-[11px] font-medium uppercase tracking-widest text-[var(--text-secondary)] transition-colors group-hover:text-[var(--text-primary)]">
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

      {/* ── Editorial Brand Statement ── */}
      <section className="border-t border-[var(--border-color)] bg-[var(--bg-secondary)]">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-5 py-16 sm:px-8 md:grid-cols-3">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              01 / Provenance
            </p>
            <h3 className="font-editorial mt-2 text-xl text-[var(--text-primary)]">
              Independent Ateliers
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Every piece on Dripora is crafted and listed directly by verified
              designers and studios.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              02 / Craftsmanship
            </p>
            <h3 className="font-editorial mt-2 text-xl text-[var(--text-primary)]">
              Considered Materials
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Tailored silhouettes, heavyweight cottons, and enduring finishes
              built to outlast seasons.
            </p>
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              03 / Delivery
            </p>
            <h3 className="font-editorial mt-2 text-xl text-[var(--text-primary)]">
              Seamless Dispatch
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              Complimentary shipping and effortless returns across every curated
              order.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
