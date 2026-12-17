import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import { useCart } from "../hook/useCart";
import { useWishlist } from "../../wishlist/hooks/useWishlist";
import { toast } from "../../../components/Toaster";
import { useRazorpay } from "react-razorpay";
import { useNavigate } from "react-router";

const CURRENCY_LOCALES = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  JPY: "ja-JP",
  CAD: "en-CA",
};

const PROMO_CODES = {
  DRIPORA10: { rate: 0.1, label: "10% Atelier Privilege" },
  GOLD15: { rate: 0.15, label: "15% Gold Member" },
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

const getMatchedVariant = (item) => {
  const variants = item.product?.variants;
  if (Array.isArray(variants)) {
    return variants.find((variant) => variant._id === item.variant);
  }
  return variants?._id === item.variant ? variants : undefined;
};

const getCurrentCartPrice = (item) => {
  const matchedVariant = getMatchedVariant(item);
  return matchedVariant?.price || item.price || item.product?.price;
};

const Cart = () => {
  const { handleGetCart, handleIncrementCartItem, handleDecrementCartItem, handleCreateCartOrder, handleVerifyCartOrder, handleRemoveFromCart } =
    useCart();
  const { handleAddToWishlist, handleRemoveFromWishlist } = useWishlist();
  const cartItems = useSelector((state) => state.cart.items) || [];
  const wishlistItems = useSelector((state) => state.wishlist?.wishlist) || [];

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingKey, setUpdatingKey] = useState(null);
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);
  const [removingId, setRemovingId] = useState(null);


  const [promoInput, setPromoInput] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);

  const { isLoading, Razorpay } = useRazorpay();
  const user = useSelector(state => state.user)
  const navigate = useNavigate()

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

  const handleStepQuantity = async (action, productId, variantId, itemId) => {
    const key = `${itemId}-${action}`;
    try {
      setUpdatingKey(key);
      if (action === "inc") {
        await handleIncrementCartItem({ productId, variantId });
      } else {
        await handleDecrementCartItem({ productId, variantId });
      }
      toast.success("Bag quantity updated.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Could not update quantity."
      );
    } finally {
      setUpdatingKey(null);
    }
  };

  const handleConfirmRemove = async (itemId, productId, variantId) => {
    setRemovingId(itemId);
    setConfirmRemoveId(null);
    try {
      await handleRemoveFromCart({ productId, variantId });
      toast.info("Item removed from bag.");
    } catch (err) {
      setRemovingId(null);
      toast.error(
        err?.response?.data?.message || "Could not remove item from bag."
      );
    }
  };

  const toggleWishlist = async (productId, variantId, currentlyWishlisted) => {
    try {
      if (currentlyWishlisted) {
        await handleRemoveFromWishlist({ productId, variantId });
        toast.info("Removed from wishlist.");
      } else {
        await handleAddToWishlist({ productId, variantId });
        toast.success("Saved to your wishlist.");
      }
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Could not update wishlist."
      );
    }
  };

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) {
      toast.warning("Enter a promo code first.");
      return;
    }
    const match = PROMO_CODES[code];
    if (!match) {
      toast.error("Invalid promo code. Try DRIPORA10 or GOLD15.");
      return;
    }
    setAppliedPromo({ code, ...match });
    setPromoInput("");
    toast.success(`${code} applied — ${match.label}.`);
  };

  async function handleCheckout(){
      const order = await handleCreateCartOrder()
      console.log(order);

      const options = {
      key: "rzp_test_UApx9auHoG5l06",
      amount: order.amount, // Amount in paise
      currency: order.currency,
      name: "Dripora",
      description: "Test Transaction",
      order_id: order.id, // Generate order_id on server
      handler:async  (response) => {
       
        const isValid = await handleVerifyCartOrder(response)

        if(isValid){
          navigate(`/order-success?order_id=${response?.razorpay_order_id}`)
        }
      },
      prefill: {
        name: user?.fullname,
        email: user?.email,
        contact: user?.contact,
      },
      theme: {
        color: "#ff0620",
      },
    };

    const razorpayInstance = new Razorpay(options);
    razorpayInstance.open();
  }

  const { totalCount, subtotal, discount, grandTotal, currency } =
    useMemo(() => {
      let count = 0;
      let sum = 0;
      let curr = "INR";

      cartItems.forEach((item) => {
        const qty = Number(item.quantity) || 1;
        const unitPrice = getCurrentCartPrice(item);
        if (unitPrice?.currency) curr = unitPrice.currency;
        count += qty;
        sum += (Number(unitPrice?.amount) || 0) * qty;
      });

      const disc = appliedPromo ? Math.round(sum * appliedPromo.rate) : 0;
      const total = Math.max(0, sum - disc);

      return {
        totalCount: count,
        subtotal: sum,
        discount: disc,
        grandTotal: total,
        currency: curr,
      };
    }, [cartItems, appliedPromo]);

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-8 lg:py-14">
        {/* ── Header ── */}
        <header className="mb-10 flex flex-col gap-6 border-b border-[var(--border-color)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
            >
              <span>←</span>
              <span>Continue Shopping</span>
            </Link>

            <h1 className="font-editorial mt-4 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              Your Shopping Bag
            </h1>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">
              Your style, just a step away.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start sm:self-auto">
            <span className="rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--accent)]">
              {totalCount} {totalCount === 1 ? "Item" : "Items"}
            </span>
          </div>
        </header>

        {/* Error Banner */}
        {error && (
          <div className="mb-8 flex items-center justify-between gap-4 rounded-2xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-500">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => handleGetCart()}
              className="shrink-0 text-xs font-semibold uppercase tracking-widest underline hover:text-[var(--accent)]"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeleton */}
        {loading && cartItems.length === 0 ? (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-8">
              {Array.from({ length: 2 }).map((_, idx) => (
                <div
                  key={idx}
                  className="flex animate-pulse gap-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5"
                >
                  <div className="aspect-[3/4] w-24 rounded-xl bg-[var(--bg-muted)] sm:w-28" />
                  <div className="flex-1 space-y-3 py-1">
                    <div className="h-5 w-1/2 rounded bg-[var(--border-color)]" />
                    <div className="h-3.5 w-1/4 rounded bg-[var(--border-color)] opacity-70" />
                    <div className="h-9 w-32 rounded-xl bg-[var(--border-color)]" />
                  </div>
                </div>
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] lg:col-span-4" />
          </div>
        ) : cartItems.length === 0 ? (
          /* ── Empty Cart Experience ── */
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
                  d="M15.75 10.5V6a3.75 3.75 0 10-7.5 0v4.5m11.356-1.993l1.263 12c.07.665-.45 1.243-1.119 1.243H4.25a1.125 1.125 0 01-1.12-1.243l1.264-12A1.125 1.125 0 015.513 7.5h12.974c.576 0 1.059.435 1.119 1.007z"
                />
              </svg>
            </div>

            <h2 className="font-editorial text-3xl font-semibold text-[var(--text-primary)] sm:text-4xl">
              Your bag is waiting.
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
              Discover pieces that define your style.
            </p>
            <Link
              to="/"
              className="mt-8 inline-flex items-center justify-center rounded-xl bg-[var(--accent)] px-8 py-4 text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-text)] transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
            >
              Explore Collection
            </Link>
          </section>
        ) : (
          /* ── Two-Column Cart Layout ── */
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-start">
            {/* LEFT COLUMN: Cart Items */}
            <section className="space-y-5 lg:col-span-8">
              {cartItems.map((item) => {
                const product = item.product || {};
                const matchedVariant = getMatchedVariant(item);
                const coverUrl =
                  matchedVariant?.image?.[0]?.url || product.images?.[0]?.url;
                const unitPrice = getCurrentCartPrice(item);
                const itemCurrency = unitPrice?.currency || "INR";
                const previousPrice = item.price;
                const priceDifference =
                  Number(unitPrice?.amount) - Number(previousPrice?.amount);
                const hasPriceChange =
                  previousPrice?.amount != null &&
                  unitPrice?.amount != null &&
                  Number.isFinite(priceDifference) &&
                  (previousPrice.currency || "INR") ===
                    (unitPrice.currency || "INR") &&
                  priceDifference !== 0;
                const qty = Number(item.quantity) || 1;
                const lineTotal = (Number(unitPrice?.amount) || 0) * qty;
                const attrEntries = Object.entries(
                  matchedVariant?.attributes || {}
                );
                const maxStock = matchedVariant?.stock;
                const isWishlisted = wishlistItems.some((entry) => {
                  const p = entry?.product || entry;
                  return (
                    p?._id === product._id &&
                    (!item.variant ||
                      !entry?.variant ||
                      entry.variant === item.variant)
                  );
                });
                const isRemoving = removingId === item._id;
                const isConfirming = confirmRemoveId === item._id;

                return (
                  <article
                    key={item._id}
                    className={`group rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)] p-5 shadow-sm transition-all duration-300 hover:border-[var(--accent)]/50 hover:shadow-md sm:p-6 ${
                      isRemoving
                        ? "scale-[0.98] opacity-0"
                        : "scale-100 opacity-100"
                    }`}
                  >
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-stretch sm:justify-between">
                      {/* Image + Details */}
                      <div className="flex gap-5">
                        <Link
                          to={`/product/${product._id}`}
                          className="aspect-[3/4] w-24 shrink-0 overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)] sm:w-32"
                        >
                          {coverUrl ? (
                            <img
                              src={coverUrl}
                              alt={product.title}
                              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-widest text-[var(--text-secondary)]">
                              No Image
                            </div>
                          )}
                        </Link>

                        <div className="flex flex-1 flex-col justify-between py-0.5">
                          <div>
                           
                            <Link
                              to={`/product/${product._id}`}
                              className="font-editorial mt-1 block text-lg font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent)] sm:text-xl"
                            >
                              {product.title}
                            </Link>

                            {/* Variant Attributes (Size, Color, etc.) */}
                            {attrEntries.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-2">
                                {attrEntries.map(([key, val]) => (
                                  <span
                                    key={key}
                                    className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
                                  >
                                    {key}:{" "}
                                    <span className="font-medium text-[var(--text-primary)]">
                                      {val}
                                    </span>
                                  </span>
                                ))}
                              </div>
                            )}

                            <p className="mt-2.5 text-xs text-[var(--text-secondary)]">
                              {maxStock != null ? (
                                Number(maxStock) > 0 ? (
                                  <span className="font-medium text-emerald-500">
                                    In Stock ({Number(maxStock)} available)
                                  </span>
                                ) : (
                                  <span className="font-medium text-red-500">
                                    Out of Stock
                                  </span>
                                )
                              ) : (
                                <span className="opacity-75">Stock unavailable</span>
                              )}
                            </p>
                            {hasPriceChange &&
                              (priceDifference < 0 ? (
                                <p className="mt-2 text-xs font-medium text-emerald-500">
                                  You save{" "}
                                  {formatPrice(
                                    Math.abs(priceDifference),
                                    itemCurrency
                                  )}
                                  ; you&apos;ll get it at{" "}
                                  {formatPrice(unitPrice?.amount, itemCurrency)}.
                                </p>
                              ) : (
                                <p className="mt-2 text-xs font-medium text-amber-600 dark:text-amber-400">
                                  Price warning: this product costs{" "}
                                  {formatPrice(priceDifference, itemCurrency)}{" "}
                                  more now.
                                </p>
                              ))}
                          </div>

                          {/* Quantity + Wishlist + Remove Controls */}
                          <div className="mt-5 flex flex-wrap items-center gap-4">
                            <div className="inline-flex items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]">
                              <button
                                type="button"
                                onClick={() =>
                                  handleStepQuantity(
                                    "dec",
                                    product._id,
                                    item.variant,
                                    item._id
                                  )
                                }
                                disabled={
                                  qty <= 1 || updatingKey === `${item._id}-dec`
                                }
                                aria-label="Decrease quantity"
                                className="px-3.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                −
                              </button>
                              <span className="min-w-[2.25rem] text-center text-xs font-semibold text-[var(--text-primary)]">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() =>
                                  handleStepQuantity(
                                    "inc",
                                    product._id,
                                    item.variant,
                                    item._id
                                  )
                                }
                                disabled={
                                  (maxStock != null && qty >= maxStock) ||
                                  updatingKey === `${item._id}-inc`
                                }
                                aria-label="Increase quantity"
                                className="px-3.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                +
                              </button>
                            </div>

                            {/* Wishlist Button */}
                            <button
                              type="button"
                              onClick={() =>
                                toggleWishlist(
                                  product._id,
                                  item.variant,
                                  isWishlisted
                                )
                              }
                              aria-label="Save to wishlist"
                              className={`inline-flex items-center gap-1.5 text-xs font-medium transition-colors ${
                                isWishlisted
                                  ? "text-[var(--accent)]"
                                  : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                              }`}
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                fill={isWishlisted ? "var(--accent)" : "none"}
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
                              <span className="hidden sm:inline">
                                {isWishlisted ? "Saved" : "Wishlist"}
                              </span>
                            </button>

                            {/* Remove with Confirmation */}
                            {isConfirming ? (
                              <div className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-2.5 py-1 text-xs">
                                <button
                                  type="button"
                                  onClick={() =>
                                    handleConfirmRemove(
                                      item._id,
                                      product._id,
                                      item.variant
                                    )
                                  }
                                  disabled={isRemoving}
                                  className="font-semibold text-red-500 hover:text-red-400"
                                >
                                  Confirm
                                </button>
                                <span className="text-[var(--text-secondary)]">|</span>
                                <button
                                  type="button"
                                  onClick={() => setConfirmRemoveId(null)}
                                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                                >
                                  Cancel
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setConfirmRemoveId(item._id)}
                                className="text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-red-500"
                              >
                                Remove
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Line Total */}
                      <div className="flex items-center justify-between border-t border-[var(--border-color)] pt-4 sm:flex-col sm:items-end sm:justify-between sm:border-t-0 sm:pt-0">
                        <span className="text-xs uppercase tracking-widest text-[var(--text-secondary)] sm:hidden">
                          Total
                        </span>
                        <p className="text-lg font-semibold tracking-wide text-[var(--accent)] sm:text-xl">
                          {formatPrice(lineTotal, itemCurrency)}
                        </p>
                      </div>
                    </div>
                  </article>
                );
              })}
            </section>

            {/* RIGHT COLUMN: Sticky Order Summary */}
            <aside className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-sm sm:p-7 lg:sticky lg:top-24 lg:col-span-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                Summary
              </p>
              <h2 className="font-editorial mt-1 text-2xl font-semibold text-[var(--text-primary)]">
                Order Summary
              </h2>

              {/* Promo Code Input */}
              <form onSubmit={handleApplyPromo} className="mt-6">
                <label
                  htmlFor="promoCode"
                  className="mb-2 block text-[11px] font-medium uppercase tracking-widest text-[var(--text-secondary)]"
                >
                  Promo Code
                </label>
                <div className="flex gap-2">
                  <input
                    id="promoCode"
                    type="text"
                    value={promoInput}
                    onChange={(e) => setPromoInput(e.target.value)}
                    placeholder="e.g. DRIPORA10"
                    className="min-w-0 flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none transition-all focus:border-[var(--accent)]"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-xl border border-[var(--border-color)] bg-[var(--bg-card)] px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                  >
                    Apply
                  </button>
                </div>
                {appliedPromo && (
                  <div className="mt-2.5 flex items-center justify-between rounded-lg border border-[var(--accent)]/30 bg-[var(--accent)]/10 px-3 py-1.5 text-xs text-[var(--accent)]">
                    <span>
                      {appliedPromo.code} • {appliedPromo.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => setAppliedPromo(null)}
                      aria-label="Remove promo code"
                      className="font-bold hover:opacity-75"
                    >
                      ×
                    </button>
                  </div>
                )}
              </form>

              <div className="mt-6 space-y-3.5 text-sm">
                <div className="flex items-center justify-between text-[var(--text-secondary)]">
                  <span>Subtotal ({totalCount} items)</span>
                  <span className="font-medium text-[var(--text-primary)]">
                    {formatPrice(subtotal, currency)}
                  </span>
                </div>

                {discount > 0 && (
                  <div className="flex items-center justify-between text-emerald-500">
                    <span>Discount ({appliedPromo.code})</span>
                    <span className="font-medium">
                      −{formatPrice(discount, currency)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-[var(--text-secondary)]">
                  <span>Shipping</span>
                  <span className="font-medium text-emerald-500">
                    Complimentary
                  </span>
                </div>

                <div className="flex items-center justify-between text-[var(--text-secondary)]">
                  <span>Estimated Tax</span>
                  <span className="text-[var(--text-primary)]">Included</span>
                </div>

                <div className="my-4 h-px bg-[var(--border-color)]" />

                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
                    Grand Total
                  </span>
                  <span className="text-2xl font-semibold text-[var(--accent)]">
                    {formatPrice(grandTotal, currency)}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="mt-7 w-full rounded-xl bg-[var(--accent)] py-4 text-xs font-bold uppercase tracking-[0.2em] text-[var(--accent-text)] transition-all duration-200 hover:brightness-110 active:scale-[0.98]"
              >
                Proceed to Checkout
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-[var(--text-secondary)]">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-3.5 w-3.5 text-[var(--accent)]"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z"
                  />
                </svg>
                <span>Secure checkout • Complimentary returns</span>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};

export default Cart;
