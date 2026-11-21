interface SectionHeadingProps {
  id: string
  eyebrow: string
  title: string
  index: string
}

function SectionHeading({ id, eyebrow, title, index }: SectionHeadingProps) {
  return (
    <div className="flex items-start justify-between gap-6">
      <div>
        <p className="mb-3 text-label font-semibold uppercase tracking-[0.16em] text-lime">
          {eyebrow}
        </p>
        <h2
          id={id}
          className="font-display text-display-lg font-bold leading-none tracking-[-0.055em]"
        >
          {title}
        </h2>
      </div>
      <span className="border border-[var(--color-border)] px-3 py-2 font-display text-sm text-muted">
        /{index}
      </span>
    </div>
  )
}

export default SectionHeading
