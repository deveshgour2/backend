import { useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router";
import { toast } from "../../../components/Toaster";

const Footer = () => {
  const user = useSelector((state) => state.auth.user);
  const [email, setEmail] = useState("");

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email address.");
      return;
    }
    toast.success("Subscribed to Dripora private releases.");
    setEmail("");
  };

  return (
    <footer className="border-t border-[var(--border-color)] bg-[var(--bg-primary)] text-[var(--text-secondary)] transition-colors duration-200">
      <div className="mx-auto max-w-7xl px-6 py-16 sm:px-8 lg:py-20">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
          {/* Brand Column */}
          <div className="lg:col-span-4">
            <Link
              to="/"
              className="text-2xl font-bold tracking-widest uppercase text-[var(--accent)]"
            >
              Dripora.
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[var(--text-secondary)]">
              Contemporary luxury fashion crafted for quiet confidence. Curated
              silhouettes, architectural tailoring, and independent atelier drops.
            </p>
          </div>

          {/* Navigation */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-5">
            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
                Explore
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>
                  <Link to="/" className="transition-colors hover:text-[var(--accent)]">
                    All Collection
                  </Link>
                </li>
                <li>
                  <Link to="/cart" className="transition-colors hover:text-[var(--accent)]">
                    Shopping Bag
                  </Link>
                </li>
                {user?.role === "seller" && (
                  <li>
                    <Link
                      to="/seller/dashboard"
                      className="transition-colors hover:text-[var(--accent)]"
                    >
                      Seller Studio
                    </Link>
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
                Account
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                {!user ? (
                  <>
                    <li>
                      <Link
                        to="/login"
                        className="transition-colors hover:text-[var(--accent)]"
                      >
                        Sign In
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/register"
                        className="transition-colors hover:text-[var(--accent)]"
                      >
                        Create Account
                      </Link>
                    </li>
                  </>
                ) : (
                  <li className="text-[var(--text-primary)]">
                    {user.fullName || user.email}
                  </li>
                )}
              </ul>
            </div>

            <div>
              <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
                Client Care
              </h3>
              <ul className="mt-4 space-y-3 text-sm">
                <li>Complimentary Shipping</li>
                <li>30-Day Atelier Returns</li>
                <li>Authentic Provenance</li>
              </ul>
            </div>
          </div>

          {/* Newsletter */}
          <div className="lg:col-span-3">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--text-primary)]">
              Private Dispatch
            </h3>
            <p className="mt-4 text-sm leading-relaxed">
              Receive early access to seasonal drops and limited-run garments.
            </p>
            <form onSubmit={handleSubscribe} className="mt-5 flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email address"
                className="min-w-0 flex-1 border-b border-[var(--border-color)] bg-transparent py-2 text-sm text-[var(--text-primary)] placeholder-[var(--text-secondary)] outline-none transition-colors focus:border-[var(--accent)]"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-[var(--accent)] px-4 py-2 text-[11px] font-bold uppercase tracking-widest text-[var(--accent-text)] transition-all hover:brightness-110"
              >
                Join
              </button>
            </form>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[var(--border-color)] pt-8 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} Dripora. All rights reserved.</p>
          <p className="uppercase tracking-[0.18em]">
            Crafted for modern luxury
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
