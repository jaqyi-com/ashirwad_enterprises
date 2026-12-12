import Link from 'next/link';
import PageHero from '@/components/PageHero';
import { ArrowRight } from '@/components/Icons';

export const metadata = {
  title: 'Quality control',
  description: 'How Ashirwad Enterprises controls quality from raw material to dispatch: weld inspection, grinding and finish checks, layout inspection and rework tracking.',
  alternates: { canonical: '/quality/' },
};

// NOTE: describes the inspection approach only. Do not add certifications (ISO, IATF, etc.)
// or audit scores here until they are verified and certificates are available.
const STAGES = [
  ['Raw material', 'Sheet grade and thickness checked against the order before cutting.'],
  ['Cutting & forming', 'First parts of each batch checked against the drawing before the run continues.'],
  ['Welding', 'Welds inspected for penetration, porosity, spatter and fit-up before finishing.'],
  ['Grinding & finishing', 'Weld dressing, edge finish and surface checked; parts needing correction go back for rework.'],
  ['Plating', 'Plating and finish checked against the customer specification.'],
  ['Final inspection & dispatch', 'Dimensions, quantity and finish verified, then parts are packed and dispatched.'],
];

const DOCS = [
  ['Process flow diagram', 'Sequence of operations for the part, from raw material to dispatch.'],
  ['Control plan', 'What is checked at each stage, how, and how often.'],
  ['Layout inspection report', 'Measured dimensions against every dimension on the drawing.'],
  ['Acceptance criteria', 'Agreed limits for welds, finish and appearance defects.'],
];

export default function QualityPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Quality' }]}
        eyebrow="Quality control"
        title="Right part, first time."
        intro="Quality is checked at each stage of production, not only at the end. Problems found early cost less to fix and never reach your assembly line."
      />

      <section className="container-x py-16 md:py-24">
        <h2 className="eyebrow mb-10">Inspection at every stage</h2>
        <ol className="relative grid gap-px bg-line md:grid-cols-2 lg:grid-cols-3">
          {STAGES.map(([t, d], n) => (
            <li key={t} data-reveal style={{ '--d': `${(n % 3) * 90}ms` }} className="bg-paper p-7">
              <span className="font-display text-5xl font-medium tabular-nums text-ink/10">{String(n + 1).padStart(2, '0')}</span>
              <h3 className="mt-4 text-lg font-medium">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-ink text-white">
        <div className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="eyebrow text-bronze-200">For supplier approval</p>
            <h2 className="display mt-4 text-4xl md:text-5xl">Quality documents</h2>
            <p className="mt-6 max-w-md text-white/60">For OEM and supplier-audit requirements, part-specific quality documentation can be prepared on request. Ask for it with your RFQ.</p>
          </div>
          <dl className="grid gap-px bg-white/10 sm:grid-cols-2">
            {DOCS.map(([t, d], n) => (
              <div key={t} data-reveal style={{ '--d': `${n * 90}ms` }} className="bg-ink p-6">
                <dt className="font-medium">{t}</dt>
                <dd className="mt-2 text-sm text-white/55">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-x grid gap-10 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h2 className="display text-4xl md:text-5xl">When something is wrong</h2>
        </div>
        <div className="space-y-4 text-ink/75 leading-relaxed">
          <p>Defective parts are identified, separated and logged. Parts that can be corrected — for example extra welding or finishing — go back for rework and are re-inspected before they ship. Parts that cannot be corrected are rejected and remade.</p>
          <p>Rework and rejections are tracked so the cause can be fixed in the process, not just in the part.</p>
          <Link href="/contact/" className="inline-flex items-center gap-2 pt-2 text-sm font-medium link-u">Talk to us about your quality requirements <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
