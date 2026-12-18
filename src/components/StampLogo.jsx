export default function StampLogo({ className = '', label = 'M' }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#B42318" />
      <circle cx="32" cy="32" r="23" fill="none" stroke="#fff" strokeWidth="3" strokeDasharray="4 3" />
      <text x="32" y="42" textAnchor="middle" fontFamily="Arial,Helvetica,sans-serif" fontWeight="900" fontSize="28" fill="#fff">
        {label}
      </text>
    </svg>
  )
}
