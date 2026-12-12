import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="container-x flex min-h-[60vh] flex-col items-start justify-center py-24">
      <p className="eyebrow text-bronze">404</p>
      <h1 className="display mt-4 text-6xl md:text-8xl">Page not found</h1>
      <p className="mt-6 max-w-md text-muted">The page may have moved. Search the catalogue or send us your requirement.</p>
      <div className="mt-8 flex gap-3">
        <Link href="/products/" className="btn-dark">Catalogue</Link>
        <Link href="/rfq/" className="btn-outline">Request a quote</Link>
      </div>
    </section>
  );
}
