"use client";

import { useEffect } from "react";
import Link from "next/link";

/* App-level error boundary. Renders inside the root layout when a route
   segment throws at render time. Deliberately dependency-free: this view must
   never fail for the same reason the page it replaces did. */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[arc-identity] app_error_boundary", { message: error.message, digest: error.digest ?? null });
  }, [error]);

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-3xl items-center px-4 py-12">
      <div className="arc-surface w-full rounded-[2px] p-8 text-center sm:p-10">
        <p className="arc-section-label">Temporary fault</p>
        <h1 className="mt-4 text-3xl font-semibold text-ink">This page could not be rendered.</h1>
        <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-mutedc">
          The request hit a transient fault while assembling the evidence for this view. Nothing about the underlying
          record is affected. Retry the page; if the fault persists, come back in a minute.
        </p>
        {error.digest ? (
          <p className="mt-4 font-mono text-[0.62rem] uppercase tracking-[0.14em] text-quiet">Fault reference · {error.digest}</p>
        ) : null}
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button type="button" onClick={reset} className="arc-button-primary px-5 py-3 text-sm font-extrabold">Retry this page</button>
          <Link href="/" className="arc-button-secondary px-5 py-3 text-sm font-bold">Back to Kyro home</Link>
        </div>
      </div>
    </section>
  );
}
