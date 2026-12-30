import type { Timestamp } from 'firebase/firestore'

export interface Project {
  id: string
  createdAt?: Timestamp
  title: string
  description: string
  caseStudy: string
  image: string
  liveUrl: string
  GitHubUrl: string
  technologies: string[]
  category?: string
  rating?: number
  scoreDesign?: number
  scoreMobile?: number
  scoreSpeed?: number
  scoreContent?: number
  scoreFunctionality?: number
  status: 'draft' | 'published'
}

export type ProjectFormData = Omit<Project, 'id' | 'createdAt'>
