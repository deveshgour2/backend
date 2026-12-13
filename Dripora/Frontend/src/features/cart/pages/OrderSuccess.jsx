import { Link, useSearchParams } from "react-router";

const OrderSuccess = () => {
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get("order_id");

  return (
    <main className="min-h-[calc(100vh-5rem)] bg-[var(--bg-primary)] px-5 py-12 text-[var(--text-primary)] transition-colors duration-200 sm:px-8 sm:py-20">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8 flex items-center justify-center gap-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)] sm:mb-12">
          <span>Shopping bag</span>
          <span aria-hidden="true" className="text-[var(--border-color)]">/</span>
          <span>Payment</span>
          <span aria-hidden="true" className="text-[var(--border-color)]">/</span>
          <span className="text-[var(--accent)]">Confirmation</span>
        </div>

        <section className="overflow-hidden rounded-2xl border border-[var(--border-color)] bg-[var(--bg-card)]">
          <div className="px-6 py-10 text-center sm:px-12 sm:py-14">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-[var(--accent)]/30 bg-[var(--accent)]/10 text-[var(--accent)]">
              <svg
                aria-hidden="true"
                className="h-8 w-8"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
                strokeWidth={1.75}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m5 12.5 4.5 4.5L19 7.5"
                />
              </svg>
            </div>

            <p className="mt-7 text-xs font-semibold uppercase tracking-[0.24em] text-[var(--accent)]">
              Thank you for choosing Dripora
            </p>
            <h1 className="font-editorial mt-3 text-4xl font-medium tracking-tight sm:text-5xl">
              Your order is confirmed.
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-[var(--text-secondary)] sm:text-base">
              Your payment was successful. We’re glad to be part of your next
              favourite look.
            </p>

            <div className="mx-auto mt-9 max-w-md border-y border-[var(--border-color)] py-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--text-secondary)]">
                Order reference
              </p>
              <p className="mt-2 break-all font-mono text-sm text-[var(--text-primary)]">
                {orderId || "Your order has been placed"}
              </p>
            </div>

            <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <Link
                to="/"
                className="inline-flex items-center justify-center rounded-lg bg-[var(--accent)] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-[var(--accent-text)] transition-all hover:brightness-110 active:scale-[0.98]"
              >
                Continue exploring
                <svg
                  aria-hidden="true"
                  className="ml-2 h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M4.5 12h15m-6-6 6 6-6 6"
                  />
                </svg>
              </Link>
              <Link
                to="/cart"
                className="inline-flex items-center justify-center rounded-lg border border-[var(--border-color)] px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[var(--text-primary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--accent)]"
              >
                Back to your bag
              </Link>
            </div>
          </div>

          <div className="grid gap-5 border-t border-[var(--border-color)] bg-[var(--bg-muted)] px-6 py-6 sm:grid-cols-2 sm:px-12">
            <div className="flex gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] text-[var(--accent)]">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M12 6v6l4 2m5-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                  />
                </svg>
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider">What happens next</p>
                <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                  We’ll get your order ready. Keep your reference handy for any
                  questions.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[var(--border-color)] text-[var(--accent)]">
                <svg
                  aria-hidden="true"
                  className="h-4 w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.75}
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M3 8.25 12 13.5l9-5.25M4.5 6h15A1.5 1.5 0 0 1 21 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 16.5v-9A1.5 1.5 0 0 1 4.5 6Z"
                  />
                </svg>
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider">Need a hand?</p>
                <p className="mt-1 text-xs leading-5 text-[var(--text-secondary)]">
                  Contact our team and share your order reference so we can help.
                </p>
              </div>
            </div>
          </div>
        </section>

        <p className="mt-6 text-center text-[10px] uppercase tracking-[0.2em] text-[var(--text-secondary)]">
          Thoughtfully curated. Made to be yours.
        </p>
      </div>
    </main>
  );
};

export default OrderSuccess;
