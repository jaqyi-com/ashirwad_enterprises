import { Inter, Inter_Tight } from 'next/font/google';
import './globals.css';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { RfqProvider } from '@/components/RfqProvider';
import { RevealObserver } from '@/components/Motion';
import { site } from '@/lib/site';
import { getCatalog, getCompany } from '@/lib/catalog';
import { CompanyProvider } from '@/components/CompanyProvider';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const display = Inter_Tight({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-inter-tight', display: 'swap' });

export const metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name} — ${site.tagline}, ${site.city}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: 'website', siteName: site.name, locale: 'en_IN' },
  alternates: { canonical: '/' },
};

export const viewport = { themeColor: '#f4f1eb' };

export default async function RootLayout({ children }) {
  const [company, catalog] = await Promise.all([getCompany(), getCatalog()]);
  const orgLd = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: company.name,
    url: site.url,
    foundingDate: String(site.established),
    founder: { '@type': 'Person', name: site.founder },
    address: { '@type': 'PostalAddress', streetAddress: company.address, addressLocality: site.city, addressRegion: site.state, addressCountry: 'IN' },
    ...(company.phone && { telephone: company.phone }),
    ...(company.email && { email: company.email }),
  };
  return (
    <html lang="en-IN" className={`${inter.variable} ${display.variable}`} suppressHydrationWarning>
      <head>
        {/* enable scroll-reveal before first paint, so revealed content never flashes */}
        <script dangerouslySetInnerHTML={{ __html: "if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('js-motion')" }} />
      </head>
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[70] focus:bg-ink focus:px-4 focus:py-2 focus:text-white">Skip to content</a>
        <CompanyProvider company={company}>
        <RfqProvider>
          <Header />
          <main id="main">{children}</main>
          <Footer company={company} categories={catalog.categories} />
          <RevealObserver />
        </RfqProvider>
        </CompanyProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      </body>
    </html>
  );
}
