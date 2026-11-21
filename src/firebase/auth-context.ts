import { createContext, useContext } from 'react'
import type { User } from 'firebase/auth'

export interface AuthContextValue {
  user: User | null
  loading: boolean
  isAdministrator: boolean
}

export const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
  isAdministrator: false,
})

export function useAuth() {
  return useContext(AuthContext)
}
