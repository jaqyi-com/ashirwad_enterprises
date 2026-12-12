import Link from 'next/link';
import PageHero from '@/components/PageHero';
import PartGraphic from '@/components/PartGraphic';
import { ArrowRight } from '@/components/Icons';
import { site } from '@/lib/site';
import { CountUp } from '@/components/Motion';

export const metadata = {
  title: 'About us',
  description: `${site.name} is a family-owned sheet-metal manufacturer in ${site.city}, founded in ${site.established} by ${site.founder}.`,
  alternates: { canonical: '/about/' },
};

export default function AboutPage() {
  const years = new Date().getFullYear() - site.established;
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'About' }]}
        eyebrow={`Since ${site.established}`}
        title="Made for the work."
        intro={`${site.name} is a family-owned metal manufacturer in ${site.city}, Madhya Pradesh. For ${years} years we have cut, pressed, welded and finished sheet-metal parts for industrial customers.`}
      />

      <section className="container-x grid gap-12 py-16 md:py-24 lg:grid-cols-[1fr_1fr] lg:gap-20">
        <div className="space-y-5 text-lg leading-relaxed text-ink/80">
          <p>
            {site.founder} founded the company in {site.established}. It is still family-owned and family-run, making brackets, laser-cut parts, pressed components and welded assemblies.
          </p>
          <p>
            Today the shop floor runs laser cutting, power pressing, CO₂ welding, grinding and zinc plating, so a part can go from flat sheet to a finished, plated component without leaving the building.
          </p>
          <p>
            The next generation of the family is bringing the business into the digital age — an online catalogue of {site.productCountLabel} products, faster quotations and better tracking from order to dispatch.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-px self-start bg-line">
          {[
            [String(site.established), 'Established'],
            [site.productCountLabel, 'Products in catalogue'],
            ['2', 'Laser cutting machines'],
            ['2', 'Power presses'],
          ].map(([v, l], n) => (
            <div key={l} data-reveal style={{ '--d': `${n * 90}ms` }} className="bg-paper p-6">
              <p className="font-display text-5xl font-medium tracking-tight">{/^\d+$/.test(v) && v !== String(site.established) ? <CountUp to={Number(v)} /> : v}</p>
              <p className="mt-2 text-sm text-muted">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-sand">
        <div className="container-x grid gap-10 py-16 md:grid-cols-3 md:py-20">
          {[
            ['Under one roof', 'Cutting, forming, welding and finishing in-house means fewer hand-offs, fewer delays and one supplier accountable for the part.'],
            ['Made to drawing', 'Most of what we make is built to customer drawings. If it is not in the catalogue, we can still quote it.'],
            ['Family-run', 'Decisions are made by the people who run the shop floor. You talk to the owners, not a call centre.'],
          ].map(([t, d]) => (
            <div key={t}>
              <h2 className="text-lg font-medium">{t}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container-x grid items-center gap-10 py-16 md:grid-cols-2 md:py-24">
        <div data-reveal="left" className="aspect-[4/3] bg-gradient-to-br from-[#f7f5f0] to-stone/70 p-12">
          <PartGraphic shape="bracket-l" palette="bronze" seed="about" className="h-full w-full" />
        </div>
        <div>
          <h2 className="display text-4xl md:text-6xl">Let’s build your next part.</h2>
          <div className="mt-8 flex flex-wrap gap-4">
            <Link href="/rfq/" className="btn-bronze">Request a quote <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/contact/" className="btn-outline">Contact us</Link>
          </div>
        </div>
      </section>
    </>
  );
}
