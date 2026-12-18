interface BrandMarkProps {
  className?: string;
}

/**
 * Compact geometric monogram ("SSS" three-layer editorial stack)
 * suitable for the top bar, future PWA icon, and Reel watermark.
 */
export function BrandMark({ className }: BrandMarkProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 32 32"
      width="32"
      height="32"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="30"
        height="30"
        rx="5"
        fill="#11141B"
        stroke="#222631"
        strokeWidth="1.5"
      />
      {/* Top layer — active accent stack bar */}
      <path d="M8 9.5H24V12.5H11V14H8V9.5Z" fill="var(--accent)" />
      {/* Middle layer — primary monochrome bar */}
      <path d="M8 14.75H24V17.75H8V14.75Z" fill="#F4F5F7" />
      {/* Bottom layer — structural stepped bar */}
      <path d="M21 18.5H24V23H8V20H21V18.5Z" fill="#8E96A4" />
    </svg>
  );
}
