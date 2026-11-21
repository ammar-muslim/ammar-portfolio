interface SkillIndicatorProps {
  title: string
  percentage: number
  index: number
}

function SkillIndicator({ title, percentage, index }: SkillIndicatorProps) {
  const rating = Math.max(0, Math.min(5, percentage / 20))

  return (
    <li className="group flex min-h-32 items-end justify-between border-b border-r border-[var(--color-border)] p-5 transition-colors duration-[var(--transition-base)] hover:bg-lime hover:text-ink">
      <div>
        <p className="font-display text-xl font-semibold tracking-[-0.02em]">{title}</p>
        <div
          className="mt-4 flex gap-1"
          role="img"
          aria-label={`${rating.toFixed(1)} out of 5`}
        >
          {Array.from({ length: 5 }, (_, starIndex) => {
            const fill = Math.max(0, Math.min(1, rating - starIndex)) * 100

            return (
              <span
                key={starIndex}
                className="relative block text-lg leading-none text-muted/70 group-hover:text-ink/40"
                aria-hidden="true"
              >
                <span>☆</span>
                <span
                  className="absolute inset-0 overflow-hidden text-lime group-hover:text-ink"
                  style={{ width: `${fill}%` }}
                >
                  ★
                </span>
              </span>
            )
          })}
        </div>
      </div>
      <span className="text-detail tabular-nums text-muted group-hover:text-ink/60">
        {String(index + 1).padStart(2, '0')}
      </span>
    </li>
  )
}

export default SkillIndicator
