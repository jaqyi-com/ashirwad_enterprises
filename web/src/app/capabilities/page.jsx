import Link from 'next/link';
import PageHero from '@/components/PageHero';
import PartGraphic from '@/components/PartGraphic';
import { ArrowRight } from '@/components/Icons';

export const metadata = {
  title: 'Capabilities — laser cutting, pressing, welding, finishing',
  description: 'In-house laser cutting (3 kW and 1 kW), 10-ton and 30-ton power pressing, CO₂ welding, grinding and zinc plating in Indore.',
  alternates: { canonical: '/capabilities/' },
};

// Only confirmed equipment is listed. TODO: add machine make/model, bed size and max thickness once documented.
const SECTIONS = [
  {
    id: 'laser',
    no: '01',
    title: 'Laser cutting',
    lead: 'Flat profiles, plates, gussets and blanks for brackets and assemblies, cut straight from your DXF.',
    equipment: ['3 kW laser cutting machine', '1 kW laser cutting machine'],
    points: ['Cut from customer DXF / DWG files', 'Holes, slots and complex profiles in one pass', 'Blanks for bending, pressing and welding in-house', 'Prototype to repeat batch quantities'],
    art: { shape: 'plate', palette: 'ms' },
  },
  {
    id: 'press',
    no: '02',
    title: 'Pressing & forming',
    lead: 'Blanking, piercing and forming for parts made in repeat volumes, where press tooling brings the cost per piece down.',
    equipment: ['30-ton power press', '10-ton power press'],
    points: ['Blanking and piercing', 'Forming and bending of small parts', 'Repeatable parts for batch orders', 'Combined with laser-cut blanks for short runs'],
    art: { shape: 'bracket-u', palette: 'zinc' },
  },
  {
    id: 'welding',
    no: '03',
    title: 'Welding & assembly',
    lead: 'Brackets, frames and sub-assemblies joined from our own cut and formed parts, so fit-up is controlled from the start.',
    equipment: ['CO₂ (MIG) welding'],
    points: ['Bracket and frame fabrication', 'Weld inspection before finishing', 'Grinding and dressing of welds', 'Assembly to drawing'],
    art: { shape: 'frame', palette: 'ms' },
  },
  {
    id: 'finishing',
    no: '04',
    title: 'Finishing & plating',
    lead: 'Parts leave ready to fit: deburred, ground and zinc plated, with surface treatment matched to your specification.',
    equipment: ['Zinc plating', 'Grinding', 'Metal finishing'],
    points: ['Zinc plating', 'Grinding and edge finishing', 'Finish matched to customer specification', 'Plating thickness and salt-spray requirements agreed per order'],
    art: { shape: 'bracket-l', palette: 'zinc' },
  },
];

export default function CapabilitiesPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Capabilities' }]}
        eyebrow="Under one roof"
        title="Cut. Press. Weld. Finish."
        intro="Every stage a sheet-metal part goes through happens on our own shop floor. One supplier, one point of responsibility, shorter lead times."
      >
        <div className="mt-10 flex flex-wrap gap-2">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} className="border border-ink/15 px-4 py-2 text-sm hover:bg-ink hover:text-white">{s.no} · {s.title}</a>
          ))}
        </div>
      </PageHero>

      {SECTIONS.map((s, n) => (
        <section key={s.id} id={s.id} className={`scroll-mt-24 ${n % 2 ? 'bg-sand' : ''}`}>
          <div className={`container-x grid gap-10 py-16 md:py-24 lg:grid-cols-2 lg:gap-20 ${n % 2 ? 'lg:[&>*:first-child]:order-2' : ''}`}>
            <div data-reveal={n % 2 ? 'right' : 'left'} className="relative flex aspect-[4/3] items-center justify-center bg-gradient-to-br from-[#f7f5f0] to-stone/70 p-10">
              <span className="absolute left-5 top-4 font-display text-7xl font-medium text-ink/10">{s.no}</span>
              <div className="float-slow h-full w-full"><PartGraphic {...s.art} seed={s.id} className="h-full w-full" /></div>
            </div>
            <div data-reveal style={{ '--d': '150ms' }} className="flex flex-col justify-center">
              <p className="eyebrow text-bronze">{s.no}</p>
              <h2 className="display mt-3 text-5xl md:text-6xl">{s.title}</h2>
              <p className="mt-6 text-lg leading-relaxed text-ink/75">{s.lead}</p>
              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                <div>
                  <h3 className="label">Equipment</h3>
                  <ul className="mt-3 space-y-2 text-sm font-medium">
                    {s.equipment.map((e) => <li key={e} className="border-b border-line pb-2">{e}</li>)}
                  </ul>
                </div>
                <div>
                  <h3 className="label">What we do</h3>
                  <ul className="mt-3 space-y-2 text-sm">
                    {s.points.map((e) => <li key={e} className="flex gap-3"><span className="mt-2 h-1 w-1 shrink-0 bg-bronze" />{e}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </section>
      ))}

      <section className="bg-ink text-white">
        <div className="container-x flex flex-col gap-6 py-16 md:flex-row md:items-center md:justify-between">
          <h2 className="display text-4xl md:text-5xl">Not sure which process fits?</h2>
          <Link href="/rfq/" className="btn-bronze">Send the drawing — we will advise <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
