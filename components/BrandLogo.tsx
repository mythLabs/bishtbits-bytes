interface BrandLogoProps {
  className?: string
}

/**
 * Geometric "Brewing Systems" emblem: an architectural vessel with abstraction layers
 * and dual S-curve steam rising into connected system nodes. Crisp vector SVG at every DPI.
 */
export default function BrandLogo({ className = 'h-full w-full' }: BrandLogoProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <linearGradient
          id="brandBgGrad"
          x1="4"
          y1="2"
          x2="60"
          y2="62"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#1e3c5e" />
          <stop offset="55%" stopColor="#11243b" />
          <stop offset="100%" stopColor="#08121e" />
        </linearGradient>
        <radialGradient id="brandGlowGrad" cx="29" cy="26" r="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.34" />
          <stop offset="65%" stopColor="#0ea5e9" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#08121e" stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="brandSteamGrad"
          x1="20"
          y1="28"
          x2="35"
          y2="10"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#bae6fd" />
        </linearGradient>
      </defs>

      <rect x="0" y="0" width="64" height="64" fill="url(#brandBgGrad)" />
      <rect x="0" y="0" width="64" height="64" fill="url(#brandGlowGrad)" />

      {/* Dual S-curve steam rising into connected system nodes */}
      <path
        d="M21 26.5 C17.8 21.5 24.2 18.5 21 12.5"
        stroke="url(#brandSteamGrad)"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M32.5 26.5 C29.3 21.5 35.7 18.5 32.5 12.5"
        stroke="#38bdf8"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path d="M26 12.5 H27.5" stroke="#bae6fd" strokeWidth="2.2" strokeLinecap="round" />
      <circle cx="21" cy="12.5" r="3.4" fill="#bae6fd" />
      <circle cx="32.5" cy="12.5" r="3.4" fill="#38bdf8" />
      <circle cx="32.5" cy="12.5" r="1.4" fill="#e0f2fe" />

      {/* Architectural vessel / mug with layered abstraction bars */}
      <path
        d="M14 31.5 H39.5 V45 C39.5 50.8 34.7 54.5 26.75 54.5 C18.8 54.5 14 50.8 14 45 Z"
        fill="#ffffff"
      />
      <path
        d="M39.5 35.2 H44.8 C47.7 35.2 49.5 37.1 49.5 39.9 V42.8 C49.5 45.6 47.7 47.5 44.8 47.5 H39.5"
        stroke="#38bdf8"
        strokeWidth="3.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="20" y="38.5" width="13.5" height="2.8" rx="1.4" fill="#0f233a" />
      <rect x="22.5" y="44.3" width="8.5" height="2.8" rx="1.4" fill="#0284c7" />
    </svg>
  )
}
