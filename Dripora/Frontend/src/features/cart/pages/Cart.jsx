import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router";
import { useCart } from "../hook/useCart";
import { setItems } from "../state/cart.slice";
import { toast } from "../../../components/Toaster";

const CURRENCY_LOCALES = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  JPY: "ja-JP",
  CAD: "en-CA",
};

const formatPrice = (amount, currency = "INR") => {
  if (amount == null) return "—";
  const locale = CURRENCY_LOCALES[currency] || "en-US";
  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount}`;
  }
};

const Cart = () => {
  const dispatch = useDispatch();
  const { handleGetCart, handleIncrementCartItem, handleDecrementCartItem } = useCart();
  const cartItems = useSelector((state) => state.cart.items) || [];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadCart() {
      try {
        setLoading(true);
        setError("");
        await handleGetCart();
      } catch (err) {
        if (!ignore) {
          setError(
            err?.response?.data?.message || "Unable to load your shopping bag."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }
    loadCart();
    return () => {
      ignore = true;
    };
  }, []);

  const handleQuantityChange = (itemId, nextQty, maxStock) => {
    if (nextQty < 1) return;
    const clamped = maxStock != null ? Math.min(nextQty, maxStock) : nextQty;
    dispatch(
      setItems(
        cartItems.map((item) =>
          item._id === itemId ? { ...item, quantity: clamped } : item
        )
      )
    );
    toast.success("Bag quantity updated.");
  };

  const handleRemoveItem = (itemId) => {
    dispatch(setItems(cartItems.filter((item) => item._id !== itemId)));
    toast.info("Item removed from bag.");
  };

  const { totalCount, subtotal, currency } = useMemo(() => {
    let count = 0;
    let sum = 0;
    let curr = "INR";

    cartItems.forEach((item) => {
      const qty = Number(item.quantity) || 1;
      const matchedVariant = item.product?.variants?.find(
        (v) => v._id === item.variant
      );
      const unitPrice =
        item.price || matchedVariant?.price || item.product?.price;
      if (unitPrice?.currency) curr = unitPrice.currency;
      count += qty;
      sum += (Number(unitPrice?.amount) || 0) * qty;
    });

    return { totalCount: count, subtotal: sum, currency: curr };
  }, [cartItems]);

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
     
    

      <main className="mx-auto max-w-6xl px-6 py-10 sm:px-8 lg:py-14">
        {/* Page Header */}
        <header className="mb-10 flex flex-col gap-3 border-b border-zinc-800/80 pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p
              className="text-xs font-semibold uppercase tracking-[0.2em]"
              style={{ color: "#F5C518" }}
            >
              Your Bag • Curated Selection
            </p>
            <h1
              className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Shopping Bag
            </h1>
          </div>
          <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
            {totalCount} {totalCount === 1 ? "Item" : "Items"}
          </p>
        </header>

        {error && (
          <div className="mb-8 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && cartItems.length === 0 ? (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex animate-pulse gap-5 rounded-2xl border border-zinc-800/80 bg-[#121215] p-5"
                >
                  <div className="aspect-[3/4] w-24 rounded-xl bg-zinc-900" />
                  <div className="flex-1 space-y-3 py-1">
                    <div className="h-5 w-1/2 rounded bg-zinc-800" />
                    <div className="h-4 w-1/4 rounded bg-zinc-800/70" />
                    <div className="h-8 w-28 rounded-lg bg-zinc-800" />
                  </div>
                </div>
              ))}
            </div>
            <div className="h-64 animate-pulse rounded-2xl border border-zinc-800/80 bg-[#121215] lg:col-span-4" />
          </div>
        ) : cartItems.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-[#121215]/60 px-6 py-24 text-center">
            <p
              className="text-2xl font-medium text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              Your shopping bag is empty
            </p>
            <p className="mt-2 max-w-sm text-sm text-zinc-400">
              Discover tailored pieces and add your favorites to your bag.
            </p>
            <Link
              to="/"
              className="mt-7 rounded-xl px-7 py-3.5 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110"
              style={{
                backgroundColor: "#F5C518",
                boxShadow: "0 0 24px rgba(245, 197, 24, 0.2)",
              }}
            >
              Explore Collection
            </Link>
          </div>
        ) : (
          /* 2-Column Cart Layout */
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* ── LEFT COLUMN (8/12): Cart Items ── */}
            <section className="space-y-5 lg:col-span-8">
              {cartItems.map((item) => {
                const product = item.product || {};
                const matchedVariant = product.variants?.find(
                  (v) => v._id === item.variant
                );
                const coverUrl =
                  matchedVariant?.image?.[0]?.url ||
                  product.images?.[0]?.url;
                const unitPrice =
                  item.price || matchedVariant?.price || product.price;
                const itemCurrency = unitPrice?.currency || "INR";
                const qty = Number(item.quantity) || 1;
                const lineTotal = (Number(unitPrice?.amount) || 0) * qty;
                const attrEntries = Object.entries(
                  matchedVariant?.attributes || {}
                );
                const maxStock = matchedVariant?.stock;

                return (
                  <article
                    key={item._id}
                    className="flex flex-col gap-5 rounded-2xl border border-zinc-800/90 bg-[#121215] p-5 transition-colors hover:border-zinc-700 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex gap-5">
                      {/* 3:4 Thumbnail */}
                      <Link
                        to={`/product/${product._id}`}
                        className="aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 sm:w-28"
                      >
                        {coverUrl ? (
                          <img
                            src={coverUrl}
                            alt={product.title}
                            className="h-full w-full object-cover transition-transform duration-300 hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-widest text-zinc-600">
                            No Image
                          </div>
                        )}
                      </Link>

                      {/* Product & Variant Info */}
                      <div className="flex flex-col justify-between py-0.5">
                        <div>
                          <Link
                            to={`/product/${product._id}`}
                            className="text-base font-semibold text-white transition-colors hover:text-[#F5C518] sm:text-lg"
                          >
                            {product.title}
                          </Link>

                          {attrEntries.length > 0 && (
                            <div className="mt-2 flex flex-wrap gap-2">
                              {attrEntries.map(([key, val]) => (
                                <span
                                  key={key}
                                  className="rounded-lg border border-zinc-800 bg-[#18181b] px-2.5 py-1 text-xs text-zinc-300"
                                >
                                  <span className="text-zinc-500">{key}:</span>{" "}
                                  <span className="font-medium text-white">
                                    {val}
                                  </span>
                                </span>
                              ))}
                            </div>
                          )}

                          <p className="mt-2 text-xs text-zinc-400">
                            {formatPrice(unitPrice?.amount, itemCurrency)} each
                          </p>
                        </div>

                        {/* Quantity Stepper */}
                        <div className="mt-4 flex items-center gap-4">
                          <div className="inline-flex items-center rounded-xl border border-zinc-800 bg-[#18181b]">
                            <button
                              type="button"
                               onClick={async () => {
                                try {
                                  await handleDecrementCartItem({
                                    productId: product._id,
                                    variantId: item.variant,
                                  });
                                  toast.success("Bag quantity updated.");
                                } catch (err) {
                                  console.log(err);
                                  
                                }
                              }}
                              disabled={qty <= 1}
                              aria-label="Decrease quantity"
                              className="px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:text-[#F5C518] disabled:opacity-40"
                            >
                              −
                            </button>
                            <span className="min-w-[2.25rem] text-center text-xs font-semibold text-white">
                              {qty}
                            </span>
                            <button
                              type="button"
                              onClick={async () => {
                                try {
                                  await handleIncrementCartItem({
                                    productId: product._id,
                                    variantId: item.variant,
                                  });
                                  toast.success("Bag quantity updated.");
                                } catch (err) {
                                  toast.error(
                                    err?.response?.data?.message ||
                                      "Could not update quantity."
                                  );
                                }
                              }}
                              disabled={maxStock != null && qty >= maxStock}
                              aria-label="Increase quantity"
                              className="px-3 py-1.5 text-sm text-zinc-400 transition-colors hover:text-[#F5C518] disabled:opacity-40"
                            >
                              +
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveItem(item._id)}
                            className="text-xs font-medium text-zinc-500 transition-colors hover:text-red-400"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Line Total */}
                    <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4 sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
                      <span className="text-xs uppercase tracking-widest text-zinc-500 sm:hidden">
                        Total
                      </span>
                      <p
                        className="text-lg font-semibold tracking-wide"
                        style={{ color: "#F5C518" }}
                      >
                        {formatPrice(lineTotal, itemCurrency)}
                      </p>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* ── RIGHT COLUMN (4/12): Order Summary ── */}
            <aside className="rounded-2xl border border-zinc-800/90 bg-[#121215] p-6 sm:p-7 lg:sticky lg:top-24 lg:col-span-4">
              <h2
                className="text-2xl font-semibold text-white"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                Order Summary
              </h2>

              <div className="mt-6 space-y-4 text-sm">
                <div className="flex items-center justify-between text-zinc-400">
                  <span>Subtotal ({totalCount} items)</span>
                  <span className="font-medium text-white">
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>

                <div className="flex items-center justify-between text-zinc-400">
                  <span>Shipping</span>
                  <span className="font-medium text-emerald-400">
                    Complimentary
                  </span>
                </div>

                <div className="my-4 h-px bg-zinc-800" />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-zinc-300">
                    Estimated Total
                  </span>
                  <span
                    className="text-xl font-semibold"
                    style={{ color: "#F5C518" }}
                  >
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toast.info("Checkout is coming soon.")}
                className="mt-7 w-full rounded-xl py-4 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110 active:scale-[0.98]"
                style={{
                  backgroundColor: "#F5C518",
                  boxShadow: "0 0 24px rgba(245, 197, 24, 0.2)",
                }}
              >
                Proceed to Checkout
              </button>

              <p className="mt-4 text-center text-xs text-zinc-500">
                Taxes and duties calculated at checkout.
              </p>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};

export default Cart;
