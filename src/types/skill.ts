export type SkillLevel = 'Familiar' | 'Proficient' | 'Advanced'

export interface Skill {
  id: string
  title: string
  percentage: number
  level?: SkillLevel
}
