import type { Song, Playlist, PlaylistSong, AppSettings, ExportData } from '@/types'
import { APP_ID } from './constants'

const KEYS = {
  SONGS: 'rnl_songs_v2',
  PLAYLISTS: 'rnl_playlists_v2',
  PLAYLIST_SONGS: 'rnl_playlist_songs_v2',
  SETTINGS: 'rnl_settings_v2',
} as const

function read<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback
  try {
    const raw = localStorage.getItem(key)
    return raw ? JSON.parse(raw) : fallback
  } catch {
    return fallback
  }
}

function write(key: string, value: unknown) {
  if (typeof window === 'undefined') return
  localStorage.setItem(key, JSON.stringify(value))
}

// ── SONGS ──────────────────────────────────────────────────────────────────

export function getSongs(): Song[] {
  // Filter by APP_ID — local storage may contain songs from other apps
  return read<Song[]>(KEYS.SONGS, []).filter(s => (s.app_id ?? APP_ID) === APP_ID)
}

export function getSong(id: string): Song | undefined {
  return getSongs().find(s => s.id === id)
}

export function saveSong(song: Song) {
  // Always stamp app_id — if app_id is missing, consider it a bug
  const stamped: Song = { ...song, app_id: APP_ID, updated_at: new Date().toISOString(), is_synced: false }
  const all = read<Song[]>(KEYS.SONGS, [])
  const idx = all.findIndex(s => s.id === stamped.id)
  if (idx >= 0) all[idx] = stamped
  else all.push(stamped)
  write(KEYS.SONGS, all)
  return stamped
}

export function deleteSong(id: string) {
  const all = read<Song[]>(KEYS.SONGS, []).filter(s => s.id !== id)
  write(KEYS.SONGS, all)
  const ps = getPlaylistSongs().filter(ps => ps.song_id !== id)
  write(KEYS.PLAYLIST_SONGS, ps)
}

export function markSung(id: string): Song | undefined {
  const song = getSong(id)
  if (!song) return
  return saveSong({
    ...song,
    last_sung_at: new Date().toISOString(),
    sing_count: (song.sing_count || 0) + 1,
  })
}

// ── PLAYLISTS ──────────────────────────────────────────────────────────────

export function getPlaylists(): Playlist[] {
  return read<Playlist[]>(KEYS.PLAYLISTS, []).filter(p => (p.app_id ?? APP_ID) === APP_ID)
}

export function savePlaylist(pl: Playlist) {
  const stamped: Playlist = { ...pl, app_id: APP_ID, updated_at: new Date().toISOString(), is_synced: false }
  const all = read<Playlist[]>(KEYS.PLAYLISTS, [])
  const idx = all.findIndex(p => p.id === stamped.id)
  if (idx >= 0) all[idx] = stamped
  else all.push(stamped)
  write(KEYS.PLAYLISTS, all)
  return stamped
}

export function deletePlaylist(id: string) {
  const all = read<Playlist[]>(KEYS.PLAYLISTS, []).filter(p => p.id !== id)
  write(KEYS.PLAYLISTS, all)
  write(KEYS.PLAYLIST_SONGS, getPlaylistSongs().filter(ps => ps.playlist_id !== id))
}

// ── PLAYLIST SONGS ─────────────────────────────────────────────────────────

export function getPlaylistSongs(): PlaylistSong[] {
  return read<PlaylistSong[]>(KEYS.PLAYLIST_SONGS, [])
}

export function addSongToPlaylist(playlistId: string, songId: string) {
  const ps = getPlaylistSongs()
  if (ps.find(p => p.playlist_id === playlistId && p.song_id === songId)) return
  const maxPos = ps.filter(p => p.playlist_id === playlistId).reduce((m, p) => Math.max(m, p.position), -1)
  ps.push({ id: crypto.randomUUID(), playlist_id: playlistId, song_id: songId, position: maxPos + 1 })
  write(KEYS.PLAYLIST_SONGS, ps)
}

export function removeSongFromPlaylist(playlistId: string, songId: string) {
  write(KEYS.PLAYLIST_SONGS, getPlaylistSongs().filter(
    p => !(p.playlist_id === playlistId && p.song_id === songId)
  ))
}

export function getPlaylistSongIds(playlistId: string): string[] {
  return getPlaylistSongs()
    .filter(p => p.playlist_id === playlistId)
    .sort((a, b) => a.position - b.position)
    .map(p => p.song_id)
}

