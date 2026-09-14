import Link from "next/link";
import { ArcShell } from "@/components/ArcShell";

export default function NotFound() {
  return (
    <ArcShell>
      <section className="mx-auto flex min-h-[60vh] max-w-3xl items-center py-12">
        <div className="arc-surface w-full rounded-[2px] p-8 text-center sm:p-10">
          <p className="arc-section-label">Not found</p>
          <h1 className="mt-4 text-3xl font-semibold text-ink">This page does not exist.</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-mutedc">
            The address may be mistyped, or the page may have moved. Public credentials live under{" "}
            <span className="font-mono text-ink">/profile/username</span>; the API reference lives at{" "}
            <span className="font-mono text-ink">/developers</span>.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/" className="arc-button-primary px-5 py-3 text-sm font-extrabold">Back to Kyro home</Link>
            <Link href="/directory" className="arc-button-secondary px-5 py-3 text-sm font-bold">View directory</Link>
            <Link href="/developers" className="arc-button-secondary px-5 py-3 text-sm font-bold">Developer API</Link>
          </div>
        </div>
      </section>
    </ArcShell>
  );
}
