'use client'

import { useTheme } from 'next-themes'
import { useEffect, useState } from 'react'
import { Sun, Moon } from 'lucide-react'

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  if (!mounted) return null

  return (
    <button
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
      className="fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full shadow-lg flex items-center justify-center transition-all
        bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700
        hover:scale-110"
      title="เปลี่ยนธีม"
    >
      {theme === 'dark'
        ? <Sun  className="w-5 h-5 text-amber-400" />
        : <Moon className="w-5 h-5 text-indigo-500" />}
    </button>
  )
}