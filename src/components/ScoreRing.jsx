import { scoreBand } from '../lib/names.js'

const COLORS = { green: '#1F7A4D', yellow: '#D9961A', orange: '#DD6420', red: '#C9381F', none: '#B9A98C' }

export default function ScoreRing({ score, size = 132 }) {
  const band = scoreBand(score)
  const r = 52
  const c = 2 * Math.PI * r
  const pct = score == null ? 0 : score / 100
  return (
    <svg viewBox="0 0 120 120" width={size} height={size} role="img" aria-label={`Score ${score ?? '-'} / 100`}>
      <circle cx="60" cy="60" r={r} fill="none" stroke="#EAD7B4" strokeWidth="12" />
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
      <text x="60" y="68" textAnchor="middle" fontSize="30" fontWeight="800" fill="#1B1236">
        {score ?? '–'}
      </text>
    </svg>
  )
}

export const SEVERITY_CLASS = {
  green: 'bg-tag-soft text-tag border-tag/30',
  yellow: 'bg-haldi/25 text-[#6b4a05] border-haldi',
  orange: 'bg-[#fde3cf] text-[#8a3a0c] border-[#e9a06d]',
  red: 'bg-seal-soft text-seal-dark border-seal/30',
}
