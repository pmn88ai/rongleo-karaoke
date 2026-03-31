import { createClient } from './supabase'
import { APP_ID } from './constants'
import {
  getUnsyncedSongs, markSongsAsSynced,
  mergeServerSongs, mergeServerPlaylists,
  saveSettings,
} from './storage'

let syncInProgress = false

export async function pushUnsynced(): Promise<{ pushed: number; errors: number }> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { pushed: 0, errors: 0 }

  const unsynced = getUnsyncedSongs()
  if (!unsynced.length) return { pushed: 0, errors: 0 }

  let pushed = 0, errors = 0
  const batchSize = 20
  for (let i = 0; i < unsynced.length; i += batchSize) {
    const batch = unsynced.slice(i, i + batchSize).map(s => {
      // Strip local-only fields; ensure both user_id and app_id are present
      const { is_synced, ...rest } = s as any
      return { ...rest, user_id: user.id, app_id: APP_ID }
    })
    const { error } = await supabase.from('songs').upsert(batch, { onConflict: 'id' })
    if (error) { errors += batch.length; continue }
    markSongsAsSynced(batch.map(s => s.id))
    pushed += batch.length
  }
  return { pushed, errors }
}

export async function pullFromServer(): Promise<void> {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return

  // BOTH user_id and app_id — missing either is a bug
  const [{ data: songs }, { data: playlists }] = await Promise.all([
    supabase.from('songs')
      .select('*')
      .eq('user_id', user.id)
      .eq('app_id', APP_ID),
    supabase.from('playlists')
      .select('*')
      .eq('user_id', user.id)
      .eq('app_id', APP_ID),
  ])

  if (songs) mergeServerSongs(songs)
  if (playlists) mergeServerPlaylists(playlists)
}

export async function syncAll(): Promise<{ pushed: number; errors: number }> {
  if (syncInProgress) return { pushed: 0, errors: 0 }
  syncInProgress = true
  try {
    await pullFromServer()
    const result = await pushUnsynced()
    saveSettings({ last_synced_at: new Date().toISOString() })
    return result
  } finally {
    syncInProgress = false
  }
}

export function setupAutoSync() {
  if (typeof window === 'undefined') return

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') syncAll()
  })

  window.addEventListener('beforeunload', () => {
    const supabase = createClient()
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) pushUnsynced()
    })
  })
}
