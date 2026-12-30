import Header from '../components/Header'
import ProjectCard from '../components/ProjectCard'
import { projectCardLayout } from '../components/projectCardLayout'
import ProjectFilters from '../components/ProjectFilters'
import SectionHeading from '../components/SectionHeading'
import { useEffect, useMemo, useState } from 'react'
import { filterAndSortProjects, getPublishedProjects, projectCategories, type ProjectSort } from '../services/projects'
import { getSkills } from '../services/skills'
import { getProjectSlug } from '../services/projects'
import type { Project } from '../types/project'
import type { Skill } from '../types/skill'
import SkillIndicator from '../components/SkillIndicator'
import professionalPicture from '../assets/images/professional-pic.png'

const COPYRIGHT_YEAR = new Date().getFullYear()

function App() {
  const [projects, setProjects] = useState<Project[]>([])
  const [projectsLoading, setProjectsLoading] = useState(true)
  const [projectsError, setProjectsError] = useState('')
  const [category, setCategory] = useState('All')
  const [sort, setSort] = useState<ProjectSort>('rating')
  const [skills, setSkills] = useState<Skill[]>([])
  const [skillsLoading, setSkillsLoading] = useState(true)
  const [skillsError, setSkillsError] = useState('')

  useEffect(() => {
    let active = true

    getSkills()
      .then((fetchedSkills) => {
        if (active) setSkills(fetchedSkills)
      })
      .catch((error: unknown) => {
        if (active) {
          setSkillsError(error instanceof Error ? error.message : 'Skills could not be loaded.')
        }
      })
      .finally(() => {
        if (active) setSkillsLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    let active = true

    getPublishedProjects()
      .then((fetchedProjects) => {
        if (active) setProjects(fetchedProjects)
      })
      .catch(() => {
        if (active) setProjectsError('Projects could not be loaded.')
      })
      .finally(() => {
        if (active) setProjectsLoading(false)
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
    <div className="overflow-hidden bg-ink text-off-white">
      <Header />

      <main>
        <section
          id="home"
          aria-labelledby="hero-title"
          className="mx-auto grid min-h-[calc(100svh-5rem)] max-w-[var(--container-wide)] items-center gap-10 px-6 py-16 md:px-12 lg:grid-cols-[minmax(0,1.22fr)_minmax(18rem,.78fr)] lg:px-16"
        >
          <div className="relative z-10 reveal-up">
            <p className="mb-5 flex items-center gap-3 text-label font-semibold uppercase tracking-[0.18em] text-lime">
              <span className="h-px w-10 bg-lime" aria-hidden="true" />
              Front-End Developer
            </p>
            <h1
              id="hero-title"
              className="max-w-4xl font-display text-display-lg font-bold leading-[0.86] tracking-[-0.06em]"
            >
              Ammar
              <br />
              <span className="text-lime">Emara.</span>
            </h1>
            <p className="mt-8 max-w-xl text-body-lg leading-7 text-off-white/78">
              A self-taught Front-End Developer focused on building modern, responsive
              web interfaces, especially with React and modern front-end technologies.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <a
                href="/projects"
                className="group inline-flex items-center gap-4 rounded-none border border-lime bg-lime px-5 py-3 text-label font-bold uppercase tracking-[0.12em] text-ink transition-[transform,box-shadow] duration-[var(--transition-base)] hover:-translate-x-1 hover:-translate-y-1 hover:shadow-hard-lime"
              >
                View My Work
                <span aria-hidden="true" className="transition-transform duration-[var(--transition-base)] group-hover:translate-x-1">↘</span>
              </a>
              <a
                href="/contact"
                className="inline-flex items-center rounded-none border border-[var(--color-border)] px-5 py-3 text-label font-bold uppercase tracking-[0.12em] text-off-white transition-[border-color,color,transform] duration-[var(--transition-base)] hover:-translate-y-0.5 hover:border-lime hover:text-lime"
              >
                Contact Me
              </a>
            </div>
          </div>

          <div className="hero-composition reveal-up reveal-delay" aria-label="Ammar's portrait within an abstract front-end development composition">
            <div className="hero-grid" aria-hidden="true">
              <span className="hero-grid-code">&lt;/&gt;</span>
              <span className="hero-grid-index">AE<br />24</span>
            </div>
            <div className="hero-orbit" aria-hidden="true">
              <span />
            </div>
            <img className="hero-portrait" src={professionalPicture} alt="Ammar Emara in a suit" />
            <p className="hero-composition-label absolute bottom-5 left-5 text-detail font-semibold uppercase tracking-[0.14em] text-ink">
              React / Interface / 01
            </p>
          </div>
        </section>

        <section
          id="work"
          aria-labelledby="work-title"
          className="border-t border-[var(--color-border)] px-6 py-20 md:px-12 md:py-28 lg:px-16"
        >
          <div className="mx-auto max-w-[var(--container-wide)]">
            <SectionHeading
              id="work-title"
              eyebrow="Selected work"
              title="Projects"
              index="01"
            />

            {!projectsLoading && !projectsError && projects.length > 0 ? (
              <ProjectFilters
                categories={projectCategories(projects)}
                category={category}
                onCategory={setCategory}
                sort={sort}
                onSort={setSort}
              />
            ) : null}

            {projectsLoading ? (
              <p className="mt-12 border border-[var(--color-border)] p-6 text-body text-muted">
                Loading projects…
              </p>
            ) : projectsError ? (
              <p className="mt-12 border border-lime p-6 text-body text-off-white" role="alert">
                {projectsError}
              </p>
            ) : projects.length === 0 ? (
              <p className="mt-12 border border-[var(--color-border)] p-6 text-body text-muted">
                No projects have been published yet.
              </p>
            ) : (
              <div className="mt-12 grid items-start gap-x-8 gap-y-12 lg:grid-cols-12">
                {visibleProjects.slice(0, 6).map((project, index) => (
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
            {!projectsLoading && !projectsError && projects.length > 0 ? (
              <a
                href="/projects"
                className="mt-10 inline-flex border border-lime px-5 py-3 text-label font-bold uppercase tracking-[0.12em] text-lime transition-colors hover:bg-lime hover:text-ink"
              >
                View All Projects
              </a>
            ) : null}
          </div>
        </section>

        <section
          id="about"
          aria-labelledby="about-title"
          className="border-t border-[var(--color-border)] px-6 py-20 md:px-12 md:py-28 lg:px-16"
        >
          <div className="mx-auto grid max-w-[var(--container-wide)] gap-12 lg:grid-cols-[0.35fr_1fr]">
            <SectionHeading
              id="about-title"
              eyebrow="Profile"
              title="About"
              index="02"
            />
            <div className="border-l border-lime pl-6 md:pl-10">
              <p className="max-w-3xl font-display text-heading font-medium leading-[1.12] tracking-[-0.035em]">
                I’m Ammar Emara, a self-taught Front-End Developer.
              </p>
              <p className="mt-6 max-w-2xl text-body-lg leading-8 text-off-white/70">
                I focus on building modern, responsive web interfaces with React and
                contemporary front-end technologies, with attention to clarity and usability.
              </p>
            </div>
          </div>
        </section>

        <section
          id="skills"
          aria-labelledby="skills-title"
          className="border-t border-[var(--color-border)] px-6 py-20 md:px-12 md:py-28 lg:px-16"
        >
          <div className="mx-auto max-w-[var(--container-wide)]">
            <SectionHeading
              id="skills-title"
              eyebrow="Toolkit"
              title="Skills"
              index="03"
            />
            {skillsLoading ? (
              <p className="mt-12 border border-[var(--color-border)] p-6 text-body text-muted">
                Loading skills…
              </p>
            ) : skillsError ? (
              <p className="mt-12 border border-lime p-6 text-body text-off-white" role="alert">
                {skillsError}
              </p>
            ) : skills.length === 0 ? (
              <p className="mt-12 border border-[var(--color-border)] p-6 text-body text-muted">
                No skills have been published yet.
              </p>
            ) : (
              <ul className="mt-12 grid border-l border-t border-[var(--color-border)] sm:grid-cols-2 lg:grid-cols-3" aria-label="Technology list">
                {skills.map((skill) => (
                  <SkillIndicator
                    key={skill.id}
                    title={skill.title}
                    percentage={skill.percentage}
                    level={skill.level}
                  />
                ))}
              </ul>
            )}
          </div>
        </section>

      </main>

      <footer className="border-t border-[var(--color-border)] px-6 md:px-12 lg:px-16">
        <div className="mx-auto grid max-w-[var(--container-wide)] gap-8 py-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-label font-bold uppercase tracking-[0.14em] text-lime">Get in touch</p>
            <a
              href="mailto:ammarsbus@gmail.com"
              className="mt-3 inline-block break-all font-display text-heading font-semibold underline decoration-[var(--color-border)] underline-offset-4 transition-colors hover:text-lime"
            >
              ammarsbus@gmail.com
            </a>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-detail font-bold uppercase tracking-[0.12em]">
              <a href="https://github.com/ammar-muslim" target="_blank" rel="noopener noreferrer" className="hover:text-lime">GitHub ↗</a>
              <a href="https://www.linkedin.com/in/ammaremara/" target="_blank" rel="noopener noreferrer" className="hover:text-lime">LinkedIn ↗</a>
              <a href="/contact" className="text-lime underline underline-offset-4">Contact page</a>
            </div>
          </div>
          <div className="flex items-center justify-between gap-6 border-t border-[var(--color-border)] pt-5 text-detail uppercase tracking-[0.12em] text-muted md:border-0 md:pt-0">
            <p>Ammar Emara</p>
            <p>© {COPYRIGHT_YEAR}</p>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
