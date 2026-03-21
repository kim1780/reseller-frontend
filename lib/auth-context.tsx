'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

// ✅ เพิ่ม shopId ที่หายไป — สำคัญมาก! ทุกหน้าใช้ user.shopId
export interface User {
  id: number
  name: string
  email: string
  role: string
  status: string
  phone?: string
  address?: string
  shopName?: string
  shopSlug?: string
  shopId?: number   // ✅ เพิ่มตรงนี้
}

interface AuthContextType {
  user: User | null
  logout: () => void
  isLoading: boolean
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    try {
      const savedUser = localStorage.getItem('currentUser')
      if (savedUser) {
        const parsed = JSON.parse(savedUser)
        console.log('[AuthProvider] User loaded from localStorage:', parsed.role)
        setUser(parsed)
      } else {
        console.log('[AuthProvider] No user found in localStorage')
      }
    } catch (e) {
      console.error('[AuthProvider] Failed to parse user:', e)
      localStorage.removeItem('currentUser')
    } finally {
      console.log('[AuthProvider] Initialization complete, setting isLoading to false')
      setIsLoading(false)
    }
  }, [])

  const logout = () => {
    setUser(null)
    localStorage.removeItem('currentUser')
    window.location.href = '/'
  }

  return (
    <AuthContext.Provider value={{ user, logout, isLoading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}