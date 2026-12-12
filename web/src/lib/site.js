/**
 * Company-wide settings. Every value marked TODO must be filled in before going live —
 * they are deliberately left as placeholders rather than guessed.
 */
export const site = {
  name: 'Ashirwad Enterprises',
  shortName: 'Ashirwad',
  url: 'https://ashirwadenterprises.site',
  tagline: 'Sheet metal fabrication & laser cutting',
  description:
    'Ashirwad Enterprises, Indore — laser-cut parts, industrial brackets, pressed components and welded fabrications. Manufacturing since 2007.',
  established: 2007,
  founder: 'Ashish Verma',
  city: 'Indore',
  state: 'Madhya Pradesh',
  productCountLabel: '1200+',

  // ---- Contact (TODO: fill in real details) ----
  address: 'Indore, Madhya Pradesh, India', // TODO: full factory address with PIN code
  phone: '', // TODO: e.g. '+91 98xxx xxxxx'
  whatsapp: '', // TODO: digits only with country code, e.g. '9198xxxxxxxx'
  email: '', // TODO: e.g. 'sales@ashirwadenterprises.site'
  gstin: '', // TODO: GSTIN shown in footer when filled
  hours: 'Mon – Sat, 9:30 AM – 7:00 PM', // TODO: confirm working hours
  mapEmbedUrl: '', // TODO: Google Maps embed URL for the factory

  // RFQ submissions go to the Python API (see /api). Leave empty to fall back to WhatsApp / email.
  rfqEndpoint: process.env.NEXT_PUBLIC_RFQ_ENDPOINT || '',
};

export const nav = [
  { href: '/products/', label: 'Products' },
  { href: '/capabilities/', label: 'Capabilities' },
  { href: '/quality/', label: 'Quality' },
  { href: '/about/', label: 'About' },
  { href: '/contact/', label: 'Contact' },
];

/** Confirmed shop-floor equipment and processes (from the business profile). */
export const infrastructure = [
  { group: 'Laser cutting', items: ['3 kW laser cutting machine', '1 kW laser cutting machine'] },
  { group: 'Power press', items: ['30-ton power press', '10-ton power press'] },
  { group: 'Welding', items: ['CO₂ (MIG) welding stations'] },
  { group: 'Finishing', items: ['Zinc plating', 'Grinding', 'Metal finishing'] },
];
