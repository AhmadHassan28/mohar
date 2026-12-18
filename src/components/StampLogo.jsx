// Small logo: a red seal with the letter M, slightly rotated like a real impression.
export default function StampLogo({ className = '' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <g transform="rotate(-10 32 32)">
        <circle cx="32" cy="32" r="29" fill="none" stroke="#BE2A1F" strokeWidth="4" />
        <circle cx="32" cy="32" r="22" fill="#BE2A1F" />
        <text x="32" y="41" textAnchor="middle" fontFamily="'Archivo Variable',Arial,sans-serif" fontWeight="900" fontSize="25" fill="#FBFAF6" style={{ fontVariationSettings: "'wdth' 125" }}>
          M
        </text>
      </g>
    </svg>
  )
}
