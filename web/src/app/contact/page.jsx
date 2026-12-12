import EnquiryForm from '@/components/EnquiryForm';
import PageHero from '@/components/PageHero';
import { Mail, Phone, Pin, Whatsapp } from '@/components/Icons';
import { site } from '@/lib/site';
import { getCompany } from '@/lib/catalog';

export const metadata = {
  title: 'Contact',
  description: `Contact ${site.name}, ${site.city}, ${site.state} — sheet metal fabrication, laser cutting and pressed components.`,
  alternates: { canonical: '/contact/' },
};

export default async function ContactPage() {
  const c = await getCompany();
  const rows = [
    { icon: Pin, label: 'Factory', value: c.address },
    c.phone && { icon: Phone, label: 'Phone', value: c.phone, href: `tel:${c.phone.replace(/\s/g, '')}` },
    c.whatsapp && { icon: Whatsapp, label: 'WhatsApp', value: `+${c.whatsapp}`, href: `https://wa.me/${c.whatsapp}` },
    c.email && { icon: Mail, label: 'Email', value: c.email, href: `mailto:${c.email}` },
  ].filter(Boolean);
  return (
    <>
      <PageHero crumbs={[{ label: 'Home', href: '/' }, { label: 'Contact' }]} eyebrow="Contact" title="Talk to us." intro={`Questions about a part, a drawing or an existing order — reach us directly. ${site.hours}.`} />
      <section className="container-x grid gap-px bg-line py-0 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map(({ icon: Icon, label, value, href }) => (
          <div key={label} className="bg-paper py-8 pr-6">
            <Icon className="h-5 w-5 text-bronze" />
            <p className="label mt-4">{label}</p>
            {href ? <a href={href} className="text-lg font-medium hover:text-bronze">{value}</a> : <p className="text-lg font-medium">{value}</p>}
          </div>
        ))}
      </section>
      {site.mapEmbedUrl && (
        <section className="container-x pt-4">
          <iframe src={site.mapEmbedUrl} title="Factory location" loading="lazy" className="h-[380px] w-full grayscale" referrerPolicy="no-referrer-when-downgrade" />
        </section>
      )}
      <section className="container-x py-16 md:py-20">
        <EnquiryForm withItems={false} />
      </section>
    </>
  );
}
