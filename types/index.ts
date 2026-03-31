export type SongStatus = 'chua_thuoc' | 'hat_on' | 'bai_tu'
export type SongMood = 'buon' | 'chill' | 'to_tinh' | 'quay' | 'nhau'
export type VoiceRange = 'thap' | 'trung' | 'cao' | ''

export interface Song {
  id: string
  user_id?: string
  app_id: string
  title: string
  artist: string
  artist_pref?: string
  composer?: string
  genre?: string
  moods: SongMood[]
  difficulty: number      // 1–5
  voice_range: VoiceRange
  key_transpose: number   // -3 to +3 (int)
  personal_notes?: string
  self_rating: number     // 1–5
  status: SongStatus
  signature_lyrics: string[]  // array of signature lines
  full_lyrics?: string
  youtube_url?: string
  last_sung_at?: string | null
  sing_count: number
  created_at: string
  updated_at: string
  // sync fields (local only)
  is_synced?: boolean
}

export interface Playlist {
  id: string
  user_id?: string
  app_id: string
  name: string
  description?: string
  created_at: string
  updated_at: string
  is_synced?: boolean
}

export interface PlaylistSong {
  id: string
  playlist_id: string
  song_id: string
  position: number
}

export interface ExportData {
  version: number
  exported_at: string
  songs: Song[]
  playlists: Playlist[]
  playlist_songs: PlaylistSong[]
}

export interface AISettings {
  autofill_prompt: string
  lyrics_prompt: string
}

export type SyncStatus = 'idle' | 'syncing' | 'error' | 'success'

export interface AppSettings {
  theme: 'dark' | 'light'
  ai: AISettings
  last_synced_at?: string
}
