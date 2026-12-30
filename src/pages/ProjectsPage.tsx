import { useEffect, useMemo, useState } from 'react'
import Header from '../components/Header'
import ProjectCard from '../components/ProjectCard'
import ProjectFilters from '../components/ProjectFilters'
import { projectCardLayout } from '../components/projectCardLayout'
import { filterAndSortProjects, getProjectSlug, getPublishedProjects, projectCategories, type ProjectSort } from '../services/projects'
import type { Project } from '../types/project'

function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState<ProjectSort>('rating')

  useEffect(() => {
    let active = true

    getPublishedProjects()
      .then((fetchedProjects) => {
        if (active) setProjects(fetchedProjects)
      })
      .catch(() => {
        if (active) setError('Projects could not be loaded.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const visibleProjects = useMemo(
    () => filterAndSortProjects(projects, category, sort),
    [projects, category, sort],
  )

  return (
    <div className="min-h-screen bg-ink text-off-white">
      <Header />
      <main className="border-b border-[var(--color-border)] px-6 py-16 md:px-12 md:py-24 lg:px-16">
        <div className="mx-auto max-w-[var(--container-wide)]">
          <div className="flex items-start justify-between gap-6">
            <div>
              <p className="mb-3 text-label font-semibold uppercase tracking-[0.16em] text-lime">Selected work</p>
              <h1 id="projects-title" className="font-display text-display-lg font-bold leading-none">Projects</h1>
            </div>
            <span className="border border-[var(--color-border)] px-3 py-2 font-display text-sm text-muted">/01</span>
          </div>
          {!loading && !error && projects.length > 0 ? (
            <ProjectFilters
              categories={projectCategories(projects)}
              category={category}
              onCategory={setCategory}
              sort={sort}
              onSort={setSort}
            />
          ) : null}
          {loading ? (
            <p className="mt-12 border border-[var(--color-border)] p-6 text-body text-muted">Loading projects…</p>
          ) : error ? (
            <p className="mt-12 border border-lime p-6 text-body text-off-white" role="alert">{error}</p>
          ) : projects.length === 0 ? (
            <p className="mt-12 border border-[var(--color-border)] p-6 text-body text-muted">No projects have been published yet.</p>
          ) : (
            <div className="mt-12 grid items-start gap-x-8 gap-y-12 lg:grid-cols-12">
              {visibleProjects.map((project, index) => (
                <ProjectCard
                  key={project.id}
                  number={String(index + 1).padStart(2, '0')}
                  name={project.title}
                  description={project.description}
                  technologies={project.technologies}
                  category={project.category}
                  rating={project.rating}
                  image={project.image}
                  liveUrl={project.liveUrl}
                  GitHubUrl={project.GitHubUrl}
                  href={`/projects/${getProjectSlug(project)}`}
                  size={projectCardLayout[index % projectCardLayout.length]}
                />
              ))}
            </div>
          )}
        </div>
      </main>
      <footer className="px-6 md:px-12 lg:px-16">
        <div className="mx-auto flex max-w-[var(--container-wide)] items-center justify-between py-6 text-detail uppercase tracking-[0.12em] text-muted">
          <p>Ammar Emara</p>
          <p>© 2026</p>
        </div>
      </footer>
    </div>
  )
}

export default ProjectsPage
