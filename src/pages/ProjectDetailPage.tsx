import { useEffect, useState } from 'react'
import Header from '../components/Header'
import { getProjectSlug, getPublishedProjects } from '../services/projects'
import type { Project } from '../types/project'

interface ProjectDetailPageProps {
  slug: string
}

function ProjectDetailPage({ slug }: ProjectDetailPageProps) {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    getPublishedProjects()
      .then((fetchedProjects) => {
        if (active) setProjects(fetchedProjects)
      })
      .catch(() => {
        if (active) setError('Project details could not be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const project = projects.find((item) => getProjectSlug(item) === slug)

  return (
    <div className="min-h-screen bg-ink text-off-white">
      <Header />
      <main className="px-6 py-12 md:px-12 md:py-20 lg:px-16">
        <div className="mx-auto max-w-[var(--container-wide)]">
          <a href="/projects" className="text-detail font-bold uppercase tracking-[0.12em] text-lime underline underline-offset-4">
            Back to projects
          </a>
          {loading ? (
            <p className="mt-10 border border-[var(--color-border)] p-6 text-body text-muted">Loading project…</p>
          ) : error ? (
            <p className="mt-10 border border-lime p-6 text-body" role="alert">{error}</p>
          ) : !project ? (
            <div className="mt-10 border border-[var(--color-border)] p-6">
              <h1 className="font-display text-heading font-bold">Project not found</h1>
              <p className="mt-3 text-body text-muted">This project may be unpublished or no longer available.</p>
            </div>
          ) : (
            <article className="mt-10">
              {project.title ? (
                <h1 className="max-w-4xl font-display text-display-lg font-bold leading-[0.92]">{project.title}</h1>
              ) : null}
              {project.category || project.rating ? (
                <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2">
                  {project.category ? (
                    <p className="text-detail font-bold uppercase tracking-[0.12em] text-lime">{project.category}</p>
                  ) : null}
                  {project.rating ? (
                    <p
                      className="text-detail font-bold uppercase tracking-[0.12em] text-off-white/70"
                      aria-label={`Rated ${project.rating} out of 10`}
                    >
                      <span className="text-lime">{project.rating.toFixed(1)}</span>
                      <span className="text-muted">/10</span>
                    </p>
                  ) : null}
                </div>
              ) : null}
              {project.image ? (
                <img
                  src={project.image}
                  alt={project.title ? `Cover image for ${project.title}` : 'Project cover image'}
                  className="mt-10 max-h-[42rem] w-full border border-[var(--color-border)] object-cover"
                />
              ) : null}
              {project.description ? (
                <p className="mt-10 max-w-3xl font-display text-heading font-medium leading-tight text-off-white/85">
                  {project.description}
                </p>
              ) : null}
              {project.scoreDesign || project.scoreMobile || project.scoreSpeed || project.scoreContent || project.scoreFunctionality ? (
                <section className="mt-12 max-w-3xl border-t border-[var(--color-border)] pt-8" aria-labelledby="scores-title">
                  <h2 id="scores-title" className="text-label font-bold uppercase tracking-[0.14em] text-lime">Score breakdown</h2>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                    {[
                      ['Design', project.scoreDesign],
                      ['Mobile', project.scoreMobile],
                      ['Speed', project.scoreSpeed],
                      ['Content', project.scoreContent],
                      ['Working functionality', project.scoreFunctionality],
                    ].map(([label, value]) => (
                      <li key={String(label)} className="flex items-center justify-between gap-4 border border-[var(--color-border)] px-4 py-3">
                        <span className="text-detail font-bold uppercase tracking-[0.1em] text-off-white/70">{label}</span>
                        <span className="text-detail font-bold text-lime">{typeof value === 'number' && value > 0 ? `${value.toFixed(1)}/10` : '—'}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {project.caseStudy ? (
                <section className="mt-14 max-w-3xl border-t border-[var(--color-border)] pt-8" aria-labelledby="case-study-title">
                  <h2 id="case-study-title" className="text-label font-bold uppercase tracking-[0.14em] text-lime">Case study</h2>
                  <div className="mt-5 max-w-3xl whitespace-pre-line break-words text-body leading-8 text-off-white/75 [overflow-wrap:anywhere]">{project.caseStudy}</div>
                </section>
              ) : null}
              {project.technologies.length > 0 ? (
                <section className="mt-12 border-t border-[var(--color-border)] pt-8" aria-labelledby="technologies-title">
                  <h2 id="technologies-title" className="text-label font-bold uppercase tracking-[0.14em] text-lime">Technologies</h2>
                  <ul className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.map((technology) => (
                      <li key={technology} className="border border-[var(--color-border)] bg-[#17191a] px-3 py-2 text-detail font-semibold uppercase tracking-[0.1em] text-off-white/80">
                        {technology}
                      </li>
                    ))}
                  </ul>
                </section>
              ) : null}
              {project.liveUrl || project.GitHubUrl ? (
                <div className="mt-12 flex flex-wrap gap-6 border-t border-[var(--color-border)] pt-6">
                  {project.liveUrl ? (
                    <a href={project.liveUrl} target="_blank" rel="noopener noreferrer" className="text-label font-bold uppercase tracking-[0.12em] text-lime underline underline-offset-4">Live Demo ↗</a>
                  ) : null}
                  {project.GitHubUrl ? (
                    <a href={project.GitHubUrl} target="_blank" rel="noopener noreferrer" className="text-label font-bold uppercase tracking-[0.12em] text-lime underline underline-offset-4">GitHub Repository ↗</a>
                  ) : null}
                </div>
              ) : null}
            </article>
          )}
        </div>
      </main>
    </div>
  )
}

export default ProjectDetailPage