import { createContext, useContext } from 'react'

export const AuthContext = createContext(null)

// Mengambil sesi dan operasi autentikasi dari konteks yang disediakan AuthProvider.
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth harus berada di dalam AuthProvider.')
  return context
}
