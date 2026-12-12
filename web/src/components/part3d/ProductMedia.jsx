'use client';
import { useState } from 'react';
import dynamic from 'next/dynamic';
import ProductGallery from '@/components/ProductGallery';

// three.js loads only on product pages that have a 3D model, and only in the browser.
const PartViewer = dynamic(() => import('./PartViewer'), {
  ssr: false,
  loading: () => <div className="flex h-full items-center justify-center text-xs uppercase tracking-widest text-muted">Loading 3D model…</div>,
});

/** Product media: interactive 3D model (when the IMS has one for the website), photos, or the illustration. */
export default function ProductMedia({ model, images = [], alt, fallback }) {
  const [tab, setTab] = useState(model ? '3d' : 'photos');
  const [size, setSize] = useState(null);
  const photos = images.length ? <ProductGallery images={images} alt={alt} fallback={fallback} /> : fallback;
  if (!model) return photos;

  return (
    <div className="flex h-full flex-col">
      <div className="relative min-h-0 flex-1">
        {tab === '3d' ? (
          <>
            <PartViewer spec={model} height="100%" onSize={setSize} />
            {size && (
              <span className="pointer-events-none absolute bottom-0 left-0 bg-paper/90 px-3 py-1.5 text-[11px] font-medium tracking-wide">
                Overall {size.x} × {size.z} × {size.y} mm
              </span>
            )}
            <span className="pointer-events-none absolute bottom-0 right-0 text-[10px] uppercase tracking-widest text-muted">Drag to rotate · scroll to zoom</span>
          </>
        ) : photos}
      </div>
      <div className="mt-4 flex justify-center gap-2" role="tablist">
        <button role="tab" aria-selected={tab === '3d'} onClick={() => setTab('3d')} className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition ${tab === '3d' ? 'bg-ink text-white' : 'bg-paper text-ink hover:bg-white'}`}>3D model</button>
        <button role="tab" aria-selected={tab === 'photos'} onClick={() => setTab('photos')} className={`px-3 py-1.5 text-xs font-medium uppercase tracking-wider transition ${tab === 'photos' ? 'bg-ink text-white' : 'bg-paper text-ink hover:bg-white'}`}>{images.length ? 'Photos' : 'Illustration'}</button>
      </div>
    </div>
  );
}
