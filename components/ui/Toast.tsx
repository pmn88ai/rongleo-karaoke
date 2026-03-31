'use client'
import { useState, useCallback, useEffect } from 'react'

interface ToastItem { id: number; message: string; type?: 'success' | 'error' | 'info' }

let globalToast: ((msg: string, type?: ToastItem['type']) => void) | null = null

export function useToast() {
  return useCallback((message: string, type: ToastItem['type'] = 'success') => {
    globalToast?.(message, type)
  }, [])
}

export function ToastProvider() {
  const [toasts, setToasts] = useState<ToastItem[]>([])

  useEffect(() => {
    globalToast = (message, type = 'success') => {
      const id = Date.now()
      setToasts(prev => [...prev, { id, message, type }])
      setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 2500)
    }
    return () => { globalToast = null }
  }, [])

  const colors = { success: 'var(--green)', error: 'var(--accent2)', info: 'var(--accent)' }

  return (
    <div style={{ position: 'fixed', bottom: 90, left: '50%', transform: 'translateX(-50%)', zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 6, alignItems: 'center', pointerEvents: 'none' }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: colors[t.type || 'success'],
          color: t.type === 'error' ? '#fff' : '#000',
          padding: '9px 18px',
          borderRadius: 20,
          fontSize: 13,
          fontWeight: 600,
          whiteSpace: 'nowrap',
          boxShadow: '0 4px 16px rgba(0,0,0,0.3)',
        }}>
          {t.message}
        </div>
      ))}
    </div>
  )
}
