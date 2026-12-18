// The red round "MOHAR" stamp that drops onto the preview the first time.
export default function StampDrop() {
  return (
    <div className="stamp-drop pointer-events-none absolute top-1/2 left-1/2 z-10" aria-hidden="true">
      <svg viewBox="0 0 200 200" className="h-32 w-32 drop-shadow-lg sm:h-40 sm:w-40">
        <circle cx="100" cy="100" r="92" fill="rgba(180,35,24,0.9)" />
        <circle cx="100" cy="100" r="78" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="10 7" />
        <text x="100" y="114" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontWeight="900" fontSize="44" fill="#fff" letterSpacing="2">
          MOHAR
        </text>
      </svg>
    </div>
  )
}
