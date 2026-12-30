import { useState } from 'react'
import { projectCardSizes, type ProjectCardSize } from './projectCardLayout'

interface ProjectCardProps {
  number: string
  name: string
  description: string
  technologies: string[]
  category?: string
  rating?: number
  image: string
  liveUrl: string
  GitHubUrl: string
  href: string
  size: ProjectCardSize
}

function ProjectCard({
  number,
  name,
  description,
  technologies,
  category,
  rating,
  image,
  liveUrl,
  GitHubUrl,
  href,
  size,
}: ProjectCardProps) {
  const [imageFailed, setImageFailed] = useState(false)
  const cardSize = projectCardSizes[size]
  const hasImage = Boolean(image && !imageFailed)

  return (
    <article
      className={`project-card group min-w-0 self-start ${cardSize.card}`}
    >
      <a href={href} aria-label={`View ${name} project details`} className={`project-visual relative block overflow-hidden border border-[var(--color-border)] bg-[#191b1c] ${hasImage ? 'aspect-auto' : cardSize.visual}`}>
        <span className="absolute left-4 top-4 z-10 border border-[var(--color-border)] bg-ink/80 px-2 py-1 text-detail font-bold uppercase tracking-[0.12em] text-muted">
          Project / {number}
        </span>
        <div className={`project-window flex flex-col overflow-hidden ${hasImage ? 'relative bg-ink' : 'absolute bottom-[10%] left-[8%] right-[8%] top-[14%] border border-off-white/25 bg-ink transition-transform duration-500 group-hover:-translate-y-2 group-hover:translate-x-1'}`}>
          <div className="flex h-6 shrink-0 items-center gap-1.5 border-b border-off-white/15 px-3">
            <span className="size-1.5 bg-lime" />
            <span className="size-1.5 border border-muted" />
            <span className="size-1.5 border border-muted" />
          </div>
          {hasImage ? (
            <div className="w-full">
              <img
                src={image}
                alt={`Preview of ${name}`}
                className="h-auto w-full"
                onError={() => setImageFailed(true)}
              />
            </div>
          ) : (
            <div className="grid min-h-0 flex-1 grid-cols-[.38fr_1fr]">
              <div className="border-r border-off-white/15 p-3">
                <div className="mb-3 h-1 w-8 bg-lime" />
                <div className="mb-2 h-px w-full bg-off-white/15" />
                <div className="mb-2 h-px w-3/4 bg-off-white/15" />
                <div className="h-px w-1/2 bg-off-white/15" />
              </div>
              <div className="relative p-4">
                <div className="h-3 w-1/2 bg-off-white/90" />
                <div className="mt-3 h-2 w-3/4 bg-off-white/20" />
                <div className="mt-2 h-2 w-2/3 bg-off-white/20" />
                <div className="absolute bottom-4 right-4 size-12 border border-lime transition-transform duration-500 group-hover:rotate-12 group-hover:scale-110" />
              </div>
            </div>
          )}
        </div>
        <span className="absolute bottom-3 right-4 font-display text-6xl font-bold leading-none text-off-white/5">
          {number}
        </span>
      </a>

      <div className="min-w-0 border-x border-b border-[var(--color-border)] p-5 md:p-6">
        <div className="flex items-start justify-between gap-5">
          <div className="min-w-0">
            <p className="mb-2 text-detail uppercase tracking-[0.12em] text-muted">
              Case study / {number}
            </p>
            <h3 className="break-words font-display text-2xl font-semibold tracking-[-0.035em] [overflow-wrap:anywhere]">
              <a href={href} className="transition-colors hover:text-lime">{name}</a>
            </h3>
            {category || rating ? (
              <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
                {category ? (
                  <p className="text-detail font-bold uppercase tracking-[0.12em] text-lime">{category}</p>
                ) : null}
                {typeof rating === 'number' && rating > 0 ? (
                  <p
                    className="flex items-center gap-2 text-detail font-bold uppercase tracking-[0.12em] text-off-white/70"
                    aria-label={`Rated ${rating} out of 10`}
                  >
                    <span className="relative block h-1 w-16 bg-off-white/15" aria-hidden="true">
                      <span
                        className="absolute inset-y-0 left-0 bg-lime"
                        style={{ width: `${Math.min(100, Math.max(0, rating * 10))}%` }}
                      />
                    </span>
                    <span className="text-lime">{rating.toFixed(1)}</span>
                    <span className="text-muted">/10</span>
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>
          <span className="text-muted transition-transform duration-[var(--transition-base)] group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-lime" aria-hidden="true">
            ↗
          </span>
        </div>
        <p className="mt-4 line-clamp-3 max-w-xl break-words text-body text-off-white/65 [overflow-wrap:anywhere]">{description}</p>
        <ul className="mt-5 flex flex-wrap gap-2" aria-label="Technologies">
          {technologies.map((technology) => (
            <li
              key={technology}
              className="border border-[var(--color-border)] bg-[#17191a] px-2.5 py-1.5 text-detail font-semibold uppercase tracking-[0.1em] text-off-white/75 transition-[border-color,color] duration-[var(--transition-base)] group-hover:border-lime/50 group-hover:text-off-white"
            >
              {technology}
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-5 border-t border-[var(--color-border)] pt-4">
          <a
            href={href}
            className="text-detail font-bold uppercase tracking-[0.12em] text-lime underline decoration-1 underline-offset-4"
          >
            View project
          </a>
          {liveUrl ? (
            <a
              href={liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-detail font-bold uppercase tracking-[0.12em] text-off-white underline decoration-lime decoration-1 underline-offset-4 transition-colors hover:text-lime"
            >
              Live Demo ↗
            </a>
          ) : null}
          {GitHubUrl ? (
            <a
              href={GitHubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-detail font-bold uppercase tracking-[0.12em] text-off-white underline decoration-lime decoration-1 underline-offset-4 transition-colors hover:text-lime"
            >
              GitHub ↗
            </a>
          ) : null}
        </div>
      </div>
    </article>
  )
}

export default ProjectCard
