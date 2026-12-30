import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../firebase/auth-context'
import {
  signInWithEmail,
  signInWithGoogle,
  signOutAdministrator,
} from '../firebase/auth'
import {
  createProject,
  getProjectById,
  getProjects,
  removeProject,
  updateProject,
  validateProject,
} from '../services/projects'
import {
  uploadProjectImage,
  validateImageFile,
} from '../services/cloudinary'
import type { Project, ProjectFormData } from '../types/project'
import SkillsManager from '../components/SkillsManager'

const emptyProject: ProjectFormData = {
  title: '',
  description: '',
  caseStudy: '',
  image: '',
  liveUrl: '',
  GitHubUrl: '',
  technologies: [],
  category: '',
  rating: 0,
  scoreDesign: 0,
  scoreMobile: 0,
  scoreSpeed: 0,
  scoreContent: 0,
  scoreFunctionality: 0,
  status: 'published',
}

const SCORE_WEIGHTS: Array<[keyof ProjectFormData, number]> = [
  ['scoreDesign', 0.25],
  ['scoreMobile', 0.15],
  ['scoreSpeed', 0.1],
  ['scoreContent', 0.2],
  ['scoreFunctionality', 0.3],
]

function weightedRating(form: ProjectFormData): number {
  const total = SCORE_WEIGHTS.reduce((sum, [field, weight]) => {
    const value = form[field]
    return sum + (typeof value === 'number' ? value * weight : 0)
  }, 0)
  return Math.round(total * 10) / 10
}

interface AdminPageProps {
  projectId?: string
}

function AdminPage({ projectId }: AdminPageProps) {
  const { user, loading, isAdministrator } = useAuth()
  const [loginError, setLoginError] = useState('')

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink text-off-white">
        <p className="text-label uppercase tracking-[0.14em] text-muted">Checking access…</p>
      </main>
    )
  }

  if (!user) {
    return <LoginScreen error={loginError} setError={setLoginError} />
  }

  if (!isAdministrator) {
    return (
      <main className="grid min-h-screen place-items-center bg-ink px-6 text-off-white">
        <div className="w-full max-w-lg border border-[var(--color-border)] p-8">
          <p className="text-label font-bold uppercase tracking-[0.14em] text-lime">Access denied</p>
          <h1 className="mt-3 font-display text-heading font-bold">Administrator only</h1>
          <p className="mt-4 text-body text-off-white/70">
            This account is not authorized to manage projects.
          </p>
          <button
            type="button"
            onClick={() => void signOutAdministrator()}
            className="mt-6 border border-lime px-4 py-3 text-label font-bold uppercase tracking-[0.12em] text-lime"
          >
            Sign out
          </button>
        </div>
      </main>
    )
  }

  return projectId ? <ProjectEditorPage projectId={projectId} /> : <Dashboard />
}

interface LoginScreenProps {
  error: string
  setError: (error: string) => void
}

