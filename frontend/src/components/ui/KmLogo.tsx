interface KmLogoProps {
  /** compact = icon-only square badge */
  compact?: boolean
  /** size for compact mode (default 38) */
  size?: number
  /** width for full mode (default 160) */
  width?: number
}

export function KmLogo({ compact = false, size = 38, width = 160 }: KmLogoProps) {
  if (compact) {
    return (
      <svg width={size} height={size} viewBox="0 0 38 38" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="38" height="38" rx="10" fill="#E8502A"/>
        <text x="19" y="25" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700"
          fontSize="17" fill="white" letterSpacing="0.5">KM</text>
      </svg>
    )
  }

  const h = Math.round(width * 44 / 160)
  return (
    <svg width={width} height={h} viewBox="0 0 160 44" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="38" height="38" rx="10" fill="#E8502A" y="3"/>
      <text x="19" y="28" textAnchor="middle" fontFamily="Georgia, serif" fontWeight="700"
        fontSize="17" fill="white" letterSpacing="0.5">KM</text>
      <text x="48" y="23" fontFamily="Georgia, 'Times New Roman', serif" fontWeight="700"
        fontSize="15" fill="currentColor" letterSpacing="2">KECHMARA</text>
      <text x="48" y="36" fontFamily="system-ui, sans-serif" fontWeight="400"
        fontSize="9.5" fill="#E8502A" letterSpacing="3.5">PREMIUM</text>
    </svg>
  )
}