// ── SETTINGS ──────────────────────────────────────────────────────────────

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'dark',
  ai: {
    autofill_prompt: `Bài hát: "{title}"
Trả về JSON thuần (không markdown, không giải thích):
{"title":"","artist":"","composer":"","genre":"","moods":[],"difficulty":3,"key_transpose":0,"signature_lyrics":[],"voice_range":""}
Quy tắc: moods chỉ từ [buon,chill,to_tinh,quay,nhau], difficulty 1-5 (1=dễ, 5=khó), key_transpose số nguyên -3 đến +3, voice_range là thap/trung/cao, signature_lyrics là mảng 1-2 câu đặc trưng nhất.`,
    lyrics_prompt: `Hãy cung cấp lời bài hát "{title}" của {artist}.
Trả về lời đầy đủ, đúng từng câu trên 1 dòng.
Chỉ trả về lời bài hát, không giải thích.
Ghi "(AI generated - kiểm tra lại trước khi hát)" ở cuối.`,
  },
}

export function getSettings(): AppSettings {
  return read<AppSettings>(KEYS.SETTINGS, DEFAULT_SETTINGS)
}

export function saveSettings(settings: Partial<AppSettings>) {
  write(KEYS.SETTINGS, { ...getSettings(), ...settings })
}

// ── MERGE (pull từ Supabase — đã filtered by app_id tại query layer) ───────

export function mergeServerSongs(serverSongs: Song[]) {
  const all = read<Song[]>(KEYS.SONGS, [])
  const merged = [...all]
  for (const srv of serverSongs) {
    // Sanity check: only merge songs belonging to this app
    if ((srv.app_id ?? APP_ID) !== APP_ID) continue
    const idx = merged.findIndex(s => s.id === srv.id)
    if (idx < 0) {
      merged.push({ ...srv, is_synced: true })
    } else {
      const srvTime = new Date(srv.updated_at).getTime()
      const locTime = new Date(merged[idx].updated_at).getTime()
      if (srvTime > locTime) merged[idx] = { ...srv, is_synced: true }
    }
  }
  write(KEYS.SONGS, merged)
}

export function mergeServerPlaylists(serverPlaylists: Playlist[]) {
  const all = read<Playlist[]>(KEYS.PLAYLISTS, [])
  const merged = [...all]
  for (const srv of serverPlaylists) {
    if ((srv.app_id ?? APP_ID) !== APP_ID) continue
    const idx = merged.findIndex(p => p.id === srv.id)
    if (idx < 0) merged.push({ ...srv, is_synced: true })
    else {
      const srvTime = new Date(srv.updated_at).getTime()
      const locTime = new Date(merged[idx].updated_at).getTime()
      if (srvTime > locTime) merged[idx] = { ...srv, is_synced: true }
    }
  }
  write(KEYS.PLAYLISTS, merged)
}

// ── EXPORT / IMPORT ────────────────────────────────────────────────────────

export function exportData(): ExportData {
  return {
    version: 2,
    exported_at: new Date().toISOString(),
    songs: getSongs(),       // already filtered by APP_ID
    playlists: getPlaylists(),
    playlist_songs: getPlaylistSongs(),
  }
}

export function importData(data: ExportData, mode: 'merge' | 'overwrite') {
  if (!data.version || !Array.isArray(data.songs)) throw new Error('File không hợp lệ')

  // Stamp APP_ID on all imported records (handles legacy files without app_id)
  const songs = data.songs.map(s => ({ ...s, app_id: APP_ID, is_synced: false }))
  const playlists = (data.playlists || []).map(p => ({ ...p, app_id: APP_ID, is_synced: false }))

  if (mode === 'overwrite') {
    // Only overwrite records belonging to this app; keep other apps intact
    const otherSongs = read<Song[]>(KEYS.SONGS, []).filter(s => s.app_id !== APP_ID)
    const otherPlaylists = read<Playlist[]>(KEYS.PLAYLISTS, []).filter(p => p.app_id !== APP_ID)
    write(KEYS.SONGS, [...otherSongs, ...songs])
    write(KEYS.PLAYLISTS, [...otherPlaylists, ...playlists])
    write(KEYS.PLAYLIST_SONGS, data.playlist_songs || [])
  } else {
    mergeServerSongs(songs)
    mergeServerPlaylists(playlists)
    const existing = getPlaylistSongs()
    const newPs = (data.playlist_songs || []).filter(ps => !existing.find(e => e.id === ps.id))
    write(KEYS.PLAYLIST_SONGS, [...existing, ...newPs])
  }
}

export function getUnsyncedSongs(): Song[] {
  return getSongs().filter(s => !s.is_synced)
}

export function markSongsAsSynced(ids: string[]) {
  const all = read<Song[]>(KEYS.SONGS, []).map(s => ids.includes(s.id) ? { ...s, is_synced: true } : s)
  write(KEYS.SONGS, all)
}
