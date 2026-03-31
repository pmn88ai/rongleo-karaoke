'use client'
import { useState, useEffect, useCallback } from 'react'
import { getSongs, saveSong, deleteSong, markSung as markSungLocal } from '@/lib/storage'
import type { Song } from '@/types'

export function useSongs() {
  const [songs, setSongs] = useState<Song[]>([])
  const [loading, setLoading] = useState(true)

  const reload = useCallback(() => {
    setSongs(getSongs())
    setLoading(false)
  }, [])

  useEffect(() => {
    reload()
    // Re-sync after visibility change (sync may have pulled new data)
    const handler = () => { if (document.visibilityState === 'visible') reload() }
    document.addEventListener('visibilitychange', handler)
    return () => document.removeEventListener('visibilitychange', handler)
  }, [reload])

  const upsert = useCallback((song: Song) => {
    const updated = saveSong(song)
    setSongs(getSongs())
    return updated
  }, [])

  const remove = useCallback((id: string) => {
    deleteSong(id)
    setSongs(getSongs())
  }, [])

  const markSung = useCallback((id: string) => {
    markSungLocal(id)
    setSongs(getSongs())
  }, [])

  return { songs, loading, reload, upsert, remove, markSung }
}
