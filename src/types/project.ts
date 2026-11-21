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
  status: 'draft' | 'published'
}

export type ProjectFormData = Omit<Project, 'id' | 'createdAt'>
