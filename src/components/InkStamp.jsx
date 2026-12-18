import { useId } from 'react'

/**
 * A round rubber stamp: double ring, text around the edge, a word and date in the middle.
 * An SVG filter roughens the edges and drops ink speckles, like a real
 * stamp pad impression. Pure SVG, so it is sharp at any size and offline.
 */
export default function InkStamp({ color = '#BE2A1F', ring = 'MOHAR • SIRF ISI KAAM KE LIYE • ', center = 'COPY', sub = '18-12-2026', className = '', rough = true, title }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 200 200" className={className} role={title ? 'img' : undefined} aria-label={title} aria-hidden={title ? undefined : 'true'}>
      <defs>
        <filter id={`r${id}`} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="3.2" result="d" />
          <feTurbulence type="fractalNoise" baseFrequency="0.45" numOctaves="1" seed="3" result="m" />
          <feColorMatrix in="m" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -2.4 1.75" result="mask" />
          <feComposite in="d" in2="mask" operator="in" />
        </filter>
        <path id={`c${id}`} d="M100,100 m-70,0 a70,70 0 1,1 140,0 a70,70 0 1,1 -140,0" />
      </defs>
      <g filter={rough ? `url(#r${id})` : undefined} fill="none" stroke={color}>
        <circle cx="100" cy="100" r="92" strokeWidth="7" />
        <circle cx="100" cy="100" r="54" strokeWidth="3" />
        <text fill={color} stroke="none" fontFamily="'Archivo Variable', Arial, sans-serif" fontWeight="800" fontSize="17" letterSpacing="2.4" style={{ fontVariationSettings: "'wdth' 110" }}>
          <textPath href={`#c${id}`} startOffset="0">{ring}</textPath>
        </text>
        <text x="100" y={sub ? 104 : 112} textAnchor="middle" fill={color} stroke="none" fontFamily="'Archivo Variable', Arial, sans-serif" fontWeight="900" fontSize={center.length > 4 ? 22 : 30} style={{ fontVariationSettings: "'wdth' 80" }}>
          {center}
        </text>
        {sub && (
          <text x="100" y="126" textAnchor="middle" fill={color} stroke="none" fontFamily="'Archivo Variable', Arial, sans-serif" fontWeight="700" fontSize="13" letterSpacing="1">
            {sub}
          </text>
        )}
      </g>
    </svg>
  )
}
