import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  setDoc,
} from 'firebase/firestore'
import { db } from '../firebase/firebase'
import type { Skill, SkillLevel } from '../types/skill'

const skillsCollection = collection(db, 'skills')
export const skillLevels: readonly SkillLevel[] = ['Familiar', 'Proficient', 'Advanced']

function normalizeSkillLevel(value: unknown): SkillLevel | undefined {
  return typeof value === 'string' && skillLevels.includes(value as SkillLevel)
    ? value as SkillLevel
    : undefined
}

export async function getSkills(): Promise<Skill[]> {
  let snapshot
  try {
    snapshot = await getDocs(skillsCollection)
  } catch (error) {
    if (
      typeof error === 'object' &&
      error !== null &&
      'code' in error &&
      error.code === 'permission-denied'
    ) {
      throw new Error('Firestore denied read access to the skills collection. Check the deployed Firestore rules.')
    }
    throw error
  }

  return snapshot.docs.map((skillDoc) => {
    const data = skillDoc.data()

    if (
      typeof data.title !== 'string' ||
      typeof data.percentage !== 'number' ||
      !Number.isInteger(data.percentage) ||
      data.percentage < 0 ||
      data.percentage > 100
    ) {
      throw new Error(
        `Skill document "${skillDoc.id}" must contain a string title and an integer percentage from 0 to 100.`,
      )
    }

    return {
      id: skillDoc.id,
      title: data.title,
      percentage: data.percentage,
      level: normalizeSkillLevel(data.level),
    }
  })
}

export function validateSkill(
  title: string,
  percentage: number,
  level: SkillLevel | '',
): string | null {
  if (!title.trim()) return 'Skill title is required.'
  if (!Number.isInteger(percentage)) return 'Percentage must be a whole number.'
  if (percentage < 0 || percentage > 100) return 'Percentage must be between 0 and 100.'
  if (!skillLevels.includes(level as SkillLevel)) return 'Select Familiar, Proficient, or Advanced.'
  return null
}

export async function createSkill(
  title: string,
  percentage: number,
  level: SkillLevel,
): Promise<void> {
  await addDoc(skillsCollection, { title: title.trim(), percentage, level })
}

export async function updateSkill(
  id: string,
  title: string,
  percentage: number,
  level: SkillLevel,
): Promise<void> {
  await setDoc(doc(db, 'skills', id), { title: title.trim(), percentage, level })
}

export async function removeSkill(id: string): Promise<void> {
  await deleteDoc(doc(db, 'skills', id))
}
