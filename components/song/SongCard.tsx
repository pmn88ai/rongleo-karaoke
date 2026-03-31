import type { Song } from '@/types'
import { formatLastSung } from '@/lib/filters'

const MOOD_LABELS: Record<string, string> = {
  buon: '😢 Buồn', chill: '🌙 Chill', to_tinh: '💕 Tỏ tình', quay: '🔥 Quẩy', nhau: '🍺 Nhậu',
}
const STATUS_LABELS: Record<string, string> = {
  bai_tu: '🔥 Bài tủ', hat_on: '✅ Hát ổn', chua_thuoc: '📚 Chưa thuộc',
}

interface Props {
  song: Song
  onClick: (song: Song) => void
}

export function SongCard({ song, onClick }: Props) {
  const stars = Array.from({ length: 5 }, (_, i) => (
    <span key={i} style={{ fontSize: 11, color: i < song.self_rating ? 'var(--accent)' : 'var(--dim)' }}>★</span>
  ))

  return (
    <div
      onClick={() => onClick(song)}
      className={`status-${song.status}`}
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: 14,
        padding: '12px 14px',
        cursor: 'pointer',
        position: 'relative',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {song.title}
          </div>
          <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
            {song.artist || '—'}{song.composer ? ` · ${song.composer}` : ''}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 5, flexShrink: 0, alignItems: 'center' }}>
          <span style={{
            fontSize: 10, fontWeight: 600, padding: '3px 7px', borderRadius: 6,
            background: song.status === 'bai_tu' ? 'rgba(245,197,24,0.15)' : song.status === 'hat_on' ? 'rgba(83,82,237,0.2)' : 'rgba(85,85,85,0.3)',
            color: song.status === 'bai_tu' ? 'var(--accent)' : song.status === 'hat_on' ? '#7f7eff' : 'var(--dim)',
          }}>
            {STATUS_LABELS[song.status]}
          </span>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
        {song.moods.map(m => (
          <span key={m} className={`mood-${m}`} style={{ fontSize: 10, fontWeight: 500, padding: '2px 8px', borderRadius: 10 }}>
            {MOOD_LABELS[m] || m}
          </span>
        ))}
        {song.key_transpose !== 0 && (
          <span style={{ fontSize: 10, background: 'var(--surface2)', color: 'var(--muted)', padding: '2px 7px', borderRadius: 6 }}>
            key {song.key_transpose > 0 ? `+${song.key_transpose}` : song.key_transpose}
          </span>
        )}
        <div style={{ display: 'flex', gap: 1 }}>{stars}</div>
        {song.last_sung_at && (
          <span style={{ fontSize: 10, color: 'var(--dim)', marginLeft: 'auto' }}>
            {formatLastSung(song.last_sung_at)}
          </span>
        )}
      </div>

      {song.signature_lyrics?.[0] && (
        <div style={{
          marginTop: 7, fontSize: 11, color: 'var(--muted)', fontStyle: 'italic',
          borderLeft: '2px solid var(--accent)', paddingLeft: 8,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          "{song.signature_lyrics[0]}"
        </div>
      )}

      {song.personal_notes && (
        <div style={{ marginTop: 6, fontSize: 11, color: 'var(--dim)', borderTop: '1px solid var(--border)', paddingTop: 5 }}>
          {song.personal_notes}
        </div>
      )}
    </div>
  )
}
