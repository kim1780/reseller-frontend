'use client'

import { useState, useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { AdminSidebar } from '@/components/admin-sidebar'
import { cn } from '@/lib/utils'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)

  useEffect(() => {
    if (isLoading) return
    
    // ✅ Log เพื่อเช็คความผิดพลาดตอน Refresh
    console.log('[Layout Admin] Guard Check:', { 
      hasUser: !!user, 
      role: user?.role, 
      isLoading 
    })

    if (!user) {
      console.warn('[Layout Admin] No user found, redirecting to login...')
      window.location.href = '/'
      return
    }

    if (user.role?.toLowerCase() !== 'admin') {
      console.warn('[Layout Admin] User is not admin, role:', user.role)
      window.location.href = '/'
    }
  }, [user, isLoading])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || user.role?.toLowerCase() !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-background text-foreground transition-colors duration-300">
      <AdminSidebar collapsed={isSidebarCollapsed} setCollapsed={setIsSidebarCollapsed} />
      <main className={cn(
        "min-h-screen transition-all duration-300",
        isSidebarCollapsed ? "lg:ml-20" : "lg:ml-72"
      )}>
        <div className="p-6 lg:p-10 pt-20 lg:pt-10 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  )
}