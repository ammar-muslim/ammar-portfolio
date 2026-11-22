import type { CSSProperties } from 'react'
import type { SkillLevel } from '../types/skill'

interface SkillIndicatorProps {
  title: string
  percentage: number
  level?: SkillLevel
}

function SkillIndicator({ title, percentage, level }: SkillIndicatorProps) {
  const normalizedPercentage = Math.max(0, Math.min(100, percentage))
  const visualHeight = 7 + (normalizedPercentage / 100) * 2.5
  const fontSize = 1.125 + (normalizedPercentage / 100) * 0.375
  const mobileSpan = normalizedPercentage >= 80 ? 2 : 1
  const desktopSpan = normalizedPercentage >= 80 ? 2 : 1
  const style = {
    '--skill-span-mobile': mobileSpan,
    '--skill-span-desktop': desktopSpan,
    '--skill-height': `${visualHeight}rem`,
    '--skill-font-size': `${fontSize}rem`,
  } as CSSProperties

  return (
    <li
      className="skill-element group grid content-end border-b border-r border-[var(--color-border)] p-5 transition-colors duration-[var(--transition-base)] hover:bg-lime hover:text-ink"
      style={style}
    >
      <p
        className="break-words font-display font-semibold leading-tight tracking-[-0.02em]"
        style={{ fontSize: 'var(--skill-font-size)' }}
      >
        {title}
      </p>
      {level ? (
        <span className="mt-3 text-detail font-bold uppercase tracking-[0.10em] text-muted group-hover:text-ink">
          {level}
        </span>
      ) : null}
    </li>
  )
}

export default SkillIndicator
