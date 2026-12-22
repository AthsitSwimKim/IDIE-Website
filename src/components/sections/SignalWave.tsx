export function SignalWave() {
  return (
    <svg aria-hidden="true" className="page-wave" viewBox="0 0 800 240" preserveAspectRatio="none" fill="none">
      {Array.from({ length: 15 }, (_, i) => (
        <path key={i} stroke="currentColor" strokeOpacity={0.16 + i * 0.022}
          d={`M0 ${195 + i * 3} C260 ${210 - i * 9} 310 ${15 + i * 18} 505 ${110 + i * 4} S700 ${180 - i * 13} 810 ${12 + i * 8}`} />
      ))}
    </svg>
  )
}
