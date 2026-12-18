import { scoreBand } from '../lib/names.js'

const COLORS = { green: '#15803d', yellow: '#ca8a04', orange: '#ea580c', red: '#B42318', none: '#9ca3af' }

export default function ScoreRing({ score, size = 132 }) {
  const band = scoreBand(score)
  const r = 52
  const c = 2 * Math.PI * r
  const pct = score == null ? 0 : score / 100
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`Score ${score ?? '-'} / 100`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#e5e7eb" strokeWidth="12" />
      <circle
        cx="60"
        cy="60"
        r={r}
        fill="none"
        stroke={COLORS[band]}
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={`${c * pct} ${c}`}
        transform="rotate(-90 60 60)"
        style={{ transition: 'stroke-dasharray 500ms ease-out' }}
      />
      <text x="60" y="68" textAnchor="middle" fontSize="30" fontWeight="800" fill="#1c2420">
        {score ?? '–'}
      </text>
    </svg>
  )
}

export const SEVERITY_CLASS = {
  green: 'bg-green-100 text-green-900 border-green-300',
  yellow: 'bg-yellow-100 text-yellow-900 border-yellow-300',
  orange: 'bg-orange-100 text-orange-900 border-orange-300',
  red: 'bg-red-100 text-red-900 border-red-300',
}
