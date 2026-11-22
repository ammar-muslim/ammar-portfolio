import { useEffect, useState, type FormEvent } from 'react'
import {
  createSkill,
  getSkills,
  removeSkill,
  updateSkill,
  validateSkill,
} from '../services/skills'
import { skillLevels } from '../services/skills'
import type { Skill, SkillLevel } from '../types/skill'

function SkillsManager() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [editing, setEditing] = useState<Skill | null>(null)
  const [title, setTitle] = useState('')
  const [percentage, setPercentage] = useState('80')
  const [level, setLevel] = useState<SkillLevel | ''>('Familiar')
  const [submitting, setSubmitting] = useState(false)

  const loadSkills = async () => {
    setLoading(true)
    setError('')
    try {
      setSkills(await getSkills())
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Skills could not be loaded.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    getSkills()
      .then(setSkills)
      .catch((loadError: unknown) =>
        setError(loadError instanceof Error ? loadError.message : 'Skills could not be loaded.'),
      )
      .finally(() => setLoading(false))
  }, [])

  const resetForm = () => {
    setEditing(null)
    setTitle('')
    setPercentage('80')
    setLevel('Familiar')
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault()
    setError('')
    setStatus('')

    const numericPercentage = Number(percentage)
    const validationError = validateSkill(title, numericPercentage, level)
    if (validationError) {
      setError(validationError)
      return
    }
    const normalizedTitle = title.trim().toLowerCase()
    const duplicate = skills.find(
      (skill) =>
        skill.title.trim().toLowerCase() === normalizedTitle &&
        skill.id !== editing?.id,
    )
    if (duplicate) {
      setError('A skill with this title already exists.')
      return
    }

    setSubmitting(true)
    try {
      if (editing) {
        await updateSkill(editing.id, title, numericPercentage, level as SkillLevel)
        setStatus('Skill updated.')
      } else {
        await createSkill(title, numericPercentage, level as SkillLevel)
        setStatus('Skill added.')
      }
      resetForm()
      await loadSkills()
    } catch {
      setError('The skill could not be saved.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleEdit = (skill: Skill) => {
    setEditing(skill)
    setTitle(skill.title)
    setPercentage(String(skill.percentage))
    setLevel(skill.level ?? 'Familiar')
    setStatus('')
    setError('')
  }

  const handleDelete = async (skill: Skill) => {
    if (!window.confirm(`Delete "${skill.title}"?`)) return
    setError('')
    setStatus('')
    try {
      await removeSkill(skill.id)
      setStatus('Skill deleted.')
      if (editing?.id === skill.id) resetForm()
      await loadSkills()
    } catch {
      setError('The skill could not be deleted.')
    }
  }

  return (
    <section className="mt-8" aria-labelledby="skills-manager-title">
      <h2 id="skills-manager-title" className="text-label font-bold uppercase tracking-[0.14em] text-muted">
        Skills
      </h2>

      {status ? <p className="mt-4 border border-lime px-4 py-3 text-sm" role="status">{status}</p> : null}
      {error ? <p className="mt-4 border border-lime px-4 py-3 text-sm" role="alert">{error}</p> : null}

      <form onSubmit={(event) => void handleSubmit(event)} className="mt-4 grid gap-4 border border-[var(--color-border)] p-5 md:grid-cols-[1fr_10rem_12rem_auto] md:items-end">
        <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
          Skill title
          <input
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            required
            className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
          />
        </label>
        <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
          Percentage
          <input
            type="number"
            min="0"
            max="100"
            step="1"
            value={percentage}
            onChange={(event) => setPercentage(event.target.value)}
            required
            className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
          />
        </label>
        <label className="grid gap-2 text-label font-bold uppercase tracking-[0.10em] text-muted">
          Level
          <select
            value={level}
            onChange={(event) => setLevel(event.target.value as SkillLevel | '')}
            required
            className="border border-[var(--color-border)] bg-ink px-4 py-3 text-body text-off-white outline-none focus:border-lime"
          >
            {skillLevels.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting}
            className="bg-lime px-5 py-3 text-label font-bold uppercase tracking-[0.12em] text-ink disabled:opacity-50"
          >
            {submitting ? 'Saving…' : editing ? 'Save skill' : 'Add skill'}
          </button>
          {editing ? (
            <button type="button" onClick={resetForm} className="border border-[var(--color-border)] px-4 py-3 text-label uppercase tracking-[0.10em]">
              Cancel
            </button>
          ) : null}
        </div>
      </form>

      {loading ? (
        <p className="mt-4 border border-[var(--color-border)] p-5 text-muted">Loading skills…</p>
      ) : skills.length === 0 ? (
        <p className="mt-4 border border-[var(--color-border)] p-5 text-muted">No skills yet.</p>
      ) : (
        <div className="mt-4 grid gap-3">
          {skills.map((skill) => (
            <article key={skill.id} className="flex flex-wrap items-center justify-between gap-4 border border-[var(--color-border)] p-4">
              <div>
                <h3 className="font-display text-lg font-semibold">{skill.title}</h3>
                <p className="mt-1 text-detail uppercase tracking-[0.10em] text-muted">
                  {skill.level ?? 'Level not set'}
                </p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => handleEdit(skill)} className="border border-[var(--color-border)] px-4 py-2 text-detail font-bold uppercase tracking-[0.10em] hover:border-lime hover:text-lime">
                  Edit
                </button>
                <button type="button" onClick={() => void handleDelete(skill)} className="border border-[var(--color-border)] px-4 py-2 text-detail font-bold uppercase tracking-[0.10em] hover:border-lime hover:text-lime">
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

export default SkillsManager
