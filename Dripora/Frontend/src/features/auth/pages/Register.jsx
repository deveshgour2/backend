import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../hook/useAuth";
import ContinueWithGoogle from "../components/ContinueWithGoogle";
import { toast } from "../../../components/Toaster";
import ThemeToggle from "../../../components/ThemeToggle";

const Register = () => {
  const { handleRegister } = useAuth();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    contactNumber: "",
    password: "",
    isSeller: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === "checkbox" ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await handleRegister({
        fullName: form.fullName,
        email: form.email,
        contact: form.contactNumber,
        password: form.password,
        isSeller: form.isSeller,
      });
      toast.success("Account created! Welcome to Dripora.");
      navigate("/");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Registration failed.");
    }
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[var(--bg-primary)] text-[var(--text-primary)] flex transition-colors duration-200">
      {/* ── LEFT: Full-height image panel (desktop only) ── */}
      <div className="hidden lg:block lg:w-[58%] lg:h-full relative overflow-hidden bg-[#09090B]">
        <img
          src="https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=1200&q=85&fit=crop"
          alt="Dripora fashion"
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />

        <div className="absolute top-10 left-10 z-10">
          <Link
            to="/"
            className="text-xl font-bold tracking-widest uppercase text-[#F5C518]"
          >
            Dripora.
          </Link>
        </div>

        <div className="absolute bottom-12 left-10 z-10 max-w-sm">
          <p className="font-editorial text-5xl font-bold leading-tight text-white">
            Define your <span className="text-[#F5C518]">aesthetic.</span>
          </p>
          <p className="mt-4 text-sm leading-relaxed text-zinc-200">
            Join the exclusive movement of creators and brands redefining the
            modern fashion landscape.
          </p>
        </div>
      </div>

      {/* ── RIGHT: Form panel ── */}
      <div className="relative flex flex-1 flex-col justify-center px-8 py-10 lg:h-full lg:py-6 lg:px-16 xl:px-20">
        <div className="absolute top-6 right-6">
          <ThemeToggle />
        </div>

        {/* Mobile-only brand */}
        <div className="mb-8 lg:hidden">
          <Link
            to="/"
            className="text-2xl font-bold tracking-widest uppercase text-[var(--accent)]"
          >
            Dripora.
          </Link>
        </div>

        <div className="mb-7">
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--accent)]">
            Welcome to Dripora
          </p>
          <h2 className="font-editorial text-4xl font-bold leading-tight text-[var(--text-primary)]">
            Elevate Your Style
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 max-w-sm w-full">
          {/* Full Name */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="fullName"
              className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
            >
              Full Name
            </label>
            <input
              id="fullName"
              name="fullName"
              type="text"
              autoComplete="name"
              placeholder="e.g. John Doe"
              value={form.fullName}
              onChange={handleChange}
              className="w-full border-b border-[var(--border-color)] bg-transparent pb-2.5 pt-1 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]/60 outline-none transition-all focus:border-[var(--accent)]"
            />
          </div>

          {/* Contact Number */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="contactNumber"
              className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
            >
              Contact Number
            </label>
            <input
              id="contactNumber"
              name="contactNumber"
              type="tel"
              autoComplete="tel"
              placeholder="+91 00000 00000"
              value={form.contactNumber}
              onChange={handleChange}
              className="w-full border-b border-[var(--border-color)] bg-transparent pb-2.5 pt-1 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]/60 outline-none transition-all focus:border-[var(--accent)]"
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="email"
              className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
            >
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="hello@example.com"
              value={form.email}
              onChange={handleChange}
              className="w-full border-b border-[var(--border-color)] bg-transparent pb-2.5 pt-1 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]/60 outline-none transition-all focus:border-[var(--accent)]"
            />
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="password"
              className="text-xs font-medium uppercase tracking-widest text-[var(--text-secondary)]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                className="w-full border-b border-[var(--border-color)] bg-transparent pb-2.5 pt-1 pr-8 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)]/60 outline-none transition-all focus:border-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-0 top-1 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-5 0-9-4-9-7 0-1.147.44-2.24 1.2-3.18M6.343 6.343A9.95 9.95 0 0112 5c5 0 9 4 9 7a9.956 9.956 0 01-4.343 6.657M15 12a3 3 0 11-6 0 3 3 0 016 0zM3 3l18 18" />
                  </svg>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.75}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7-1.274 4.057-5.065 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {/* isSeller checkbox */}
          <label className="flex cursor-pointer items-center gap-3 select-none">
            <div
              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border transition-all ${
                form.isSeller
                  ? "border-[var(--accent)] bg-[var(--accent)]"
                  : "border-[var(--border-color)] bg-transparent"
              }`}
            >
              <input
                type="checkbox"
                name="isSeller"
                checked={form.isSeller}
                onChange={handleChange}
                className="sr-only"
              />
              {form.isSeller && (
                <svg xmlns="http://www.w3.org/2000/svg" className="h-2.5 w-2.5" viewBox="0 0 12 12" fill="none">
                  <path d="M2 6l3 3 5-5" stroke="var(--accent-text)" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </div>
            <span className="text-sm text-[var(--text-secondary)]">
              Register as Seller
            </span>
          </label>

          {/* Submit */}
          <div className="pt-2">
            <button
              type="submit"
              className="w-full rounded-lg bg-[var(--accent)] py-3.5 text-sm font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110 active:scale-[0.98]"
            >
              Register
            </button>

            <p className="my-2.5 text-center text-xs uppercase tracking-widest text-[var(--text-secondary)]">
              or
            </p>
            <ContinueWithGoogle />
          </div>
        </form>

        <p className="mt-5 text-sm text-[var(--text-secondary)] max-w-sm">
          Already have an A/c?{" "}
          <Link
            to="/login"
            className="font-medium text-[var(--accent)] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Register;
