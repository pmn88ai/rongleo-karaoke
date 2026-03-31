'use client'
import { useState, useCallback } from 'react'
import { syncAll } from '@/lib/sync'
import { getSettings } from '@/lib/storage'
import type { SyncStatus } from '@/types'

export function useSync(onComplete?: () => void) {
  const [status, setStatus] = useState<SyncStatus>('idle')
  const [lastSynced, setLastSynced] = useState<string | undefined>(
    () => getSettings().last_synced_at
  )

  const trigger = useCallback(async () => {
    setStatus('syncing')
    try {
      const result = await syncAll()
      setStatus(result.errors > 0 ? 'error' : 'success')
      setLastSynced(new Date().toISOString())
      onComplete?.()
      setTimeout(() => setStatus('idle'), 3000)
    } catch {
      setStatus('error')
      setTimeout(() => setStatus('idle'), 4000)
    }
  }, [onComplete])

  return { status, lastSynced, trigger }
}
