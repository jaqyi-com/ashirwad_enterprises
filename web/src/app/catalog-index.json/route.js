// Compact product index for the in-browser search and filters, built from the live catalogue.
import { getCatalog, toIndex } from '@/lib/catalog';

export const dynamic = 'force-static';
export const revalidate = 60;

export async function GET() {
  const { products } = await getCatalog();
  return Response.json(products.map(toIndex), {
    headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' },
  });
}
