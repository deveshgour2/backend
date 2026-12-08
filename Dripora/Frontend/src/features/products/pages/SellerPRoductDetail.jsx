import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useProduct } from "../hooks/useProduct";
import { toast } from "../../../components/Toaster";

const MAX_VARIANT_IMAGES = 7;

const CURRENCIES = ["INR", "USD", "EUR", "GBP", "JPY", "CAD"];

const CURRENCY_LOCALES = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "de-DE",
  GBP: "en-GB",
  JPY: "ja-JP",
  CAD: "en-CA",
};

const QUICK_ATTRIBUTES = ["Size", "Color", "Storage", "Voltage"];

const formatPrice = (price) => {
  if (!price || price.amount == null || price.amount === "") return "—";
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

const getStockBadge = (stock) => {
  const qty = Number(stock) || 0;
  if (qty <= 0) {
    return {
      label: "Out of Stock",
      className: "border-red-500/30 bg-red-500/10 text-red-300",
    };
  }
  if (qty <= 5) {
    return {
      label: "Low Stock",
      className: "border-amber-500/30 bg-amber-500/10 text-amber-300",
    };
  }
  return {
    label: "In Stock",
    className: "border-emerald-500/30 bg-emerald-500/10 text-emerald-300",
  };
};

const SellerPRoductDetail = () => {
  const { productId } = useParams();
  const navigate = useNavigate();
  const { handleGetProductById, handleAddProductVariant } = useProduct();
  const variantFileInputRef = useRef(null);

  const [product, setProduct] = useState(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Variant creation form state
  const [showVariantForm, setShowVariantForm] = useState(false);
  const [attributes, setAttributes] = useState([{ key: "", value: "" }]);
  const [variantStock, setVariantStock] = useState("0");
  const [variantPriceAmount, setVariantPriceAmount] = useState("");
  const [variantPriceCurrency, setVariantPriceCurrency] = useState("INR");
  const [variantImages, setVariantImages] = useState([]);
  const [variantError, setVariantError] = useState("");

  // Cleanup preview object URLs on unmount
  const variantImagesRef = useRef(variantImages);
  variantImagesRef.current = variantImages;
  useEffect(() => {
    return () => {
      variantImagesRef.current.forEach((img) =>
        URL.revokeObjectURL(img.preview)
      );
    };
  }, []);

  useEffect(() => {
    let ignore = false;
    async function fetchProductDetails() {
      try {
        setLoading(true);
        setError("");
        const data = await handleGetProductById(productId);
        if (!ignore) {
          setProduct(data);
          setActiveIndex(0);
          if (data?.price?.currency) {
            setVariantPriceCurrency(data.price.currency);
          }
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

  const images = product?.images || [];
  const variants = product?.variants || [];
  const totalStock = variants.reduce(
    (sum, v) => sum + (Number(v.stock) || 0),
    0
  );

  // Attribute helpers
  const handleAttributeChange = (idx, field, val) => {
    setAttributes((prev) =>
      prev.map((item, i) => (i === idx ? { ...item, [field]: val } : item))
    );
    if (variantError) setVariantError("");
  };

  const addAttributeRow = (presetKey = "") => {
    setAttributes((prev) => [...prev, { key: presetKey, value: "" }]);
  };

  const removeAttributeRow = (idx) => {
    if (attributes.length === 1) return;
    setAttributes((prev) => prev.filter((_, i) => i !== idx));
  };

  // Variant image helpers (optional, up to 7)
  const handleAddVariantImages = (fileList) => {
    const incoming = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (!incoming.length) return;

    const remaining = MAX_VARIANT_IMAGES - variantImages.length;
    if (remaining <= 0) {
      setVariantError(`Maximum ${MAX_VARIANT_IMAGES} images per variant.`);
      return;
    }

    const accepted = incoming.slice(0, remaining).map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      url: URL.createObjectURL(file),
      preview: URL.createObjectURL(file),
    }));

    setVariantImages((prev) => [...prev, ...accepted]);
    if (variantError) setVariantError("");
  };

  const handleRemoveVariantImage = (id) => {
    setVariantImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) {
        URL.revokeObjectURL(target.preview);
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((img) => img.id !== id);
    });
  };

  // Create variant
  const handleCreateVariant = async  (e) => {
    e.preventDefault();

    const validAttributes = attributes
      .map((a) => ({ key: a.key.trim(), value: a.value.trim() }))
      .filter((a) => a.key && a.value);

    if (validAttributes.length === 0) {
      setVariantError(
        "At least one attribute (name and value) is required."
      );
      return;
    }

    const attributesMap = {};
    validAttributes.forEach(({ key, value }) => {
      attributesMap[key] = value;
    });

    const parsedAmount =
      variantPriceAmount !== "" && Number(variantPriceAmount) >= 0
        ? Number(variantPriceAmount)
        : null;

    const newVariant = {
      _id: crypto.randomUUID(),
      attributes: attributesMap,
      stock: Math.max(0, Number(variantStock) || 0),
      ...(parsedAmount !== null
        ? {
          price: {
            amount: parsedAmount,
            currency: variantPriceCurrency,
          },
        }
        : {}),
      image: variantImages.map((img) => ({
      _id: img.id,
      url: img.url,
      file: img.file,
})),
    };

    setProduct((prev) => ({
      ...prev,
      variants: [...(prev?.variants || []), newVariant],
    }));

   await handleAddProductVariant(productId, newVariant)


    // Reset form
    setAttributes([{ key: "", value: "" }]);
    setVariantStock("0");
    setVariantPriceAmount("");
    setVariantImages([]);
    setVariantError("");
    setShowVariantForm(false);
    toast.success("Product variant created.");
  };

  // Stock management for existing variants
  const updateVariantStock = (variantId, nextStock) => {
    const clamped = Math.max(0, Number(nextStock) || 0);
    setProduct((prev) => ({
      ...prev,
      variants: (prev?.variants || []).map((v) =>
        v._id === variantId ? { ...v, stock: clamped } : v
      ),
    }));
    toast.success(`Stock updated to ${clamped}.`);
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      <main className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <div className="mb-8">
          <button
            type="button"
            onClick={() => navigate("/seller/dashboard")}
            className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
          >
            <span>←</span>
            <span>Back to Studio</span>
          </button>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="animate-pulse lg:col-span-5">
              <div className="aspect-[3/4] w-full rounded-2xl bg-[var(--bg-muted)]" />
            </div>
            <div className="animate-pulse space-y-5 lg:col-span-7">
              <div className="h-4 w-32 rounded bg-zinc-800" />
              <div className="h-10 w-2/3 rounded bg-zinc-800" />
              <div className="h-24 w-full rounded bg-[var(--bg-muted)]" />
            </div>
          </div>
        ) : error || !product ? (
          <div className="rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-16 text-center">
            <p
              className="text-2xl font-medium text-[var(--text-primary)]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              {error || "Product not found"}
            </p>
            <Link
              to="/seller/dashboard"
              className="mt-6 inline-block rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110"
              style={{ backgroundColor: "var(--accent)" }}
            >
              Back to Studio
            </Link>
          </div>
        ) : (
          <div className="space-y-14">
            {/* ── SECTION 1: Product Overview ── */}
            <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left: Cover & Thumbnails */}
              <div className="flex flex-col-reverse gap-3 sm:flex-row lg:col-span-5">
                {images.length > 1 && (
                  <div className="flex gap-2.5 overflow-x-auto sm:w-16 sm:shrink-0 sm:flex-col">
                    {images.map((img, idx) => (
                      <button
                        key={img._id || idx}
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        className={`aspect-[3/4] w-14 shrink-0 overflow-hidden rounded-xl border transition-all sm:w-full ${idx === activeIndex
                            ? "border-[var(--accent)] opacity-100"
                            : "border-[var(--border-color)] opacity-55 hover:opacity-90"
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

                <div className="relative flex-1 overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)]">
                  <div className="aspect-[3/4] w-full bg-[var(--bg-muted)]">
                    {images[activeIndex]?.url ? (
                      <img
                        src={images[activeIndex].url}
                        alt={product.title}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs uppercase tracking-widest text-zinc-600">
                        No Image
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right: Info & Stats */}
              <div className="flex flex-col justify-center lg:col-span-7">
                <p
                  className="text-xs font-semibold uppercase tracking-[0.2em]"
                  style={{ color: "var(--accent)" }}
                >
                  Seller Studio • Product Detail
                </p>
                <h1
                  className="mt-2 text-3xl font-semibold tracking-tight text-[var(--text-primary)] sm:text-4xl"
                  style={{ fontFamily: "'Playfair Display', serif" }}
                >
                  {product.title}
                </h1>
                <p
                  className="mt-3 text-2xl font-semibold"
                  style={{ color: "var(--accent)" }}
                >
                  {formatPrice(product.price)}
                </p>

                <p className="mt-5 text-sm leading-relaxed text-[var(--text-primary)] whitespace-pre-line">
                  {product.description}
                </p>

                {/* Quick Stats */}
                <div className="mt-8 grid grid-cols-2 gap-4 sm:max-w-sm">
                  <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                    <p className="text-[11px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                      Variants
                    </p>
                    <p className="mt-1 text-2xl font-semibold text-[var(--text-primary)]">
                      {variants.length}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
                    <p className="text-[11px] font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                      Total Stock
                    </p>
                    <p
                      className="mt-1 text-2xl font-semibold"
                      style={{ color: "var(--accent)" }}
                    >
                      {totalStock}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* ── SECTION 2: Product Variants & Stock Management ── */}
            <section className="border-t border-[var(--border-color)] pt-12">
              <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p
                    className="text-xs font-semibold uppercase tracking-[0.2em]"
                    style={{ color: "var(--accent)" }}
                  >
                    Inventory & Options
                  </p>
                  <h2
                    className="mt-1 text-2xl font-semibold text-[var(--text-primary)] sm:text-3xl"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    Product Variants
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setShowVariantForm((v) => !v)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110 active:scale-[0.98]"
                  style={{
                    backgroundColor: "var(--accent)",
                    boxShadow: "0 0 24px rgba(245, 197, 24, 0.2)",
                  }}
                >
                  <span>{showVariantForm ? "Close Form" : "+ Add Variant"}</span>
                </button>
              </div>

              {/* ── Add Variant Form ── */}
              {showVariantForm && (
                <form
                  onSubmit={handleCreateVariant}
                  className="mb-10 space-y-7 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 sm:p-8"
                >
                  <div className="flex items-center justify-between border-b border-[var(--border-color)] pb-4">
                    <h3 className="text-lg font-semibold text-[var(--text-primary)]">
                      Create New Variant
                    </h3>
                    <span className="text-xs text-[var(--text-secondary)]">
                      At least 1 attribute required
                    </span>
                  </div>

                  {/* Dynamic Attributes */}
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                        Attributes <span style={{ color: "var(--accent)" }}>*</span>
                      </label>
                      <div className="flex flex-wrap items-center gap-2">
                        {QUICK_ATTRIBUTES.map((preset) => (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => addAttributeRow(preset)}
                            className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1 text-[11px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            + {preset}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      {attributes.map((attr, idx) => (
                        <div
                          key={idx}
                          className="flex flex-col gap-3 sm:flex-row sm:items-center"
                        >
                          <input
                            type="text"
                            placeholder="Attribute name (e.g. Color, Size, Storage)"
                            value={attr.key}
                            onChange={(e) =>
                              handleAttributeChange(idx, "key", e.target.value)
                            }
                            className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder-zinc-600 outline-none transition-all focus:border-[var(--accent)]"
                          />
                          <input
                            type="text"
                            placeholder="Value (e.g. Obsidian Black, M, 256GB)"
                            value={attr.value}
                            onChange={(e) =>
                              handleAttributeChange(
                                idx,
                                "value",
                                e.target.value
                              )
                            }
                            className="flex-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder-zinc-600 outline-none transition-all focus:border-[var(--accent)]"
                          />
                          {attributes.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeAttributeRow(idx)}
                              aria-label="Remove attribute"
                              className="rounded-xl border border-[var(--border-color)] px-3.5 py-3 text-xs text-[var(--text-secondary)] transition-colors hover:border-red-500/40 hover:text-red-400"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => addAttributeRow("")}
                      className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] hover:underline"
                    >
                      + Add Another Attribute
                    </button>
                  </div>

                  {/* Stock & Optional Price */}
                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                        Initial Stock
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={variantStock}
                        onChange={(e) => setVariantStock(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-all focus:border-[var(--accent)]"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                        Price Amount{" "}
                        <span className="text-zinc-600">(Optional)</span>
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="any"
                        placeholder="Uses base price if empty"
                        value={variantPriceAmount}
                        onChange={(e) => setVariantPriceAmount(e.target.value)}
                        className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] placeholder-zinc-600 outline-none transition-all focus:border-[var(--accent)]"
                      />
                    </div>

                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                        Currency{" "}
                        <span className="text-zinc-600">(Optional)</span>
                      </label>
                      <select
                        value={variantPriceCurrency}
                        onChange={(e) =>
                          setVariantPriceCurrency(e.target.value)
                        }
                        className="w-full cursor-pointer rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3 text-sm text-[var(--text-primary)] outline-none transition-all focus:border-[var(--accent)]"
                      >
                        {CURRENCIES.map((c) => (
                          <option key={c} value={c} className="bg-[var(--bg-primary)]">
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Optional Variant Images (up to 7) */}
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                        Variant Images{" "}
                        <span className="text-zinc-600">(Optional, up to 7)</span>
                      </label>
                      <span className="text-xs font-medium text-[var(--accent)]">
                        {variantImages.length} / {MAX_VARIANT_IMAGES}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      {variantImages.map((img) => (
                        <div
                          key={img.id}
                          className="group relative h-20 w-16 overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)]"
                        >
                          <img
                            src={img.preview}
                            alt=""
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemoveVariantImage(img.id)}
                            className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/80 text-xs text-[var(--text-primary)] opacity-0 transition-opacity hover:bg-[var(--accent)] hover:text-black group-hover:opacity-100"
                          >
                            ×
                          </button>
                        </div>
                      ))}

                      {variantImages.length < MAX_VARIANT_IMAGES && (
                        <button
                          type="button"
                          onClick={() => variantFileInputRef.current?.click()}
                          className="flex h-20 w-20 flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                        >
                          <span className="text-lg leading-none">+</span>
                          <span className="mt-1 text-[10px] uppercase tracking-wider">
                            Upload
                          </span>
                        </button>
                      )}

                      <input
                        ref={variantFileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => {
                          if (e.target.files?.length) {
                            handleAddVariantImages(e.target.files);
                          }
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </div>
                  </div>

                  {variantError && (
                    <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
                      {variantError}
                    </div>
                  )}

                  <div className="flex justify-end gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setShowVariantForm(false)}
                      className="rounded-xl border border-[var(--border-color)] px-5 py-3 text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl px-7 py-3 text-xs font-bold uppercase tracking-widest text-black transition-all hover:brightness-110"
                      style={{ backgroundColor: "var(--accent)" }}
                    >
                      Create Variant
                    </button>
                  </div>
                </form>
              )}

              {/* ── Variant List ── */}
              {variants.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--border-color)] bg-[var(--bg-secondary)] px-6 py-16 text-center">
                  <p
                    className="text-xl font-medium text-[var(--text-primary)]"
                    style={{ fontFamily: "'Playfair Display', serif" }}
                  >
                    No variants created yet
                  </p>
                  <p className="mt-2 text-sm text-[var(--text-secondary)]">
                    Add variants like size, color, storage, or voltage and
                    manage their stock here.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {variants.map((variant, idx) => {
                    const attrEntries = Object.entries(
                      variant.attributes || {}
                    );
                    const variantThumb =
                      variant.image?.[0]?.url || variant.images?.[0]?.url;
                    const badge = getStockBadge(variant.stock);

                    return (
                      <div
                        key={variant._id || idx}
                        className="flex flex-col gap-5 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-5 sm:flex-row sm:items-center sm:justify-between"
                      >
                        {/* Left: Thumbnail + Attributes + Price */}
                        <div className="flex items-start gap-4">
                          <div className="h-20 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)]">
                            {variantThumb ? (
                              <img
                                src={variantThumb}
                                alt=""
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-[10px] uppercase tracking-wider text-zinc-600">
                                No Img
                              </div>
                            )}
                          </div>

                          <div className="space-y-2">
                            <div className="flex flex-wrap gap-2">
                              {attrEntries.map(([k, v]) => (
                                <span
                                  key={k}
                                  className="rounded-lg border border-[var(--border-color)] bg-[var(--bg-primary)] px-2.5 py-1 text-xs text-[var(--text-primary)]"
                                >
                                  <span className="text-[var(--text-secondary)]">{k}:</span>{" "}
                                  <span className="font-medium text-[var(--text-primary)]">
                                    {v}
                                  </span>
                                </span>
                              ))}
                            </div>

                            <div className="flex flex-wrap items-center gap-3 text-sm">
                              <span
                                className="font-semibold"
                                style={{ color: "var(--accent)" }}
                              >
                                {variant.price?.amount != null
                                  ? formatPrice(variant.price)
                                  : `${formatPrice(product.price)} (Base)`}
                              </span>
                              <span
                                className={`rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${badge.className}`}
                              >
                                {badge.label}
                              </span>
                            </div>
                          </div>
                        </div>

                        {/* Right: Stock Management */}
                        <div className="flex items-center justify-between gap-3 border-t border-[var(--border-color)] pt-4 sm:justify-end sm:border-t-0 sm:pt-0">
                          <span className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]">
                            Stock
                          </span>
                          <div className="flex items-center rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)]">
                            <button
                              type="button"
                              onClick={() =>
                                updateVariantStock(
                                  variant._id,
                                  (Number(variant.stock) || 0) - 1
                                )
                              }
                              aria-label="Decrease stock"
                              className="px-3.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
                            >
                              −
                            </button>
                            <input
                              type="number"
                              min="0"
                              value={variant.stock ?? 0}
                              onChange={(e) =>
                                updateVariantStock(variant._id, e.target.value)
                              }
                              className="w-16 bg-transparent text-center text-sm font-semibold text-[var(--text-primary)] outline-none"
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateVariantStock(
                                  variant._id,
                                  (Number(variant.stock) || 0) + 1
                                )
                              }
                              aria-label="Increase stock"
                              className="px-3.5 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
};

export default SellerPRoductDetail;
