import EnquiryForm from '@/components/EnquiryForm';
import PageHero from '@/components/PageHero';

export const metadata = {
  title: 'Request for quotation',
  description: 'Send one RFQ for multiple products or upload your drawings (PDF, DXF, DWG, STEP) for a quote on custom sheet-metal parts.',
  alternates: { canonical: '/rfq/' },
};

export default function RfqPage() {
  return (
    <>
      <PageHero
        crumbs={[{ label: 'Home', href: '/' }, { label: 'Request for quotation' }]}
        eyebrow="RFQ"
        title="Request a quote"
        intro="Review the products in your list, add drawings for anything custom, and send it all as one enquiry."
      />
      <section className="container-x py-12 md:py-16">
        <EnquiryForm withItems />
      </section>
    </>
  );
}
