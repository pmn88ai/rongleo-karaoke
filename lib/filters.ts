import type { Song, SongMood } from '@/types'

export function filterSongs(
  songs: Song[],
  query: string,
  filter: string
): Song[] {
  const q = query.toLowerCase().trim()
  return songs
    .filter(s => {
      if (q) {
        const match =
          s.title.toLowerCase().includes(q) ||
          (s.artist || '').toLowerCase().includes(q) ||
          (s.moods || []).some(m => m.includes(q)) ||
          (s.genre || '').toLowerCase().includes(q)
        if (!match) return false
      }
      switch (filter) {
        case 'bai_tu': return s.status === 'bai_tu'
        case 'hat_on': return s.status === 'hat_on'
        case 'de_hat': return (s.difficulty || 3) <= 2
        case 'buon': case 'chill': case 'to_tinh': case 'quay': case 'nhau':
          return (s.moods || []).includes(filter as SongMood)
        default: return true
      }
    })
    .sort((a, b) => {
      const order = { bai_tu: 0, hat_on: 1, chua_thuoc: 2 }
      const diff = (order[a.status] ?? 2) - (order[b.status] ?? 2)
      if (diff !== 0) return diff
      return new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
    })
}

export function getRecentlySung(songs: Song[], limit = 5): Song[] {
  return songs
    .filter(s => s.last_sung_at)
    .sort((a, b) => new Date(b.last_sung_at!).getTime() - new Date(a.last_sung_at!).getTime())
    .slice(0, limit)
}

export function getForgottenSongs(songs: Song[], dayThreshold = 30, limit = 5): Song[] {
  const threshold = Date.now() - dayThreshold * 86400000
  return songs
    .filter(s => {
      if (!s.last_sung_at) return s.sing_count > 0
      return new Date(s.last_sung_at).getTime() < threshold
    })
    .sort((a, b) => {
      const ta = a.last_sung_at ? new Date(a.last_sung_at).getTime() : 0
      const tb = b.last_sung_at ? new Date(b.last_sung_at).getTime() : 0
      return ta - tb
    })
    .slice(0, limit)
}

export function getRandomBaiTu(songs: Song[]): Song | undefined {
  const pool = songs.filter(s => s.status === 'bai_tu')
  if (!pool.length) return undefined
  return pool[Math.floor(Math.random() * pool.length)]
}

export function formatLastSung(ts?: string | null): string {
  if (!ts) return ''
  const d = new Date(ts)
  const diff = Math.floor((Date.now() - d.getTime()) / 86400000)
  if (diff === 0) return 'Hôm nay'
  if (diff === 1) return 'Hôm qua'
  if (diff < 7) return `${diff} ngày trước`
  if (diff < 30) return `${Math.floor(diff / 7)} tuần trước`
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' })
}

export function formatRelativeDate(ts: string): string {
  const d = new Date(ts)
  const diff = Math.floor((Date.now() - d.getTime()) / 86400000)
  if (diff === 0) return 'Hôm nay'
  if (diff === 1) return 'Hôm qua'
  if (diff < 7) return `${diff} ngày trước`
  return d.toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })
}
