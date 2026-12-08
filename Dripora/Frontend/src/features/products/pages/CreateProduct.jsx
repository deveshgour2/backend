import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { useProduct } from "../hooks/useProduct";
import { toast } from "../../../components/Toaster";

const MAX_IMAGES = 7;

const CURRENCIES = [
  { code: "INR", symbol: "₹", label: "INR (₹) — Indian Rupee" },
  { code: "USD", symbol: "$", label: "USD ($) — US Dollar" },
  { code: "EUR", symbol: "€", label: "EUR (€) — Euro" },
  { code: "GBP", symbol: "£", label: "GBP (£) — British Pound" },
];

const CreateProduct = () => {
  const { handleCreateProduct } = useProduct();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priceAmount: "",
    priceCurrency: "INR",
  });
  const [images, setImages] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  const imagesRef = useRef(images);
  imagesRef.current = images;
  useEffect(() => {
    return () => {
      imagesRef.current.forEach((img) => URL.revokeObjectURL(img.preview));
    };
  }, []);

  const activeCurrency =
    CURRENCIES.find((c) => c.code === form.priceCurrency) || CURRENCIES[0];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList).filter((file) =>
      file.type.startsWith("image/")
    );
    if (!incoming.length) return;

    const remainingSlots = MAX_IMAGES - images.length;
    if (remainingSlots <= 0) {
      setError(`You can upload up to ${MAX_IMAGES} images.`);
      return;
    }

    if (incoming.length > remainingSlots) {
      setError(
        `Only ${remainingSlots} more image${remainingSlots > 1 ? "s" : ""} can be added (max ${MAX_IMAGES}).`
      );
    } else {
      setError("");
    }

    const accepted = incoming.slice(0, remainingSlots).map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    setImages((prev) => [...prev, ...accepted]);
  };

  const handleRemoveImage = (id) => {
    setImages((prev) => {
      const target = prev.find((img) => img.id === id);
      if (target) URL.revokeObjectURL(target.preview);
      return prev.filter((img) => img.id !== id);
    });
    if (error) setError("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer?.files?.length) {
      addFiles(e.dataTransfer.files);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim()) {
      setError("Please enter a product title.");
      return;
    }
    if (!form.description.trim()) {
      setError("Please enter a product description.");
      return;
    }
    if (!form.priceAmount || Number(form.priceAmount) <= 0) {
      setError("Please enter a valid price amount.");
      return;
    }
    if (images.length === 0) {
      setError("Please upload at least 1 product image.");
      return;
    }

    setError("");
    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("description", form.description.trim());
      formData.append("priceAmount", form.priceAmount);
      formData.append("priceCurrency", form.priceCurrency);
      images.forEach((item) => {
        formData.append("images", item.file);
      });

      await handleCreateProduct(formData);
      toast.success("Product published to Dripora.");
      navigate("/seller/dashboard");
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        "Could not publish product. Please try again.";
      setError(msg);
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-primary)] transition-colors duration-200">
      <div className="mx-auto max-w-6xl px-5 py-10 sm:px-8 lg:py-14">
        <header className="mb-12 flex flex-col gap-6 border-b border-[var(--border-color)] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-5">
              <button
                type="button"
                onClick={() => navigate("/seller/dashboard")}
                className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.18em] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)]"
              >
                <span>←</span>
                <span>Back to Studio</span>
              </button>
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
              Seller Studio • New Listing
            </p>
            <h1 className="font-editorial mt-2 text-3xl font-medium tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              Add New Piece
            </h1>
            <p className="mt-3 text-sm text-[var(--text-secondary)]">
              Publish a new garment or collection piece to the Dripora catalog.
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-10">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* ── LEFT COLUMN (7/12): Product Details ── */}
            <section className="space-y-7 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-sm sm:p-8 lg:col-span-7">
              <div className="flex flex-col gap-2">
                <label
                  htmlFor="title"
                  className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
                >
                  Product Title <span className="text-[var(--accent)]">*</span>
                </label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  placeholder="e.g. Oversized Cashmere Trench Coat"
                  value={form.title}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3.5 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]/60 outline-none transition-all focus:border-[var(--accent)]"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label
                  htmlFor="description"
                  className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
                >
                  Description <span className="text-[var(--accent)]">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  rows={6}
                  placeholder="Describe silhouette, fabric weight, craftsmanship, and fit..."
                  value={form.description}
                  onChange={handleChange}
                  className="w-full resize-none rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] p-4 text-sm leading-relaxed text-[var(--text-primary)] placeholder-[var(--text-secondary)]/60 outline-none transition-all focus:border-[var(--accent)]"
                />
                <p className="text-xs text-[var(--text-secondary)]">
                  Include fabric composition, care notes, and fit details.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="priceAmount"
                    className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
                  >
                    Price Amount <span className="text-[var(--accent)]">*</span>
                  </label>
                  <div className="relative flex items-center">
                    <span className="pointer-events-none absolute left-4 text-sm font-medium text-[var(--text-secondary)]">
                      {activeCurrency.symbol}
                    </span>
                    <input
                      id="priceAmount"
                      name="priceAmount"
                      type="number"
                      min="0"
                      step="any"
                      placeholder="0.00"
                      value={form.priceAmount}
                      onChange={handleChange}
                      className="w-full rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] py-3.5 pr-4 pl-9 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]/60 outline-none transition-all focus:border-[var(--accent)]"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-2">
                  <label
                    htmlFor="priceCurrency"
                    className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
                  >
                    Currency <span className="text-[var(--accent)]">*</span>
                  </label>
                  <select
                    id="priceCurrency"
                    name="priceCurrency"
                    value={form.priceCurrency}
                    onChange={handleChange}
                    className="w-full cursor-pointer rounded-xl border border-[var(--border-color)] bg-[var(--bg-primary)] px-4 py-3.5 text-sm text-[var(--text-primary)] outline-none transition-all focus:border-[var(--accent)]"
                  >
                    {CURRENCIES.map((currency) => (
                      <option key={currency.code} value={currency.code}>
                        {currency.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* ── RIGHT COLUMN (5/12): Product Imagery (up to 7) ── */}
            <section className="flex flex-col justify-between space-y-6 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-6 shadow-sm sm:p-8 lg:col-span-5">
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-medium uppercase tracking-widest text-[var(--text-primary)]">
                    Product Imagery <span className="text-[var(--accent)]">*</span>
                  </label>
                  <span className="rounded-full border border-[var(--accent)]/35 bg-[var(--accent)]/10 px-3 py-1 text-xs font-semibold tracking-wider text-[var(--accent)]">
                    {images.length} / {MAX_IMAGES}
                  </span>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    images.length < MAX_IMAGES && fileInputRef.current?.click()
                  }
                  onKeyDown={(e) => {
                    if (
                      (e.key === "Enter" || e.key === " ") &&
                      images.length < MAX_IMAGES
                    ) {
                      e.preventDefault();
                      fileInputRef.current?.click();
                    }
                  }}
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-8 text-center transition-all ${
                    images.length >= MAX_IMAGES
                      ? "cursor-not-allowed border-[var(--border-color)] bg-[var(--bg-muted)] opacity-50"
                      : isDragging
                      ? "border-[var(--accent)] bg-[var(--accent)]/10"
                      : "border-[var(--border-color)] bg-[var(--bg-primary)] hover:border-[var(--accent)]"
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={images.length >= MAX_IMAGES}
                    onChange={(e) => {
                      if (e.target.files?.length) addFiles(e.target.files);
                      e.target.value = "";
                    }}
                    className="hidden"
                  />

                  <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full border border-[var(--border-color)] bg-[var(--bg-secondary)] text-[var(--accent)]">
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
                        d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5m-13.5-9L12 3m0 0l4.5 4.5M12 3v13.5"
                      />
                    </svg>
                  </div>

                  <p className="text-sm font-medium text-[var(--text-primary)] transition-colors group-hover:text-[var(--accent)]">
                    {images.length >= MAX_IMAGES
                      ? "Maximum 7 images reached"
                      : "Drop garment photos here or browse"}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    Up to {MAX_IMAGES} images (JPG, PNG, WEBP)
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 lg:grid-cols-3 xl:grid-cols-4">
                  {Array.from({ length: MAX_IMAGES }).map((_, idx) => {
                    const item = images[idx];

                    if (item) {
                      return (
                        <div
                          key={item.id}
                          className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-[var(--border-color)] bg-[var(--bg-muted)]"
                        >
                          <img
                            src={item.preview}
                            alt={`Product preview ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />

                          {idx === 0 && (
                            <span className="absolute top-2 left-2 rounded-md bg-[var(--accent)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--accent-text)]">
                              Cover
                            </span>
                          )}

                          <button
                            type="button"
                            onClick={() => handleRemoveImage(item.id)}
                            aria-label={`Remove image ${idx + 1}`}
                            className="absolute top-2 right-2 flex h-6 w-6 items-center justify-center rounded-full bg-black/75 text-xs text-white opacity-0 transition-opacity hover:bg-[var(--accent)] hover:text-black group-hover:opacity-100"
                          >
                            ×
                          </button>
                        </div>
                      );
                    }

                    return (
                      <button
                        key={`slot-${idx}`}
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="flex aspect-[3/4] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
                      >
                        <span className="text-base leading-none">+</span>
                        <span className="mt-1 text-[10px] uppercase tracking-wider">
                          {idx + 1}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <p className="text-xs text-[var(--text-secondary)]">
                First image will be showcased as the cover on collection feeds.
              </p>
            </section>
          </div>

          {error && (
            <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-500">
              {error}
            </div>
          )}

          <div className="flex flex-col-reverse items-stretch justify-end gap-4 border-t border-[var(--border-color)] pt-8 sm:flex-row sm:items-center">
            <button
              type="button"
              onClick={() => navigate("/seller/dashboard")}
              className="rounded-xl border border-[var(--border-color)] px-6 py-3.5 text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-xl bg-[var(--accent)] px-8 py-3.5 text-xs font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting ? "Publishing..." : "Publish Product"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateProduct;
