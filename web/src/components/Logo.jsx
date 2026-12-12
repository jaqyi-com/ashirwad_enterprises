import Link from 'next/link';

/** Wordmark: a bent-sheet "A" mark + ASHIRWAD. Replace with the real logo file when available. */
export function Mark({ className = 'h-7 w-7' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <path d="M3 28 14 4h4l11 24h-5.2L16 10.6 8.2 28Z" fill="currentColor" />
      <path d="M12.4 22h7.2l1.8 4H10.6Z" fill="var(--color-bronze)" />
    </svg>
  );
}

export default function Logo({ dark = false, className = '' }) {
  return (
    <Link href="/" className={`group inline-flex items-center gap-3 ${dark ? 'text-white' : 'text-ink'} ${className}`} aria-label="Ashirwad Enterprises — home">
      <Mark />
      <span className="leading-none">
        <span className="block font-display text-[19px] font-semibold tracking-[0.2em]">ASHIRWAD</span>
        <span className={`mt-1 block text-[9px] font-medium uppercase tracking-[0.42em] ${dark ? 'text-white/50' : 'text-muted'}`}>Enterprises</span>
      </span>
    </Link>
  );
}
