interface StarsProps {
  rating: number
  size?: number
  showValue?: boolean
  reviews?: number
}

export function Stars({ rating, size = 14, showValue = false, reviews }: StarsProps) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex" style={{ gap: 2 }}>
        {[1, 2, 3, 4, 5].map((i) => {
          const filled = i <= Math.floor(rating)
          const half   = !filled && i - 0.5 <= rating
          return (
            <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill="none">
              {filled ? (
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="#F5C842" stroke="#F5C842" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              ) : half ? (
                <>
                  <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="none" stroke="#3D3C52" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M12 2L8.91 8.26 2 9.27l5 4.87L5.82 21.02 12 17.77V2z" fill="#F5C842"/>
                </>
              ) : (
                <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="none" stroke="#3D3C52" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              )}
            </svg>
          )
        })}
      </div>
      {showValue && <span className="text-xs text-content-muted font-medium">{rating}</span>}
      {reviews !== undefined && (
        <span className="text-xs text-content-muted">({reviews.toLocaleString()})</span>
      )}
    </div>
  )
}
