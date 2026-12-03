import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useProduct } from "../hooks/useProduct";
import { useCart } from "../../cart/hook/useCart";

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
  const { productId } = useParams();
  const navigate = useNavigate();
  const { handleGetProductById } = useProduct();
  const {handleAddItem} = useCart();

  const [product, setProduct] = useState(null);
  const [selectedAttributes, setSelectedAttributes] = useState({});
  const [activeIndex, setActiveIndex] = useState(0);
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

  // Collect all unique attribute keys & their possible values across variants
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

  // Match the variant corresponding to selectedAttributes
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
      // Fall back to the first variant that has this attribute value
      const partialMatch = variants.find(
        (variant) => variant.attributes?.[key] === value
      );
      setSelectedAttributes(partialMatch?.attributes || nextAttrs);
    }
    setActiveIndex(0);
  };

  // Use variant values if available, otherwise fall back to main product values
  const images =
    selectedVariant?.image?.length > 0
      ? selectedVariant.image
      : product?.images || [];
  const activePrice =
    selectedVariant?.price?.amount != null
      ? selectedVariant.price
      : product?.price;
  const hasMultipleImages = images.length > 1;

  const handlePrevImage = () => {
    if (!images.length) return;
    setActiveIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = () => {
    if (!images.length) return;
    setActiveIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Top Navbar */}
      <nav className="sticky top-0 z-40 border-b border-zinc-800/80 bg-[#09090b]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4 sm:px-8">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="text-xl font-bold tracking-widest uppercase"
              style={{ color: "#F5C518", fontFamily: "Inter, sans-serif" }}
            >
              Dripora.
            </Link>
            <span className="h-3.5 w-px bg-zinc-800" />
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="text-xs font-medium tracking-wide text-zinc-400 transition-colors hover:text-[#F5C518]"
            >
              ← Back
            </button>
          </div>
        </div>
      </nav>

      <main className="mx-auto max-w-6xl px-6 py-10 sm:px-8 lg:py-14">
        {loading ? (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            <div className="animate-pulse lg:col-span-7">
              <div className="aspect-[3/4] w-full rounded-2xl bg-zinc-900" />
            </div>
            <div className="animate-pulse space-y-5 lg:col-span-5">
              <div className="h-4 w-24 rounded bg-zinc-800" />
              <div className="h-10 w-3/4 rounded bg-zinc-800" />
              <div className="h-6 w-1/3 rounded bg-zinc-800" />
              <div className="h-24 w-full rounded bg-zinc-900" />
              <div className="h-12 w-full rounded-xl bg-zinc-800" />
            </div>
          </div>
        ) : error || !product ? (
          <div className="rounded-2xl border border-zinc-800 bg-[#121215] px-6 py-16 text-center">
            <p
              className="text-2xl font-medium text-white"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {error || "Product not found"}
            </p>
            <Link
              to="/"
              className="mt-6 inline-block rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110"
              style={{ backgroundColor: "#F5C518" }}
            >
              Back to Collection
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-14">
            {/* ── LEFT: Image Gallery (Thumbnails on the left of Cover Image) ── */}
            <div className="flex flex-col-reverse gap-4 sm:flex-row lg:col-span-7">
              {/* Vertical Thumbnails on the left */}
              {images.length > 0 && (
                <div className="flex gap-3 overflow-x-auto pb-1 sm:w-20 sm:shrink-0 sm:flex-col sm:overflow-y-auto sm:pb-0">
                  {images.map((img, idx) => (
                    <button
                      key={img._id || idx}
                      type="button"
                      onClick={() => setActiveIndex(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`aspect-[3/4] w-16 shrink-0 overflow-hidden rounded-xl border transition-all sm:w-full ${
                        idx === activeIndex
                          ? "border-[#F5C518] ring-2 ring-[#F5C518]/25 opacity-100"
                          : "border-zinc-800 opacity-55 hover:opacity-90"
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

              {/* Cover Image with Left/Right Swipe Buttons */}
              <div className="relative flex-1 overflow-hidden rounded-2xl border border-zinc-800/90 bg-[#121215]">
                <div className="aspect-[3/4] w-full bg-zinc-900">
                  {images[activeIndex]?.url ? (
                    <img
                      src={images[activeIndex].url}
                      alt={product.title}
                      className="h-full w-full object-cover transition-opacity duration-300"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-zinc-600">
                      No Image
                    </div>
                  )}
                </div>

                {hasMultipleImages && (
                  <>
                    {/* Left Swipe Button */}
                    <button
                      type="button"
                      onClick={handlePrevImage}
                      aria-label="Previous image"
                      className="absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-sm transition-all hover:border-[#F5C518] hover:text-[#F5C518] active:scale-95"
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

                    {/* Right Swipe Button */}
                    <button
                      type="button"
                      onClick={handleNextImage}
                      aria-label="Next image"
                      className="absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/65 text-white backdrop-blur-sm transition-all hover:border-[#F5C518] hover:text-[#F5C518] active:scale-95"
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

                    {/* Image Counter */}
                    <span className="absolute right-3 bottom-3 rounded-full border border-white/10 bg-black/70 px-3 py-1 text-xs font-medium text-zinc-200 backdrop-blur-sm">
                      {activeIndex + 1} / {images.length}
                    </span>
                  </>
                )}
              </div>
            </div>

            {/* ── RIGHT: Product Info & Actions ── */}
            <div className="flex flex-col justify-center lg:col-span-5">
              <p
                className="text-xs font-semibold uppercase tracking-[0.2em]"
                style={{ color: "#F5C518" }}
              >
                Dripora Collection
              </p>

              <h1
                className="mt-3 text-3xl font-semibold tracking-tight text-white sm:text-4xl"
                style={{ fontFamily: "'Playfair Display', serif" }}
              >
                {product.title}
              </h1>

              <p
                className="mt-4 text-2xl font-semibold tracking-wide"
                style={{ color: "#F5C518" }}
              >
                {formatPrice(activePrice)}
              </p>

              {selectedVariant && (
                <p className="mt-2 text-xs font-medium tracking-wider uppercase">
                  {selectedVariant.stock > 0 ? (
                    <span className="text-emerald-400">
                      In Stock ({selectedVariant.stock} available)
                    </span>
                  ) : (
                    <span className="text-red-400">Out of Stock</span>
                  )}
                </p>
              )}

              {/* Variant Attribute Selectors */}
              {attributeGroups.length > 0 && (
                <div className="mt-7 space-y-5">
                  {attributeGroups.map(({ key, values }) => (
                    <div key={key}>
                      <p className="mb-2.5 text-xs font-medium uppercase tracking-widest text-zinc-400">
                        {key}:{" "}
                        <span className="text-white">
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
                              className={`min-w-[44px] rounded-xl border px-4 py-2 text-xs font-semibold tracking-wider transition-all ${
                                isSelected
                                  ? "border-[#F5C518] bg-[#F5C518] text-black"
                                  : "border-zinc-800 bg-[#121215] text-zinc-300 hover:border-zinc-600 hover:text-white"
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

              <div className="my-7 h-px bg-zinc-800/90" />

              <div>
                <h2 className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                  Description
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {/* Action Buttons (No functionality for now) */}
              <div className="mt-10 flex flex-col gap-3.5 sm:flex-row">
                <button
                onClick={()=>{
                  handleAddItem({
                    productId:product._id,
                    variantId:selectedVariant._id,
                  })
                }}
                  type="button"
                  className="flex-1 rounded-xl border border-zinc-700 bg-[#121215] px-6 py-4 text-xs font-bold uppercase tracking-widest text-white transition-all hover:border-[#F5C518] hover:text-[#F5C518] active:scale-[0.98]"
                >
                  Add to Cart
                </button>
                <button
                  type="button"
                  className="flex-1 rounded-xl px-6 py-4 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110 active:scale-[0.98]"
                  style={{
                    backgroundColor: "#F5C518",
                    boxShadow: "0 0 24px rgba(245, 197, 24, 0.2)",
                  }}
                >
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default ProductDetail;
