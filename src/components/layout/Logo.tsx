/** Wordmark: a three-tier pine glyph + "Đà Lạt Ơi!" in the display serif. */
export function PineMark({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 28" className={className} aria-hidden="true" fill="currentColor">
      <path d="M12 0 L18 8 H15 L20.5 15 H16.5 L23 24 H13.4 V28 H10.6 V24 H1 L7.5 15 H3.5 L9 8 H6 Z" />
    </svg>
  )
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <PineMark className="h-6 w-5" />
      <span className="font-display text-[1.375rem] leading-none tracking-tight">Đà Lạt Ơi!</span>
    </span>
  )
}
