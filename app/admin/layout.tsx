'use client'

import { useEffect } from 'react'
import { useAuth } from '@/lib/auth-context'
import { AdminSidebar } from '@/components/admin-sidebar'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return
    // ✅ เปลี่ยนจาก router.push → window.location.href
    if (!user || user.role?.toLowerCase() !== 'admin') {
      window.location.href = '/'
    }
  }, [user, isLoading])

  useEffect(() => {
  if (isLoading) return
  console.log('🔐 Guard check — user:', user, 'role:', user?.role)
  if (!user || user.role?.toLowerCase() !== 'admin') {
    console.log('🚫 ไม่ผ่าน Guard → redirect')
    window.location.href = '/'
  }
}, [user, isLoading])

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-8 h-8 border-4 border-sky-500 border-t-transparent rounded-full animate-spin" />
      </div>
    )
  }

  if (!user || user.role?.toLowerCase() !== 'admin') {
    return null
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-sky-50/30">
      <AdminSidebar />
      <main className="lg:ml-72 min-h-screen">
        <div className="p-6 lg:p-10 pt-20 lg:pt-10 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  )
}