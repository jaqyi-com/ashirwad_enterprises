'use client';
import { useState } from 'react';

/** Product photos from the IMS: one large image plus thumbnails. */
export default function ProductGallery({ images: all, alt, fallback }) {
  const [i, setI] = useState(0);
  const [bad, setBad] = useState([]);
  const images = all.filter((u) => !bad.includes(u));
  if (!images.length) return fallback;
  const cur = Math.min(i, images.length - 1);
  const small = (u) => u.replace(/\?w=\d+$/, '?w=160');
  return (
    <div className="flex h-full flex-col gap-3">
      <div className="relative min-h-0 flex-1">
        <img key={images[cur]} src={images[cur]} alt={alt} onError={() => setBad((b) => [...b, images[cur]])} className="absolute inset-0 h-full w-full animate-[fade_.35s_ease-out] object-contain mix-blend-multiply" />
      </div>
      {images.length > 1 && (
        <div className="flex justify-center gap-2">
          {images.map((u, n) => (
            <button key={u} onClick={() => setI(n)} aria-label={`Photo ${n + 1}`} aria-current={n === cur} className={`h-14 w-14 overflow-hidden border bg-paper transition ${n === cur ? 'border-ink' : 'border-transparent opacity-60 hover:opacity-100'}`}>
              <img src={small(u)} alt="" loading="lazy" className="h-full w-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
