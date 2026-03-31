'use client'
import { useState, useEffect, useRef } from 'react'
import { getSongs } from '@/lib/storage'
import { getRandomBaiTu } from '@/lib/filters'
import type { Song } from '@/types'

const MOOD_LABELS: Record<string, string> = {
  buon: '😢', chill: '🌙', to_tinh: '💕', quay: '🔥', nhau: '🍺',
}

export default function KaraokePage() {
  const [songs, setSongs] = useState<Song[]>([])
  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [copied, setCopied] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setSongs(getSongs())
    setTimeout(() => inputRef.current?.focus(), 200)
  }, [])

  const filtered = songs
    .filter(s => {
      const q = query.toLowerCase()
      const matchQ = !q || s.title.toLowerCase().includes(q) || (s.artist || '').toLowerCase().includes(q)
      let matchF = true
      if (filter === 'bai_tu') matchF = s.status === 'bai_tu'
      else if (filter === 'de_hat') matchF = (s.difficulty || 3) <= 2
      else if (['buon', 'chill', 'to_tinh', 'quay', 'nhau'].includes(filter)) matchF = (s.moods || []).includes(filter as import('@/types').SongMood)
      return matchQ && matchF
    })
    .sort((a, b) => {
      const o: Record<string, number> = { bai_tu: 0, hat_on: 1, chua_thuoc: 2 }
      return (o[a.status] ?? 2) - (o[b.status] ?? 2)
    })

  function copyName(title: string) {
    navigator.clipboard.writeText(title).catch(() => {})
    setCopied(title)
    setTimeout(() => setCopied(null), 1800)
  }

  function randomPick() {
    const s = getRandomBaiTu(songs)
    if (s) copyName(s.title)
  }

  return (
    <div style={{ background: '#000', minHeight: '100vh', color: '#fff', maxWidth: 480, margin: '0 auto', display: 'flex', flexDirection: 'column' }}>

      {/* Header */}
      <div style={{ padding: '16px 16px 12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ fontSize: 14, fontWeight: 700, color: '#f5c518', letterSpacing: 1, textTransform: 'uppercase' }}>
          🎤 Karaoke Mode
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button onClick={randomPick} style={{ background: 'rgba(245,197,24,0.15)', border: '1px solid rgba(245,197,24,0.3)', borderRadius: 8, padding: '7px 11px', fontSize: 12, color: '#f5c518' }}>
            🎲 Random
          </button>
          <a href="/" style={{ background: 'rgba(255,255,255,0.08)', border: 'none', borderRadius: 8, padding: '7px 12px', fontSize: 12, color: '#fff', textDecoration: 'none' }}>
            ✕ Thoát
          </a>
        </div>
      </div>

      {/* Search */}
      <div style={{ padding: '10px 16px 0' }}>
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Tìm nhanh..."
          style={{ width: '100%', background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 10, padding: '11px 14px', fontSize: 15, color: '#fff', outline: 'none', borderColor: 'rgba(255,255,255,0.1)' }}
        />
      </div>

      {/* Filters */}
      <div style={{ display: 'flex', gap: 6, padding: '10px 16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {[
          { v: 'all', l: 'Tất cả' },
          { v: 'bai_tu', l: '🔥 Bài tủ' },
          { v: 'de_hat', l: '😊 Dễ' },
          { v: 'buon', l: '😢 Buồn' },
          { v: 'chill', l: '🌙 Chill' },
          { v: 'to_tinh', l: '💕 Tỏ tình' },
          { v: 'nhau', l: '🍺 Nhậu' },
        ].map(f => (
          <button key={f.v} onClick={() => setFilter(f.v)} style={{
            background: filter === f.v ? '#f5c518' : 'rgba(255,255,255,0.07)',
            border: 'none', borderRadius: 20,
            padding: '5px 12px', fontSize: 12, whiteSpace: 'nowrap',
            color: filter === f.v ? '#000' : 'rgba(255,255,255,0.6)',
            fontWeight: filter === f.v ? 700 : 400,
          }}>{f.l}</button>
        ))}
      </div>

      {/* Count */}
      <div style={{ padding: '0 16px 8px', fontSize: 11, color: 'rgba(255,255,255,0.3)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {filtered.length} bài
      </div>

      {/* Song list */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 80px' }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'rgba(255,255,255,0.3)' }}>
            Không tìm thấy bài nào
          </div>
        ) : (
          filtered.map(s => (
            <div key={s.id} style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '13px 10px', borderBottom: '1px solid rgba(255,255,255,0.05)', gap: 8,
            }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', display: 'flex', alignItems: 'center', gap: 6 }}>
                  {s.status === 'bai_tu' && <span style={{ fontSize: 10, background: 'rgba(245,197,24,0.2)', color: '#f5c518', padding: '2px 6px', borderRadius: 5, fontWeight: 700, flexShrink: 0 }}>TỦ</span>}
                  {s.title}
                </div>
                <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2, display: 'flex', gap: 6, alignItems: 'center' }}>
                  <span>{s.artist || '—'}</span>
                  {s.key_transpose !== 0 && <span style={{ color: '#a55eea' }}>key {s.key_transpose > 0 ? '+' : ''}{s.key_transpose}</span>}
                  {s.moods?.map(m => <span key={m}>{MOOD_LABELS[m] || ''}</span>)}
                </div>
              </div>

              <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                <button onClick={() => copyName(s.title)} style={{
                  background: copied === s.title ? 'rgba(46,213,115,0.25)' : 'rgba(46,213,115,0.12)',
                  border: 'none', borderRadius: 8, padding: '8px 11px',
                  color: '#2ed573', fontSize: 14,
                }}>
                  {copied === s.title ? '✓' : '📋'}
                </button>
                {s.youtube_url && (
                  <a href={s.youtube_url} target="_blank" rel="noopener" style={{
                    background: 'rgba(255,71,87,0.18)', border: 'none', borderRadius: 8,
                    padding: '8px 11px', color: '#ff6b6b', fontSize: 14, textDecoration: 'none',
                    display: 'flex', alignItems: 'center',
                  }}>▶</a>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Copy toast */}
      {copied && (
        <div style={{
          position: 'fixed', bottom: 20, left: '50%', transform: 'translateX(-50%)',
          background: '#2ed573', color: '#000', padding: '9px 18px', borderRadius: 20,
          fontSize: 13, fontWeight: 600, zIndex: 9999, whiteSpace: 'nowrap',
        }}>
          📋 {copied}
        </div>
      )}
    </div>
  )
}
