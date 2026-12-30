import type { ProjectSort } from '../services/projects'

interface ProjectFiltersProps {
  categories: string[]
  category: string
  onCategory: (value: string) => void
  sort: ProjectSort
  onSort: (value: ProjectSort) => void
}

function ProjectFilters({ categories, category, onCategory, sort, onSort }: ProjectFiltersProps) {
  if (categories.length < 2) return null

  return (
    <div className="mt-8 flex flex-col gap-4 border border-[var(--color-border)] p-4 md:flex-row md:items-center md:justify-between">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter projects by category">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onCategory(item)}
            aria-pressed={category === item}
            className={`px-3 py-2 text-detail font-bold uppercase tracking-[0.12em] transition-colors ${
              category === item
                ? 'bg-lime text-ink'
                : 'border border-[var(--color-border)] text-off-white/70 hover:border-lime hover:text-lime'
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <label className="flex items-center gap-3 text-detail font-bold uppercase tracking-[0.12em] text-muted">
        Sort
        <select
          value={sort}
          onChange={(event) => onSort(event.target.value as ProjectSort)}
          className="border border-[var(--color-border)] bg-ink px-3 py-2 text-detail font-bold uppercase tracking-[0.12em] text-off-white outline-none focus:border-lime"
        >
          <option value="rating">Top rated</option>
          <option value="newest">Newest</option>
        </select>
      </label>
    </div>
  )
}

export default ProjectFilters
