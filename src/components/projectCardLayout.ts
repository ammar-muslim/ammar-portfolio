export type ProjectCardSize = 'featured' | 'small' | 'medium' | 'wide'

export const projectCardLayout: ProjectCardSize[] = [
  'featured',
  'small',
  'medium',
  'wide',
  'small',
  'wide',
]

export const projectCardSizes: Record<ProjectCardSize, { card: string; visual: string }> = {
  featured: { card: 'lg:col-span-8', visual: 'aspect-video' },
  small: { card: 'lg:col-span-4', visual: 'aspect-video' },
  medium: { card: 'lg:col-span-5', visual: 'aspect-video' },
  wide: { card: 'lg:col-span-7', visual: 'aspect-video' },
}
