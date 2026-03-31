'use client'
import { useState, useEffect } from 'react'
import { getSettings, saveSettings } from '@/lib/storage'

export function useTheme() {
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')

  useEffect(() => {
    setTheme(getSettings().theme)
  }, [])

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    saveSettings({ theme })
  }, [theme])

  const toggle = () => setTheme(t => t === 'dark' ? 'light' : 'dark')
  return { theme, toggle }
}
