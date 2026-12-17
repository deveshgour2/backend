import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate, useParams } from "react-router";
import { useProduct } from "../hooks/useProduct";
import { useCart } from "../../cart/hook/useCart";
import { toast } from "../../../components/Toaster";
import { useWishlist } from "../../wishlist/hooks/useWishlist";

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

const ProductDetail = () => {
  const { handleAddToWishlist, handleRemoveFromWishlist } = useWishlist();
  const { productId } = useParams();
  const navigate = useNavigate();
  const { handleGetProductById } = useProduct();
  const { handleAddItem } = useCart();
  const allProducts = useSelector((state) => state.product.products) || [];
  const wishlistItems = useSelector((state) => state.wishlist?.wishlist) || [];

  const [product, setProduct] = useState(null);
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [activeIndex, setActiveIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let ignore = false;
    async function fetchProductDetails() {
      try {
        setLoading(true);
        setError("");
        const data = await handleGetProductById(productId);
        if (!ignore) {
          setProduct(data);
          setSelectedAttributes(data?.variants?.[0]?.attributes || {});
          setActiveIndex(0);
          setQuantity(1);
        }
      } catch (err) {
        if (!ignore) {
          setError(
            err?.response?.data?.message || "Unable to load product details."
          );
        }
      } finally {
        if (!ignore) setLoading(false);
      }
    }

    if (productId) {
      fetchProductDetails();
    }
    return () => {
      ignore = true;
    };
  }, [productId]);

  const variants = product?.variants || [];

  const attributeGroups = useMemo(() => {
    const groups = {};
    variants.forEach((variant) => {
      Object.entries(variant.attributes || {}).forEach(([key, val]) => {
        if (!groups[key]) groups[key] = new Set();
        groups[key].add(val);
      });
    });
    return Object.entries(groups).map(([key, valuesSet]) => ({
      key,
      values: Array.from(valuesSet),
    }));
  }, [variants]);

  const selectedVariant = useMemo(() => {
    if (!variants.length) return null;
    return (
      variants.find((variant) => {
        const attrs = variant.attributes || {};
        return Object.entries(attrs).every(
          ([k, v]) => selectedAttributes[k] === v
        );
      }) || variants[0]
    );
  }, [variants, selectedAttributes]);

  const handleSelectAttribute = (key, value) => {
    const nextAttrs = { ...selectedAttributes, [key]: value };
    const exactMatch = variants.find((variant) => {
      const attrs = variant.attributes || {};
      return Object.entries(attrs).every(([k, v]) => nextAttrs[k] === v);
    });

    if (exactMatch) {
      setSelectedAttributes(nextAttrs);
    } else {
      const partialMatch = variants.find(
        (variant) => variant.attributes?.[key] === value
      );
      setSelectedAttributes(partialMatch?.attributes || nextAttrs);
    }
    setActiveIndex(0);
    setQuantity(1);
  };

  const images =
    selectedVariant?.image?.length > 0
      ? selectedVariant.image
      : product?.images || [];
  const activePrice =
    selectedVariant?.price?.amount != null
      ? selectedVariant.price
      : product?.price;
  const hasMultipleImages = images.length > 1;
  const maxStock = selectedVariant?.stock;
  const isWishlisted = wishlistItems.some((entry) => {
    const p = entry?.product || entry;
    return (
      p?._id === product?._id &&
      (!selectedVariant?._id ||
        !entry?.variant ||
        entry.variant === selectedVariant._id)
    );
  });

  const relatedProducts = useMemo(
    () => allProducts.filter((p) => p._id !== productId).slice(0, 4),
    [allProducts, productId]
  );

  const handlePrevImage = () => {
    if (!images.length) return;
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    if (!images.length) return;
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const onAddToCart = async () => {
    try {
      setAdding(true);
      await handleAddItem({
        productId: product._id,
        variantId: selectedVariant?._id,
      });
      toast.success("Added to your shopping bag.");
    } catch (err) {
      toast.error(
        err?.response?.data?.message || "Could not add item to bag."
      );
    } finally {
      setAdding(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
          >
            <span>←</span>
            <span>Back to Collection</span>
          </button>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="animate-pulse lg:col-span-7">
              <div className="aspect-[3/4] w-full rounded-lg bg-[var(--bg-muted)]" />
            </div>
            <div className="animate-pulse space-y-5 lg:col-span-5">
              <div className="h-4 w-24 rounded bg-[var(--border-color)]" />
              <div className="h-10 w-3/4 rounded bg-[var(--border-color)]" />
              <div className="h-6 w-1/3 rounded bg-[var(--border-color)]" />
              <div className="h-24 w-full rounded bg-[var(--bg-muted)]" />
              <div className="h-12 w-full rounded-lg bg-[var(--border-color)]" />
            </div>
          </div>
        ) : error || !product ? (
          <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-16 text-center">
            <p className="font-editorial text-2xl font-medium text-[var(--text-primary)]">
              {error || "Product not found"}
            </p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-lg bg-[var(--accent)] px-6 py-3 text-xs font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110"
            >
              Back to Collection
            </Link>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
              {/* ── LEFT: Image Gallery (Thumbnails left of Cover) ── */}
              <div className="flex flex-col-reverse gap-4 sm:flex-row lg:col-span-7">
                {images.length > 0 && (
                  <div className="flex gap-3 overflow-x-auto pb-1 sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:pb-0">
                    {images.map((img, idx) => (
                      <button
                        key={img._id || idx}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        aria-label={`View image ${idx + 1}`}
                        className={`aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-lg border transition-all sm:w-full ${
                          idx === activeIndex
                            ? "border-[var(--accent)] opacity-100"
                            : "border-[var(--border-color)] opacity-55 hover:opacity-90"
                        }`}
                      >
                        <img
                          src={img.url}
                          alt={`${product.title} thumbnail ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                <div className="relative flex-1 overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="aspect-[3/4] w-full bg-[var(--bg-muted)]">
                    {images[activeIndex]?.url ? (
                      <img
                        src={images[activeIndex].url}
                        alt={product.title}
                        className="h-full w-full object-cover transition-opacity duration-300"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-[var(--text-secondary)]">
                        No Image
                      </div>
                    )}
                  </div>

                  {hasMultipleImages && (
                    <>
                      <button
                        type="button"
                        onClick={handlePrevImage}
                        aria-label="Previous image"
                        className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-sm transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                            d="M15.75 19.5L8.25 12l7.5-7.5"
                          />
                        </svg>
                      </button>

                      <button
                        type="button"
                        onClick={handleNextImage}
                        aria-label="Next image"
                        className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/65 text-white backdrop-blur-sm transition-all hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                            d="M8.25 4.5l7.5 7.5-7.5 7.5"
                          />
                        </svg>
                      </button>

                      <span className="absolute right-3 bottom-3 rounded-md border border-white/15 bg-black/70 px-3 py-1 text-xs font-medium text-white backdrop-blur-sm">
                        {activeIndex + 1} / {images.length}
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* ── RIGHT: Product Info & Actions ── */}
              <div className="flex flex-col justify-center lg:col-span-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                    Dripora Collection
                  </p>
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        if (!product?._id || !selectedVariant?._id) {
                          toast.error("Please select a valid product variant.");
                          return;
                        }
                        if (isWishlisted) {
                          await handleRemoveFromWishlist({
                            productId: product._id,
                            variantId: selectedVariant._id,
                          });
                          toast.info("Removed from wishlist.");
                        } else {
                          await handleAddToWishlist({
                            productId: product._id,
                            variantId: selectedVariant._id,
                          });
                          toast.success("Saved to wishlist.");
                        }
                      } catch (err) {
                        toast.error(
                          err?.response?.data?.message ||
                            "Could not update wishlist."
                        );
                      }
                    }}
                    aria-label="Wishlist"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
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
                  </button>
                </div>

                <h1 className="font-editorial mt-3 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl">
                  {product.title}
                </h1>

                <p className="mt-4 text-2xl font-semibold tracking-wide text-[var(--accent)]">
                  {formatPrice(activePrice)}
                </p>

                {selectedVariant && (
                  <p className="mt-2 text-xs font-medium uppercase tracking-wider">
                    {selectedVariant.stock > 0 ? (
                      <span className="text-emerald-500">
                        In Stock ({selectedVariant.stock} available)
                      </span>
                    ) : (
                      <span className="text-red-500">Out of Stock</span>
                    )}
                  </p>
                )}

                {/* Variant Attribute Selectors */}
                {attributeGroups.length > 0 && (
                  <div className="mt-7 space-y-5">
                    {attributeGroups.map(({ key, values }) => (
                      <div key={key}>
                        <p className="mb-2.5 text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                          {key}:{" "}
                          <span className="text-[var(--text-primary)]">
                            {selectedAttributes[key]}
                          </span>
                        </p>
                        <div className="flex flex-wrap gap-2.5">
                          {values.map((val) => {
                            const isSelected = selectedAttributes[key] === val;
                            return (
                              <button
                                key={val}
                                type="button"
                                onClick={() => handleSelectAttribute(key, val)}
                                className={`min-w-[44px] rounded-lg border px-4 py-2 text-xs font-semibold tracking-wider transition-all ${
                                  isSelected
                                    ? "border-[var(--accent)] bg-[var(--accent)] text-[var(--accent-text)]"
                                    : "border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--text-primary)] hover:border-[var(--accent)]"
                                }`}
                              >
                                {val}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Quantity Selector */}
                <div className="mt-7 flex items-center gap-4">
                  <span className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                    Quantity
                  </span>
                  <div className="inline-flex items-center rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="px-3.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] disabled:opacity-35"
                    >
                      −
                    </button>
                    <span className="min-w-[2.25rem] text-center text-xs font-semibold text-[var(--text-primary)]">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) =>
                          maxStock != null ? Math.min(maxStock, q + 1) : q + 1
                        )
                      }
                      disabled={maxStock != null && quantity >= maxStock}
                      aria-label="Increase quantity"
                      className="px-3.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] disabled:opacity-35"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div className="my-7 h-px bg-[var(--border-color)]" />

                <div>
                  <h2 className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                    Description
                  </h2>
                  <p className="mt-3 text-sm leading-relaxed text-[var(--text-primary)] opacity-85 whitespace-pre-line">
                    {product.description}
                  </p>
                </div>

                {/* Action Buttons */}
                <div className="mt-9 flex flex-col gap-3.5 sm:flex-row">
                  <button
                    onClick={onAddToCart}
                    disabled={adding || selectedVariant?.stock === 0}
                    type="button"
                    className="flex-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-4 text-xs font-bold uppercase tracking-widest text-[var(--text-primary)] transition-all hover:border-[var(--accent)] hover:text-[var(--accent)] active:scale-[0.98] disabled:opacity-50"
                  >
                    {adding ? "Adding..." : "Add to Cart"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.info("Checkout is coming soon.")}
                    className="flex-1 rounded-lg bg-[var(--accent)] px-6 py-4 text-xs font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110 active:scale-[0.98]"
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>

            {/* ── Related Pieces ── */}
            {relatedProducts.length > 0 && (
              <section className="mt-20 border-t border-[var(--border-color)] pt-14">
                <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
                  Complete the Look
                </p>
                <h2 className="font-editorial mt-1.5 text-2xl font-medium text-[var(--text-primary)] sm:text-3xl">
                  You May Also Like
                </h2>

                <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                  {relatedProducts.map((item) => (
                    <article
                      key={item._id}
                      onClick={() => navigate(`/product/${item._id}`)}
                      className="group cursor-pointer overflow-hidden rounded-lg border border-[var(--border-color)] bg-[var(--bg-card)] shadow-sm transition-all hover:border-[var(--accent)]/60"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-[var(--bg-muted)]">
                        {item.images?.[0]?.url && (
                          <img
                            src={item.images[0].url}
                            alt={item.title}
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        )}
                      </div>
                      <div className="p-4">
                        <h3 className="font-editorial truncate text-base font-medium text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-xs font-semibold text-[var(--accent)]">
                          {formatPrice(item.price)}
                        </p>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </main>
    </div>
  );
};

export default ProductDetail;
