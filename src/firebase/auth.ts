import {
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth'
import { auth } from './firebase'

export const ADMIN_UID = import.meta.env.VITE_ADMIN_UID as string

export function isAdministrator(user: User | null): boolean {
  return Boolean(user && ADMIN_UID && user.uid === ADMIN_UID)
}

export function signInWithGoogle() {
  return signInWithPopup(auth, new GoogleAuthProvider())
}

export function signInWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password)
}

export function signOutAdministrator() {
  return signOut(auth)
}
