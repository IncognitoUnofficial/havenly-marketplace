// Stand-in for the design project's logo lockup PNGs, which exceeded the
// design-tool's 256KB file-read cap and couldn't be pulled in full resolution.
// Same house+pin+heart motif as the brand brief, built as inline SVG so it
// never breaks and re-themes with the color tokens automatically.
function Mark({ size = 26, color }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0116 0z" />
      <path d="M12 6.5c1-1.2 2-1.7 3-1.2 1.6.8 1.8 3 .3 4.5L12 13 8.7 9.8c-1.5-1.5-1.3-3.7.3-4.5 1-.5 2 0 3 1.2z" />
    </svg>
  )
}

export function HavenlyLogo({ variant = 'color', layout = 'horizontal', height = 26 }) {
  const color = variant === 'reversed' ? '#ffffff' : 'var(--forest-600)'
  const wordmark = (
    <span
      style={{
        fontFamily: 'var(--font-display)',
        fontWeight: 500,
        fontSize: height * 0.72,
        color,
        lineHeight: 1,
        whiteSpace: 'nowrap',
      }}
    >
      Havenly
    </span>
  )

  if (layout === 'full') {
    return (
      <span style={{ display: 'inline-flex', flexDirection: 'column', alignItems: 'center', gap: height * 0.15 }}>
        <Mark size={height} color={color} />
        {wordmark}
      </span>
    )
  }

  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: height * 0.28 }}>
      <Mark size={height} color={color} />
      {wordmark}
    </span>
  )
}