function LoginScreen({ error, setError }: LoginScreenProps) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleEmailLogin = async (event: FormEvent) => {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    try {
      await signInWithEmail(email, password)
    } catch {
      setError('Email sign-in failed. Check your credentials and try again.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleGoogleLogin = async () => {
    setSubmitting(true)
    setError('')
    try {
      await signInWithGoogle()
    } catch {
      setError('Google sign-in could not be completed.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-ink px-6 py-12 text-off-white">
      <section className="w-full max-w-md border border-[var(--color-border)] bg-[#17191a] p-6 md:p-8" aria-labelledby="login-title">
        <p className="text-label font-bold uppercase tracking-[0.14em] text-lime">Private / Projects</p>
        <h1 id="login-title" className="mt-3 font-display text-heading font-bold tracking-[-0.04em]">
          Administrator access
        </h1>

        {error ? (
          <p className="mt-5 border border-lime px-4 py-3 text-sm text-off-white" role="alert">
            {error}
          </p>
        ) : null}

        <button
          type="button"
          onClick={() => void handleGoogleLogin()}
          disabled={submitting}
          className="mt-6 w-full border border-lime bg-lime px-4 py-3 text-label font-bold uppercase tracking-[0.12em] text-ink disabled:cursor-not-allowed disabled:opacity-60"
        >
          Continue with Google
        </button>

        <div className="my-6 flex items-center gap-3 text-detail uppercase tracking-[0.12em] text-muted">
          <span className="h-px flex-1 bg-[var(--color-border)]" />
          Or
          <span className="h-px flex-1 bg-[var(--color-border)]" />
        </div>

        <form onSubmit={(event) => void handleEmailLogin(event)} className="grid gap-4">
          <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              autoComplete="email"
              className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
            />
          </label>
          <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
            Password
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              autoComplete="current-password"
              className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
            />
          </label>
          <button
            type="submit"
            disabled={submitting}
            className="mt-2 border border-[var(--color-border)] px-4 py-3 text-label font-bold uppercase tracking-[0.12em] text-off-white hover:border-lime hover:text-lime disabled:cursor-not-allowed disabled:opacity-60"
          >
            Sign in
          </button>
        </form>
      </section>
    </main>
  )
}

function Dashboard() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [formOpen, setFormOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<'projects' | 'skills'>('projects')

  const loadProjects = async () => {
    setLoading(true)
    setError('')
    try {
      setProjects(await getProjects())
    } catch {
      setError('Could not load projects.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getProjects()
      .then(setProjects)
      .catch(() => setError('Could not load projects.'))
      .finally(() => setLoading(false))
  }, [])

  const openNewProject = () => {
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
  }

  const handleDelete = async (project: Project) => {
    if (!window.confirm(`Delete "${project.title}"? This cannot be undone.`)) return
    setError('')
    setStatus('')
    try {
      await removeProject(project.id)
      setStatus('Project deleted.')
      await loadProjects()
    } catch {
      setError('The project could not be deleted.')
    }
  }

  return (
    <main className="min-h-screen bg-ink px-4 py-6 text-off-white md:px-8 md:py-10">
      <div className="mx-auto max-w-[var(--container-wide)]">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
          <div>
            <p className="text-label font-bold uppercase tracking-[0.14em] text-lime">Admin / Projects</p>
            <h1 className="mt-2 font-display text-heading font-bold">Project dashboard</h1>
          </div>
          <div className="flex gap-3">
            <a href="/" className="border border-[var(--color-border)] px-4 py-3 text-label font-bold uppercase tracking-[0.12em]">
              View site
            </a>
            <button
              type="button"
              onClick={() => void signOutAdministrator()}
              className="border border-lime px-4 py-3 text-label font-bold uppercase tracking-[0.12em] text-lime"
            >
              Logout
            </button>
          </div>
        </header>

        {status ? <p className="mt-5 border border-lime px-4 py-3 text-sm" role="status">{status}</p> : null}
        {error ? <p className="mt-5 border border-lime px-4 py-3 text-sm" role="alert">{error}</p> : null}
        <div className="mt-6 flex gap-2 border-b border-[var(--color-border)]">
          <button
            type="button"
            onClick={() => setActiveSection('projects')}
            className={`px-4 py-3 text-label font-bold uppercase tracking-[0.12em] ${
              activeSection === 'projects' ? 'border-b-2 border-lime text-lime' : 'text-muted'
            }`}
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => setActiveSection('skills')}
            className={`px-4 py-3 text-label font-bold uppercase tracking-[0.12em] ${
              activeSection === 'skills' ? 'border-b-2 border-lime text-lime' : 'text-muted'
            }`}
          >
            Skills
          </button>
        </div>

        {activeSection === 'skills' ? (
          <SkillsManager />
        ) : (
          <>
            {formOpen ? (
              <ProjectForm
                project={null}
                onCancel={closeForm}
                onSaved={async () => {
                  closeForm()
                  setStatus('Project added.')
                  await loadProjects()
                }}
              />
            ) : (
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={openNewProject}
                  className="bg-lime px-5 py-3 text-label font-bold uppercase tracking-[0.12em] text-ink"
                >
                  Add project
                </button>
              </div>
            )}

            <section className="mt-8" aria-labelledby="projects-list-title">
              <h2 id="projects-list-title" className="text-label font-bold uppercase tracking-[0.14em] text-muted">
                Existing projects
              </h2>

              {loading ? (
                <p className="mt-4 border border-[var(--color-border)] p-5 text-muted">Loading projects…</p>
              ) : projects.length === 0 ? (
                <p className="mt-4 border border-[var(--color-border)] p-5 text-muted">No projects yet.</p>
              ) : (
                <div className="mt-4 grid gap-4">
                  {projects.map((project) => (
                    <article key={project.id} className="grid gap-5 border border-[var(--color-border)] p-4 md:grid-cols-[12rem_1fr_auto] md:items-center">
                      <div className="aspect-[4/3] overflow-hidden border border-[var(--color-border)] bg-[#17191a]">
                        {project.image ? (
                          <img src={project.image} alt="" className="h-full w-full object-cover" />
                        ) : (
                          <div className="grid h-full place-items-center text-detail text-muted">No image</div>
                        )}
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-semibold">{project.title}</h3>
                        <p className="mt-2 max-w-2xl text-sm leading-6 text-off-white/65">{project.description}</p>
                        <p className="mt-2 text-detail font-bold uppercase tracking-[0.10em] text-lime">
                          {project.status === 'published' ? 'Published' : 'Draft'}
                        </p>
                        {project.technologies.length > 0 ? (
                          <ul className="mt-3 flex flex-wrap gap-2" aria-label={`${project.title} technologies`}>
                            {project.technologies.map((technology) => (
                              <li
                                key={technology}
                                className="border border-[var(--color-border)] bg-[#17191a] px-2.5 py-1.5 text-detail font-semibold uppercase tracking-[0.1em] text-off-white/75"
                              >
                                {technology}
                              </li>
                            ))}
                          </ul>
                        ) : null}
                      </div>
                      <div className="flex gap-2 md:flex-col">
                        <a
                          href={`/admin/projects/${encodeURIComponent(project.id)}/edit`}
                          className="inline-flex min-w-20 items-center justify-center border border-[var(--color-border)] px-4 py-2 text-detail font-bold uppercase tracking-[0.10em] text-off-white transition-colors hover:border-lime hover:text-lime"
                        >
                          Edit
                        </a>
                        <button
                          type="button"
                          onClick={() => void handleDelete(project)}
                          className="inline-flex min-w-20 items-center justify-center border border-amber-300 px-4 py-2 text-detail font-bold uppercase tracking-[0.10em] text-amber-300 transition-colors hover:bg-amber-300 hover:text-ink"
                        >
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </main>
  )
}

interface ProjectEditorPageProps {
  projectId: string
}

function ProjectEditorPage({ projectId }: ProjectEditorPageProps) {
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getProjectById(projectId)
      .then((loadedProject) => {
        if (active) setProject(loadedProject)
      })
      .catch(() => {
        if (active) setError('Could not load this project.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [projectId])

  return (
    <main className="min-h-screen bg-ink px-4 py-6 text-off-white md:px-8 md:py-10">
      <div className="mx-auto max-w-[var(--container-wide)]">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-border)] pb-5">
          <div>
            <p className="text-label font-bold uppercase tracking-[0.14em] text-lime">Admin / Projects</p>
            <h1 className="mt-2 font-display text-heading font-bold">Edit project</h1>
          </div>
          <a
            href="/admin"
            className="border border-[var(--color-border)] px-4 py-3 text-label font-bold uppercase tracking-[0.12em]"
          >
            Back to dashboard
          </a>
        </header>

        {loading ? (
          <p className="mt-6 border border-[var(--color-border)] p-5 text-muted">Loading project…</p>
        ) : error ? (
          <p className="mt-6 border border-lime p-5" role="alert">{error}</p>
        ) : !project ? (
          <p className="mt-6 border border-[var(--color-border)] p-5 text-muted">Project not found.</p>
        ) : (
          <ProjectForm
            project={project}
            onCancel={() => window.location.assign('/admin')}
            onSaved={async () => window.location.assign('/admin')}
          />
        )}
      </div>
    </main>
  )
}

interface ProjectFormProps {
  project: Project | null
  onCancel: () => void
  onSaved: () => Promise<void>
}

function ProjectForm({ project, onCancel, onSaved }: ProjectFormProps) {
  const [form, setForm] = useState<ProjectFormData>(
    project
      ? {
          title: project.title,
          description: project.description,
          caseStudy: project.caseStudy,
          image: project.image,
          liveUrl: project.liveUrl,
          GitHubUrl: project.GitHubUrl,
          technologies: project.technologies,
          category: project.category ?? '',
          rating: project.rating ?? 0,
          scoreDesign: project.scoreDesign ?? 0,
          scoreMobile: project.scoreMobile ?? 0,
          scoreSpeed: project.scoreSpeed ?? 0,
          scoreContent: project.scoreContent ?? 0,
          scoreFunctionality: project.scoreFunctionality ?? 0,
          status: project.status,
        }
      : emptyProject,
  )
  const [technologies, setTechnologies] = useState(form.technologies.join(', '))
  const [preview, setPreview] = useState(project?.image ?? '')
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [uploadStatus, setUploadStatus] = useState('')

  useEffect(() => {
    return () => {
      if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    }
  }, [preview])

  const handleImage = async (file: File | undefined) => {
    if (!file) return
    setError('')
    setUploadStatus('')
    const validationError = validateImageFile(file)
    if (validationError) {
      setError(validationError)
      return
    }
    if (form.image && !window.confirm('Replace the existing project image?')) {
      return
    }

    const localPreview = preview.startsWith('blob:')
      ? preview
      : URL.createObjectURL(file)
    if (!preview.startsWith('blob:')) setPreview(localPreview)
    else setPreview(localPreview)
    setUploading(true)
    setProgress(0)

    try {
      const secureUrl = await uploadProjectImage(file, setProgress)
      setForm((current) => ({ ...current, image: secureUrl }))
      if (localPreview.startsWith('blob:')) URL.revokeObjectURL(localPreview)
      setPreview(secureUrl)
      setUploadStatus('Image uploaded successfully.')
    } catch (uploadError) {
      if (localPreview.startsWith('blob:')) URL.revokeObjectURL(localPreview)
      setPreview(form.image)
      setError(uploadError instanceof Error ? uploadError.message : 'Image upload failed.')
    } finally {
      setUploading(false)
    }
  }

  const removeImage = () => {
    if (!window.confirm('Remove the current project image?')) return
    if (preview.startsWith('blob:')) URL.revokeObjectURL(preview)
    setPreview('')
    setForm((current) => ({ ...current, image: '' }))
    setUploadStatus('Image removed.')
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')

    const nextProject: ProjectFormData = {
      ...form,
      rating: weightedRating(form),
      technologies: technologies
        .split(',')
        .map((technology) => technology.trim())
        .filter(Boolean),
    }

    const validationError = validateProject(nextProject)
    if (validationError) {
      setError(validationError)
      return
    }
    if (uploading) {
      setError('Wait for the image upload to finish.')
      return
    }

    setSubmitting(true)
    try {
      if (project) {
        await updateProject(project.id, nextProject)
      } else {
        await createProject(nextProject)
      }
      await onSaved()
    } catch {
      setError('The project could not be saved.')
    } finally {
      setSubmitting(false)
    }
  }

  const updateField = (field: keyof ProjectFormData, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="mt-6 border border-[var(--color-border)] p-5 md:p-6">
      <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
        <h2 className="font-display text-xl font-semibold">{project ? 'Edit project' : 'Add project'}</h2>
        <button type="button" onClick={onCancel} className="text-detail font-bold uppercase tracking-[0.12em] text-muted">
          Cancel
        </button>
      </div>

      {error ? <p className="mt-4 border border-lime px-4 py-3 text-sm" role="alert">{error}</p> : null}

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {[
          ['title', 'Title', 'text'],
          ['category', 'Category', 'text'],
          ['liveUrl', 'Live URL', 'url'],
          ['GitHubUrl', 'GitHub URL', 'url'],
        ].map(([field, label, type]) => (
          <label key={field} className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
            {label}
            <input
              type={type}
              value={form[field as keyof ProjectFormData] as string}
              onChange={(event) => updateField(field as keyof ProjectFormData, event.target.value)}
              required={field === 'title'}
              className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
            />
          </label>
        ))}

        <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
          Technologies
          <input
            type="text"
            value={technologies}
            onChange={(event) => setTechnologies(event.target.value)}
            placeholder="React, TypeScript, Tailwind CSS"
            className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
          />
        </label>

        <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
          Status
          <select
            value={form.status}
            onChange={(event) =>
              setForm((current) => ({
                ...current,
                status: event.target.value as 'draft' | 'published',
              }))
            }
            className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
          >
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </label>

        <fieldset className="grid gap-4 border border-[var(--color-border)] p-4 lg:col-span-2">
          <legend className="px-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
            Scores 0-10 (the rating is their weighted average)
          </legend>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {SCORE_WEIGHTS.map(([field, weight]) => (
              <label key={String(field)} className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
                {String(field).replace('score', '')} ({Math.round(weight * 100)}%)
                <input
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  value={String(form[field] ?? 0)}
                  onChange={(event) =>
                    setForm((current) => ({ ...current, [field]: Number(event.target.value) }))
                  }
                  className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
                />
              </label>
            ))}
          </div>
          <p className="text-detail font-bold uppercase tracking-[0.12em] text-lime">
            Rating: {weightedRating(form).toFixed(1)} / 10
          </p>
        </fieldset>

        <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted lg:col-span-2">
          Description
          <textarea
            value={form.description}
            onChange={(event) => updateField('description', event.target.value)}
            required
            rows={3}
            className="resize-y border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
          />
        </label>

        <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted lg:col-span-2">
          Case Study
          <span className="max-w-3xl text-detail font-normal normal-case leading-5 tracking-normal text-muted">
            Optional detailed project reflection: describe its purpose and goals, your role, key implementation choices, challenges, notable features, or what you learned. Include only the parts that apply.
          </span>
          <textarea
            value={form.caseStudy}
            onChange={(event) => updateField('caseStudy', event.target.value)}
            rows={5}
            className="resize-y border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
          />
        </label>

        <label className="grid gap-3 text-label font-bold uppercase tracking-[0.10em] text-muted lg:col-span-2">
          Project image
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => void handleImage(event.target.files?.[0])}
            className="block w-full border border-[var(--color-border)] text-sm text-off-white file:mr-4 file:border-0 file:bg-lime file:px-4 file:py-3 file:text-label file:font-bold file:uppercase file:tracking-[0.10em] file:text-ink"
          />
          {preview ? (
            <img src={preview} alt="Selected project preview" className="aspect-video w-full max-w-xl border border-[var(--color-border)] object-cover" />
          ) : null}
          <div className="flex flex-wrap gap-3">
            {preview ? (
              <button
                type="button"
                onClick={removeImage}
                disabled={uploading}
                className="border border-[var(--color-border)] px-4 py-2 text-detail font-bold uppercase tracking-[0.10em] text-off-white hover:border-lime hover:text-lime disabled:opacity-50"
              >
                Remove image
              </button>
            ) : null}
          </div>
          {uploading ? (
            <p className="text-detail normal-case tracking-normal text-lime">Uploading… {progress}%</p>
          ) : null}
          {uploadStatus ? (
            <p className="text-detail normal-case tracking-normal text-lime">{uploadStatus}</p>
          ) : null}
        </label>
      </div>

      <button
        type="submit"
        disabled={submitting || uploading}
        className="mt-6 bg-lime px-5 py-3 text-label font-bold uppercase tracking-[0.12em] text-ink disabled:cursor-not-allowed disabled:opacity-60"
      >
        {submitting ? 'Saving…' : project ? 'Save changes' : 'Add project'}
      </button>
    </form>
  )
}

export default AdminPage
