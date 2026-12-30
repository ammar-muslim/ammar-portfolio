import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  serverTimestamp,
  where,
  query,
  setDoc,
  getDoc,
  Timestamp,
} from 'firebase/firestore'
import { db } from '../firebase/firebase'
import type { Project, ProjectFormData } from '../types/project'

const projectsCollection = collection(db, 'projects')

export function validateProject(project: ProjectFormData): string | null {
  if (!project.title.trim()) return 'Title is required.'
  if (!project.description.trim()) return 'Description is required.'
  if (typeof project.caseStudy !== 'string') return 'Case study must be text.'
  if (typeof project.image !== 'string') return 'Image must be text.'
  if (typeof project.liveUrl !== 'string') return 'Live URL must be text.'
  if (typeof project.GitHubUrl !== 'string') return 'GitHub URL must be text.'
  if (!Array.isArray(project.technologies)) return 'Technologies must be a list.'
  if (!project.technologies.every((technology) => typeof technology === 'string')) {
    return 'Every technology must be text.'
  }
  if (project.status !== 'draft' && project.status !== 'published') {
    return 'Status must be draft or published.'
  }
  if (project.category !== undefined && typeof project.category !== 'string') {
    return 'Category must be text.'
  }
  if (
    project.rating !== undefined &&
    (typeof project.rating !== 'number' ||
      !Number.isInteger(project.rating) ||
      project.rating < 0 ||
      project.rating > 5)
  ) {
    return 'Rating must be a whole number from 0 to 5.'
  }
  return null
}

export async function getProjects(): Promise<Project[]> {
  const snapshot = await getDocs(projectsCollection)

  return sortProjectsNewestFirst(
    snapshot.docs.map((projectDoc) => normalizeProject(projectDoc.id, projectDoc.data())),
  )
}

export async function getProjectById(id: string): Promise<Project | null> {
  const projectSnapshot = await getDoc(doc(db, 'projects', id))
  return projectSnapshot.exists()
    ? normalizeProject(projectSnapshot.id, projectSnapshot.data())
    : null
}

export async function getPublishedProjects(): Promise<Project[]> {
  const publishedQuery = query(projectsCollection, where('status', '==', 'published'))
  const snapshot = await getDocs(publishedQuery)

  return sortProjectsNewestFirst(
    snapshot.docs.map((projectDoc) => normalizeProject(projectDoc.id, projectDoc.data())),
  )
}

// Highest rated first; equal ratings fall back to newest first.
export function sortProjectsNewestFirst(projects: Project[]): Project[] {
  return [...projects].sort((first, second) => {
    const ratingDifference = (second.rating ?? 0) - (first.rating ?? 0)
    if (ratingDifference !== 0) return ratingDifference
    const firstCreatedAt = first.createdAt?.toMillis() ?? 0
    const secondCreatedAt = second.createdAt?.toMillis() ?? 0
    return secondCreatedAt - firstCreatedAt
  })
}

export function getProjectSlug(project: Project): string {
  const titleSlug = project.title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  return `${titleSlug || 'project'}-${project.id}`
}

function normalizeProject(id: string, data: Record<string, unknown>): Project {
  const description =
    typeof data.description === 'string'
      ? data.description
      : typeof data['description '] === 'string'
        ? data['description '] as string
        : ''
  const GitHubUrl =
    typeof data.GitHubUrl === 'string'
      ? data.GitHubUrl
      : typeof data.githubUrl === 'string'
        ? data.githubUrl
        : ''

  return {
    id,
    createdAt: data.createdAt instanceof Timestamp ? data.createdAt : undefined,
    title: typeof data.title === 'string' ? data.title : '',
    description,
    caseStudy: typeof data.caseStudy === 'string' ? data.caseStudy : '',
    image: typeof data.image === 'string' ? data.image : '',
    liveUrl: typeof data.liveUrl === 'string' ? data.liveUrl : '',
    GitHubUrl,
    technologies: Array.isArray(data.technologies)
      ? data.technologies.filter((technology): technology is string => typeof technology === 'string')
      : [],
    category: typeof data.category === 'string' ? data.category : '',
    rating: typeof data.rating === 'number' ? data.rating : 0,
    status: data.status === 'published' ? 'published' : 'draft',
  }
}

export async function createProject(project: ProjectFormData): Promise<void> {
  const projectRef = await addDoc(projectsCollection, {
    ...project,
    createdAt: serverTimestamp(),
  })
  const saved = await getDoc(projectRef)
  if (!saved.exists() || saved.data().image !== project.image) {
    throw new Error('The project was saved but its image could not be verified.')
  }
}

export async function updateProject(
  id: string,
  project: ProjectFormData,
): Promise<void> {
  const projectRef = doc(db, 'projects', id)
  const existing = await getDoc(projectRef)
  const createdAt = existing.data()?.createdAt
  await setDoc(projectRef, {
    ...project,
    ...(createdAt instanceof Timestamp ? { createdAt } : {}),
  })
  const saved = await getDoc(projectRef)
  const savedData = saved.data()
  if (!saved.exists() || savedData?.image !== project.image) {
    throw new Error('The project was saved but its image could not be verified.')
  }
}

export async function removeProject(id: string): Promise<void> {
  await deleteDoc(doc(db, 'projects', id))
}
