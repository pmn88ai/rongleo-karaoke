'use client'
import type { Song } from '@/types'
import { formatLastSung } from '@/lib/filters'
import { generateLyrics } from '@/lib/ai'
import { useState } from 'react'
import { useToast } from '@/components/ui/Toast'

const MOOD_LABELS: Record<string, string> = {
  buon: '😢 Buồn', chill: '🌙 Chill', to_tinh: '💕 Tỏ tình', quay: '🔥 Quẩy', nhau: '🍺 Nhậu',
}
const STATUS_LABELS: Record<string, string> = {
  bai_tu: '🔥 Bài tủ', hat_on: '✅ Hát ổn', chua_thuoc: '📚 Chưa thuộc',
}
const GENRE_ICONS: Record<string, string> = {
  Bolero: '🎻', 'Pop Việt': '🎵', 'Nhạc Vàng': '🎸', 'Nhạc Trẻ': '💿', Ballad: '🎹', 'R&B': '🎤', Rock: '🎸', 'Dân Ca': '🪗',
}

interface Props {
  song: Song
  onEdit: () => void
  onDelete: () => void
  onMarkSung: () => void
  onLyricsUpdate: (lyrics: string) => void
  onClose: () => void
}

export function SongDetail({ song, onEdit, onDelete, onMarkSung, onLyricsUpdate, onClose }: Props) {
  const [showLyrics, setShowLyrics] = useState(false)
  const [lyricsLoading, setLyricsLoading] = useState(false)
  const [lyricsText, setLyricsText] = useState(song.full_lyrics || '')
  const [editingLyrics, setEditingLyrics] = useState(false)
  const toast = useToast()

  const icon = GENRE_ICONS[song.genre || ''] || '🎵'
  const stars = (n: number, color: string) => Array.from({ length: 5 }, (_, i) => (
    <span key={i} style={{ fontSize: 15, color: i < n ? color : 'var(--dim)' }}>★</span>
  ))

  async function fetchLyrics() {
    setLyricsLoading(true)
    try {
      const lyrics = await generateLyrics(song)
      setLyricsText(lyrics)
      onLyricsUpdate(lyrics)
      toast('✨ AI đã tìm được lời!')
    } catch {
      toast('AI lỗi, thử lại sau', 'error')
    } finally {
      setLyricsLoading(false)
    }
  }

  function saveLyricsEdit() {
    onLyricsUpdate(lyricsText)
    setEditingLyrics(false)
    toast('✅ Đã lưu lyrics!')
  }

  function copyTitle() {
    navigator.clipboard.writeText(song.title).catch(() => {})
    toast('📋 Đã copy: ' + song.title)
  }

  return (
    <div style={{ paddingBottom: 32 }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button onClick={onClose} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 10px', fontSize: 13, color: 'var(--muted)' }}>✕</button>
      </div>

      {/* Header */}
      <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 16 }}>
        <div style={{ width: 72, height: 72, borderRadius: 14, background: 'var(--surface2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 30, flexShrink: 0 }}>
          {icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 19, fontWeight: 700, marginBottom: 3 }}>{song.title}</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 6 }}>
            {song.artist || '—'}
            {song.artist_pref && song.artist_pref !== song.artist ? ` (theo: ${song.artist_pref})` : ''}
          </div>
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {song.moods.map(m => (
              <span key={m} className={`mood-${m}`} style={{ fontSize: 11, padding: '2px 8px', borderRadius: 10, fontWeight: 500 }}>
                {MOOD_LABELS[m]}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
        {song.youtube_url ? (
          <a href={song.youtube_url} target="_blank" rel="noopener" style={{
            background: 'rgba(255,71,87,0.12)', border: '1px solid rgba(255,71,87,0.25)',
            borderRadius: 10, padding: '10px 12px', fontSize: 13, color: '#ff6b6b',
            textAlign: 'center', textDecoration: 'none', display: 'block',
          }}>▶ YouTube</a>
        ) : (
          <div style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: 'var(--dim)', textAlign: 'center', opacity: 0.5 }}>▶ Chưa có link</div>
        )}
        <button onClick={copyTitle} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: 'var(--text)' }}>
          📋 Copy tên
        </button>
        <button onClick={onMarkSung} style={{ background: 'rgba(46,213,115,0.1)', border: '1px solid rgba(46,213,115,0.25)', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: 'var(--green)' }}>
          🎤 Vừa hát!
        </button>
        <button onClick={() => setShowLyrics(!showLyrics)} style={{ background: 'rgba(245,197,24,0.1)', border: '1px solid rgba(245,197,24,0.25)', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: 'var(--accent)' }}>
          📜 Xem lyrics
        </button>
      </div>

      {/* Personal profile */}
      <div style={{ marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>Personal Profile</div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 13 }}>
          <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ fontSize: 10, color: 'var(--dim)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tình trạng</div>
            <div>{STATUS_LABELS[song.status]}</div>
          </div>
          <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ fontSize: 10, color: 'var(--dim)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Key hay hát</div>
            <div style={{ color: 'var(--purple)' }}>
              {song.key_transpose !== 0 ? `Key ${song.key_transpose > 0 ? '+' + song.key_transpose : song.key_transpose}` : 'Key gốc'}
            </div>
          </div>
          <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ fontSize: 10, color: 'var(--dim)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Tự chấm</div>
            <div>{stars(song.self_rating, 'var(--accent)')}</div>
          </div>
          <div style={{ background: 'var(--surface2)', borderRadius: 8, padding: '8px 10px' }}>
            <div style={{ fontSize: 10, color: 'var(--dim)', marginBottom: 3, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Độ khó</div>
            <div>{stars(song.difficulty, '#e24b4a')}</div>
          </div>
        </div>
      </div>

      {/* Signature */}
      {song.signature_lyrics?.length > 0 && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Câu Signature</div>
          {song.signature_lyrics.map((line, i) => (
            <div key={i} style={{ borderLeft: '3px solid var(--accent)', paddingLeft: 10, fontSize: 13, lineHeight: 1.6, color: 'var(--muted)', fontStyle: 'italic', marginBottom: 4 }}>
              "{line}"
            </div>
          ))}
        </div>
      )}

      {/* Notes */}
      {song.personal_notes && (
        <div style={{ marginBottom: 14 }}>
          <div style={{ fontSize: 11, color: 'var(--dim)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 6 }}>Ghi chú</div>
          <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.6 }}>{song.personal_notes}</div>
        </div>
      )}

      {/* Stats */}
      <div style={{ marginBottom: 14, fontSize: 13, color: 'var(--muted)' }}>
        Đã hát: <strong>{song.sing_count || 0}</strong> lần
        {song.last_sung_at ? ` · Lần cuối: ${formatLastSung(song.last_sung_at)}` : ' · Chưa đánh dấu lần nào'}
      </div>

      {/* Lyrics panel */}
      {showLyrics && (
        <div style={{ marginBottom: 16, background: 'var(--surface2)', borderRadius: 12, padding: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ fontSize: 13, fontWeight: 600 }}>📜 Lyrics</div>
            <div style={{ display: 'flex', gap: 6 }}>
              {!editingLyrics && (
                <>
                  {!lyricsText && (
                    <button onClick={fetchLyrics} disabled={lyricsLoading} style={{ fontSize: 11, background: 'rgba(245,197,24,0.1)', border: '1px solid rgba(245,197,24,0.3)', borderRadius: 7, padding: '4px 10px', color: 'var(--accent)' }}>
                      {lyricsLoading ? '⟳ AI đang tìm...' : '✨ AI fetch'}
                    </button>
                  )}
                  <button onClick={() => setEditingLyrics(true)} style={{ fontSize: 11, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 7, padding: '4px 10px', color: 'var(--muted)' }}>
                    ✏️ Sửa
                  </button>
                </>
              )}
              {editingLyrics && (
                <button onClick={saveLyricsEdit} style={{ fontSize: 11, background: 'var(--green)', border: 'none', borderRadius: 7, padding: '4px 10px', color: '#000', fontWeight: 600 }}>
                  💾 Lưu
                </button>
              )}
            </div>
          </div>
          {editingLyrics ? (
            <textarea value={lyricsText} onChange={e => setLyricsText(e.target.value)} rows={12}
              style={{ fontSize: 13, lineHeight: 1.8, background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 8, padding: 10, width: '100%', resize: 'none', outline: 'none', color: 'var(--text)' }} />
          ) : lyricsText ? (
            <>
              <div style={{ fontSize: 13, lineHeight: 1.9, color: 'var(--muted)', whiteSpace: 'pre-wrap' }}>
                {lyricsText.split('\n').map((line, i) => {
                  const isSig = song.signature_lyrics?.some(s => line.includes(s))
                  return (
                    <div key={i} style={isSig ? { background: 'rgba(245,197,24,0.15)', color: 'var(--accent)', borderRadius: 3, padding: '0 2px' } : {}}>
                      {line || '\u00A0'}
                    </div>
                  )
                })}
              </div>
              <div style={{ fontSize: 11, color: 'var(--dim)', marginTop: 8, fontStyle: 'italic' }}>
                {lyricsText.includes('AI generated') ? '⚠️ AI generated — kiểm tra lại trước khi hát' : '📝 Lời do bạn nhập'}
              </div>
            </>
          ) : (
            <div style={{ textAlign: 'center', padding: '20px 0', color: 'var(--dim)', fontSize: 13 }}>
              Chưa có lời — nhấn "AI fetch" để tìm tự động
            </div>
          )}
        </div>
      )}

      {/* Edit + Delete */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <button onClick={onEdit} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: 'var(--text)' }}>
          ✏️ Sửa
        </button>
        <button onClick={onDelete} style={{ background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: 10, padding: '10px 12px', fontSize: 13, color: 'var(--accent2)' }}>
          🗑 Xóa
        </button>
      </div>
    </div>
  )
}
