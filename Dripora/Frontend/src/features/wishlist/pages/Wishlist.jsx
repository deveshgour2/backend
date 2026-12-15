import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { useWishlist } from "../hooks/useWishlist";
import { setWishlist } from "../state/wishlist.slice";
import { useCart } from "../../cart/hook/useCart";
import { toast } from "../../../components/Toaster";

const CURRENCY_LOCALES = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  JPY: "ja-JP",
  CAD: "en-CA",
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

const Wishlist = () => {
  const dispatch = useDispatch();
  const { handleGetWishlist, handleRemoveFromWishlist } = useWishlist();
  const { handleAddItem } = useCart();

  const rawWishlist = useSelector((state) => state.wishlist?.wishlist) || [];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [movingId, setMovingId] = useState(null);

  useEffect(() => {
    let ignore = false;
    async function loadWishlist() {
      try {
        setLoading(true);
        setError("");
        await handleGetWishlist();
      } catch (err) {
        if (!ignore) {
          setError(
            err?.response?.data?.message || "Unable to load your wishlist."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadWishlist();
    return () => {
      ignore = true;
    };
  }, []);

  const handleRemove = (targetId) => {
    const updated = rawWishlist.filter((entry) => {
      const product = entry?.product || entry;
      return entry?._id !== targetId && product?._id !== targetId;
    });
    dispatch(setWishlist(updated));
    toast.info("Removed from wishlist.");
  };

  const handleMoveToBag = async (product) => {
    const firstVariantId = product?.variants?.[0]?._id;
    if (!firstVariantId) {
      toast.info("Select your preferred variant on the product page.");
      return;
    }
    try {
      setMovingId(product._id);
      await handleAddItem({
        productId: product._id,
        variantId: firstVariantId,
      });
      toast.success("Moved to your shopping bag.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Could not add item to bag."
      );
    } finally {
      setMovingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:py-14">
        {/* Header */}
        <header className="mb-10 flex flex-col gap-6 border-b border-[var(--border-color)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
            >
              <span>←</span>
              <span>Continue Shopping</span>
            </Link>

            <p className="mt-5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              Curated Archive
            </p>
            <h1 className="font-editorial mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              Your Wishlist
            </h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Pieces saved for your wardrobe.
            </p>
          </div>

          <span className="self-start rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)] sm:self-auto">
            {rawWishlist.length}{" "}
            {rawWishlist.length === 1 ? "Piece" : "Pieces"}
          </span>
        </header>

        {/* Error */}
        {error && (
          <div className="mb-8 flex items-center justify-between gap-4 rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-500">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => handleGetWishlist()}
              className="shrink-0 text-xs font-semibold uppercase tracking-widest underline hover:text-[var(--accent)]"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && rawWishlist.length === 0 ? (
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)]"
              >
                <div className="aspect-[3/4] w-full bg-[var(--bg-muted)]" />
                <div className="space-y-3 p-5">
                  <div className="h-5 w-2/3 rounded bg-[var(--border-color)]" />
                  <div className="h-4 w-1/3 rounded bg-[var(--border-color)]" />
                  <div className="h-10 w-full rounded-lg bg-[var(--border-color)]" />
                </div>
              </div>
            ))}
          </div>
        ) : rawWishlist.length === 0 ? (
          /* Empty State */
          <section className="flex flex-col items-center justify-center rounded-3xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-24 text-center shadow-sm">
            <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)]">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-9 w-9"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.5}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"
                />
              </svg>
            </div>

            <h2 className="font-editorial text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
              Your wishlist is empty.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              Save pieces you love to revisit them anytime.
            </p>
            <Link
              to="/"
              className="mt-8 inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-text)] transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
            >
              Explore Collection
            </Link>
          </section>
        ) : (
          /* Wishlist Grid */
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rawWishlist.map((entry, idx) => {
              const product = entry?.product || entry || {};
              const coverUrl = product.images?.[0]?.url;
              const variantCount = product.variants?.length || 0;
              const itemId = entry?._id || product._id || idx;

              return (
                <article
                  key={itemId}
                  className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] shadow-sm transition-all duration-300 hover:border-[var(--accent)]/60 hover:shadow-md"
                >
                  <div className="relative aspect-[3/4] w-full overflow-hidden bg-[var(--bg-muted)]">
                    <Link
                      to={`/product/${product._id}`}
                      className="block h-full w-full"
                    >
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
                    </Link>

                    <button
                      type="button"
                     onClick={async () => {
    try {
        await handleRemoveFromWishlist({
            productId: product._id,
            variantId: entry.variant
        });

        toast.success("Removed from wishlist.");
    } catch (err) {
        toast.error(
            err?.response?.data?.message ||
            "Could not remove item from wishlist."
        );
    }
}}
                      aria-label="Remove from wishlist"
                      className="absolute top-3 right-3 flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/70 text-white backdrop-blur-sm transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-4 w-4"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                      >
                        <path d="M11.645 20.91l-.007-.003-.022-.012a15.247 15.247 0 01-.383-.218 25.18 25.18 0 01-4.244-3.17C4.688 15.36 2.25 12.174 2.25 8.25 2.25 5.322 4.714 3 7.688 3A5.5 5.5 0 0112 5.052 5.5 5.5 0 0116.313 3c2.973 0 5.437 2.322 5.437 5.25 0 3.925-2.438 7.111-4.739 9.256a25.175 25.175 0 01-4.244 3.17 15.247 15.247 0 01-.383.219l-.022.012-.007.004-.003.001a.752.752 0 01-.704 0l-.003-.001z" />
                      </svg>
                    </button>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                    <div>
                      <Link
                        to={`/product/${product._id}`}
                        className="font-editorial block truncate text-lg font-medium text-[var(--text-primary)] transition-colors hover:text-[var(--accent)]"
                      >
                        {product.title || "Untitled Piece"}
                      </Link>
                      <div className="mt-1.5 flex items-center justify-between">
                        <span className="text-sm font-semibold tracking-wide text-[var(--accent)]">
                          {formatPrice(product.price)}
                        </span>
                        {variantCount > 0 && (
                          <span className="text-[11px] uppercase tracking-wider text-[var(--text-secondary)]">
                            {variantCount}{" "}
                            {variantCount === 1 ? "option" : "options"}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => handleMoveToBag(product)}
                        disabled={movingId === product._id}
                        className="flex-1 rounded-lg bg-[var(--accent)] px-3 py-2.5 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-50"
                      >
                        {movingId === product._id ? "Adding..." : "Move to Bag"}
                      </button>
                      <Link
                        to={`/product/${product._id}`}
                        className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-3.5 py-2.5 text-[11px] font-semibold uppercase tracking-widest text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default Wishlist;
