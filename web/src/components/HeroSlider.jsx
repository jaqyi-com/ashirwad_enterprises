'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import PartGraphic from './PartGraphic';
import { SplitWord } from './Motion';
import { ArrowRight } from './Icons';

const SLIDES = [
  {
    word: 'CUTTING',
    kicker: ['Precision', 'starts', 'here'],
    sub: 'Sheet-metal components made to drawing, from a single shop floor in Indore.',
    art: { shape: 'plate', seed: 'hero-a', palette: 'ms' },
  },
  {
    word: 'PRESSING',
    kicker: ['Repeat', 'volumes,', 'same part'],
    sub: 'Blanking, piercing and forming on 10-ton and 30-ton power presses.',
    art: { shape: 'bracket-u', seed: 'hero-b', palette: 'zinc' },
  },
  {
    word: 'WELDING',
    kicker: ['Built', 'to carry', 'load'],
    sub: 'CO₂-welded brackets and frames, ground, finished and zinc plated in-house.',
    art: { shape: 'frame', seed: 'hero-c', palette: 'dark' },
  },
];

export default function HeroSlider({ productCount }) {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);

  const [reduce, setReduce] = useState(false);
  useEffect(() => setReduce(window.matchMedia('(prefers-reduced-motion: reduce)').matches), []);
  const next = () => setI((n) => (n + 1) % SLIDES.length);

  const s = SLIDES[i];
  return (
    <section
      className="relative overflow-hidden bg-[linear-gradient(115deg,#f7f5f0_0%,#ece7de_55%,#e2dbcf_100%)]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {/* window-light streaks */}
      <div className="pointer-events-none absolute inset-0 opacity-60 [background:repeating-linear-gradient(118deg,transparent_0_120px,rgba(255,255,255,.55)_120px_170px,transparent_170px_260px)] [mask-image:linear-gradient(90deg,transparent_25%,#000_70%)]" />

      <div className="container-x relative grid h-[680px] grid-rows-[auto_1fr_auto] py-10 md:h-[740px] lg:h-[min(max(calc(100svh-109px),700px),860px)]">
        {/* top row */}
        <div className="flex items-start justify-between gap-6">
          <p key={'k' + i} className="eyebrow animate-[rise_.5s_ease-out] leading-[1.9] tracking-[0.32em] text-ink/80">
            {s.kicker.map((k) => <span key={k} className="block">{k}</span>)}
            <span className="mt-3 block h-px w-10 bg-ink/60" />
          </p>
          <p className="hidden text-right text-xs uppercase tracking-[0.25em] text-muted md:block">
            Est. 2007<br />Indore · Madhya Pradesh
          </p>
        </div>

        {/* giant word, then the part beneath it: stacked so the two never overlap */}
        <div className="flex min-h-0 flex-col items-center justify-center gap-2 py-4 lg:gap-4">
          <h2
            key={'w' + i}
            aria-hidden="true"
            className="display pointer-events-none select-none whitespace-nowrap text-center text-[15vw] font-semibold leading-[0.9] text-ink sm:text-[12vw] lg:text-[9.5vw] 2xl:text-[150px]"
          >
            <SplitWord text={s.word} />
          </h2>
          <div key={'a' + i} className="relative z-10 h-[190px] w-full max-w-[560px] min-h-0 animate-[rise_.7s_ease-out] sm:h-[240px] lg:h-[clamp(220px,30svh,320px)]">
            <div className="float-slow h-full w-full">
              <PartGraphic {...s.art} className="h-full w-full drop-shadow-[0_40px_40px_rgba(20,20,20,.18)]" title="" />
            </div>
          </div>
        </div>

        {/* bottom row */}
        <div className="relative z-10 grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <h1 className="sr-only">Ashirwad Enterprises — sheet metal fabrication, laser cutting, pressing and welding in Indore</h1>
            <p key={'s' + i} className="max-w-md animate-[rise_.5s_ease-out] text-[15px] leading-relaxed text-ink/80">{s.sub}</p>
            <div className="mt-6 flex flex-wrap items-center gap-6">
              <Link href="/products/" className="btn-dark !px-7 !py-4">{productCount ? `Browse ${productCount} products` : 'Browse products'}</Link>
              <Link href="/rfq/" className="text-xs font-medium uppercase tracking-wider link-u">Request a quote</Link>
            </div>
          </div>
          <div className="flex items-end justify-between gap-10 md:flex-col md:items-end">
            <p className="text-right text-[11px] font-semibold uppercase leading-[1.9] tracking-[0.32em]">
              Components<br />for your<br />production
              <span className="ml-auto mt-3 block h-px w-10 bg-ink/60" />
            </p>
            <div className="flex gap-6" role="tablist" aria-label="Slides">
              {SLIDES.map((sl, n) => (
                <button
                  key={n}
                  role="tab"
                  aria-selected={n === i}
                  aria-label={`Slide ${n + 1}: ${sl.word.toLowerCase()}`}
                  onClick={() => setI(n)}
                  className={`relative pb-2 text-xs tabular-nums transition-colors ${n === i ? 'text-ink' : 'text-ink/35 hover:text-ink/70'}`}
                >
                  0{n + 1}
                  <span className="absolute bottom-0 left-0 h-px w-8 bg-ink/15" />
                  {n === i && (
                    <span
                      key={'p' + i}
                      className="absolute bottom-0 left-0 h-px w-8 origin-left bg-ink"
                      style={{ animation: 'progress 6.5s linear both', animationPlayState: paused ? 'paused' : 'running' }}
                      onAnimationEnd={() => !reduce && next()}
                    />
                  )}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
