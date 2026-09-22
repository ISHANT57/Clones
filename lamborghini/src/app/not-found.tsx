import Link from "next/link";

export default function NotFound() {
  return (
    <section className="relative flex min-h-[80vh] items-center">
      <div
        aria-hidden
        className="absolute inset-0 bg-cover bg-center opacity-40"
        style={{ backgroundImage: "url(/mirror/sites/it-en/files/DAM/lamborghini/404/404-image.jpg)" }}
      />
      <div className="relative mx-auto w-full max-w-[1440px] px-4 md:px-10">
        <p className="text-sm uppercase tracking-[0.3em] text-accent">Error 404</p>
        <h1 className="mt-4 text-4xl font-semibold uppercase md:text-7xl">Page not found</h1>
        <Link
          href="/"
          className="cut-corner mt-10 inline-block bg-white px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.15em] text-black hover:bg-text-3"
        >
          Back to homepage
        </Link>
      </div>
    </section>
  );
}
