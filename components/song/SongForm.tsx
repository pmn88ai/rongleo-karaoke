'use client'
import React, { useState } from 'react'
import type { Song, SongMood, SongStatus, VoiceRange } from '@/types'
import { autofillSong } from '@/lib/ai'
import { useToast } from '@/components/ui/Toast'
import { APP_ID } from '@/lib/constants'

// ── Types ──────────────────────────────────────────────────────────────────

type FormState = {
  app_id: string
  title: string
  artist: string
  artist_pref: string
  composer: string
  genre: string
  moods: SongMood[]
  difficulty: number
  voice_range: VoiceRange
  key_transpose: number
  personal_notes: string
  self_rating: number
  status: SongStatus
  full_lyrics: string
  youtube_url: string
  last_sung_at: string | null
  sing_count: number
  is_synced: boolean
}

// ── Constants ──────────────────────────────────────────────────────────────

const MOODS: { value: SongMood; label: string }[] = [
  { value: 'buon',     label: '😢 Buồn'     },
  { value: 'chill',    label: '🌙 Chill'    },
  { value: 'to_tinh',  label: '💕 Tỏ tình'  },
  { value: 'quay',     label: '🔥 Quẩy'     },
  { value: 'nhau',     label: '🍺 Nhậu'     },
]
const STATUSES: { value: SongStatus; label: string }[] = [
  { value: 'chua_thuoc', label: '📚 Chưa thuộc' },
  { value: 'hat_on',     label: '✅ Hát ổn'     },
  { value: 'bai_tu',     label: '🔥 Bài tủ'     },
]
const KEY_VALUES = [-3, -2, -1, 0, 1, 2, 3] as const
const GENRES = ['Bolero', 'Pop Việt', 'Nhạc Vàng', 'Nhạc Trẻ', 'Ballad', 'R&B', 'Rock', 'Dân Ca']

// ── Helper ──────────────────────────────────────────────────────────────────

function emptyForm(): FormState {
  return {
    app_id: APP_ID,
    title: '',
    artist: '',
    artist_pref: '',
    composer: '',
    genre: '',
    moods: [],
    difficulty: 0,
    voice_range: '',
    key_transpose: 0,
    personal_notes: '',
    self_rating: 0,
    status: 'chua_thuoc',
    full_lyrics: '',
    youtube_url: '',
    last_sung_at: null,
    sing_count: 0,
    is_synced: false,
  }
}

function fromSong(song: Song): FormState {
  return {
    app_id:          song.app_id          ?? APP_ID,
    title:           song.title           ?? '',
    artist:          song.artist          ?? '',
    artist_pref:     song.artist_pref     ?? '',
    composer:        song.composer        ?? '',
    genre:           song.genre           ?? '',
    moods:           song.moods           ?? [],
    difficulty:      song.difficulty      ?? 0,
    voice_range:     song.voice_range     ?? '',
    key_transpose:   song.key_transpose   ?? 0,
    personal_notes:  song.personal_notes  ?? '',
    self_rating:     song.self_rating     ?? 0,
    status:          song.status          ?? 'chua_thuoc',
    full_lyrics:     song.full_lyrics     ?? '',
    youtube_url:     song.youtube_url     ?? '',
    last_sung_at:    song.last_sung_at    ?? null,
    sing_count:      song.sing_count      ?? 0,
    is_synced:       false,
  }
}

// ── Props ──────────────────────────────────────────────────────────────────

interface Props {
  initial?: Song
  onSave:  (song: Song) => void
  onClose: () => void
}

// ── Component ──────────────────────────────────────────────────────────────

export function SongForm({ initial, onSave, onClose }: Props) {
  const [form, setForm] = useState<FormState>(
    initial ? fromSong(initial) : emptyForm()
  )
  const [aiLoading, setAiLoading] = useState(false)
  // signature_lyrics managed as free-text, joined on save
  const [sigText, setSigText] = useState<string>(
    (initial?.signature_lyrics ?? []).join('\n')
  )
  const toast = useToast()

  // Type-safe field setter
  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm(prev => ({ ...prev, [key]: value } as FormState))
  }

  function toggleMood(m: SongMood) {
    set('moods', form.moods.includes(m)
      ? form.moods.filter(x => x !== m)
      : [...form.moods, m]
    )
  }

  async function doAutofill() {
    if (!form.title.trim()) { toast('Nhập tên bài trước!', 'error'); return }
    setAiLoading(true)
    try {
      const data = await autofillSong(form.title)
      // Merge partial AI data safely field-by-field
      setForm(prev => ({
        ...prev,
        title:          data.title          ?? prev.title,
        artist:         data.artist         ?? prev.artist,
        composer:       data.composer       ?? prev.composer,
        genre:          data.genre          ?? prev.genre,
        moods:          data.moods          ?? prev.moods,
        difficulty:     data.difficulty     ?? prev.difficulty,
        key_transpose:  data.key_transpose  ?? prev.key_transpose,
        voice_range:    data.voice_range    ?? prev.voice_range,
      }))
      setSigText((data.signature_lyrics ?? []).join('\n'))
      toast('✨ AI đã điền xong!')
    } catch {
      toast('AI lỗi, mày điền tay nhé', 'error')
    } finally {
      setAiLoading(false)
    }
  }

  function handleSubmit() {
    if (!form.title.trim()) { toast('Điền tên bài đã!', 'error'); return }
    const sigs = sigText.split('\n').map(s => s.trim()).filter(Boolean)
    const now = new Date().toISOString()
    const song: Song = {
      id:               initial?.id ?? crypto.randomUUID(),
      user_id:          initial?.user_id,
      app_id:           APP_ID,
      title:            form.title,
      artist:           form.artist,
      artist_pref:      form.artist_pref   || undefined,
      composer:         form.composer      || undefined,
      genre:            form.genre         || undefined,
      moods:            form.moods,
      difficulty:       form.difficulty,
      voice_range:      form.voice_range,
      key_transpose:    form.key_transpose,
      personal_notes:   form.personal_notes || undefined,
      self_rating:      form.self_rating,
      status:           form.status,
      signature_lyrics: sigs,
      full_lyrics:      form.full_lyrics   || undefined,
      youtube_url:      form.youtube_url   || undefined,
      last_sung_at:     form.last_sung_at,
      sing_count:       form.sing_count,
      created_at:       initial?.created_at ?? now,
      updated_at:       now,
      is_synced:        false,
    }
    onSave(song)
  }

  function starStyle(v: number, max: number, activeColor: string): React.CSSProperties {
    return { fontSize: 20, cursor: 'pointer', color: v <= max ? activeColor : 'var(--dim)' }
  }

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={{ padding: '0 0 32px' }}>

      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={{ fontSize: 17, fontWeight: 700 }}>
          {initial ? 'Sửa bài hát' : 'Thêm bài mới'}
        </div>
        <button
          onClick={onClose}
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 10px', fontSize: 13, color: 'var(--muted)' }}
        >✕</button>
      </div>

      {/* AI Autofill */}
      <button
        onClick={doAutofill}
        disabled={aiLoading}
        style={{ width: '100%', background: 'rgba(245,197,24,0.1)', border: '1px dashed rgba(245,197,24,0.4)', borderRadius: 10, padding: 12, fontSize: 13, color: 'var(--accent)', marginBottom: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}
      >
        {aiLoading ? '✨ AI đang tra cứu...' : '✨ AI Autofill — nhập tên bài, tao điền hết'}
      </button>

      {/* Title */}
      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Tên bài *</label>
        <input
          value={form.title}
          onChange={e => set('title', e.target.value)}
          placeholder="VD: Người ta đâu có thương mình..."
        />
      </div>

      {/* Artist */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Ca sĩ gốc</label>
          <input value={form.artist} onChange={e => set('artist', e.target.value)} placeholder="Đàm Vĩnh Hưng" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Mày hát theo ai</label>
          <input value={form.artist_pref} onChange={e => set('artist_pref', e.target.value)} placeholder="(để trống = giống trên)" />
        </div>
      </div>

      {/* Composer + Genre */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Nhạc sĩ</label>
          <input value={form.composer} onChange={e => set('composer', e.target.value)} placeholder="Nguyễn Văn A" />
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Thể loại</label>
          <select value={form.genre} onChange={e => set('genre', e.target.value)}>
            <option value="">Chọn...</option>
            {GENRES.map(g => <option key={g} value={g}>{g}</option>)}
          </select>
        </div>
      </div>

      {/* Mood */}
      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Mood</label>
        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {MOODS.map(m => (
            <button
              key={m.value}
              onClick={() => toggleMood(m.value)}
              style={{
                padding: '5px 11px', borderRadius: 20, fontSize: 12, border: '1px solid',
                borderColor:  form.moods.includes(m.value) ? 'transparent' : 'var(--border)',
                background:   form.moods.includes(m.value) ? 'rgba(245,197,24,0.15)' : 'var(--surface2)',
                color:        form.moods.includes(m.value) ? 'var(--accent)' : 'var(--muted)',
                fontWeight:   form.moods.includes(m.value) ? 600 : 400,
              }}
            >{m.label}</button>
          ))}
        </div>
      </div>

      {/* Difficulty + Rating */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Độ khó</label>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1,2,3,4,5].map(v => (
              <span key={v} onClick={() => set('difficulty', v)} style={starStyle(v, form.difficulty, '#e24b4a')}>★</span>
            ))}
          </div>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Tự chấm</label>
          <div style={{ display: 'flex', gap: 4 }}>
            {[1,2,3,4,5].map(v => (
              <span key={v} onClick={() => set('self_rating', v)} style={starStyle(v, form.self_rating, 'var(--accent)')}>★</span>
            ))}
          </div>
        </div>
      </div>

      {/* Status */}
      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Tình trạng</label>
        <div style={{ display: 'flex', gap: 6 }}>
          {STATUSES.map(st => (
            <button
              key={st.value}
              onClick={() => set('status', st.value)}
              style={{
                flex: 1, padding: '8px 6px', borderRadius: 8, fontSize: 11, fontWeight: 600,
                border: '1px solid', textAlign: 'center',
                borderColor: form.status === st.value
                  ? (st.value === 'bai_tu' ? 'var(--accent)' : st.value === 'hat_on' ? 'var(--blue)' : 'var(--dim)')
                  : 'var(--border)',
                background: form.status === st.value
                  ? (st.value === 'bai_tu' ? 'rgba(245,197,24,0.15)' : st.value === 'hat_on' ? 'rgba(83,82,237,0.2)' : 'rgba(85,85,85,0.2)')
                  : 'var(--surface2)',
                color: form.status === st.value
                  ? (st.value === 'bai_tu' ? 'var(--accent)' : st.value === 'hat_on' ? '#7f7eff' : 'var(--muted)')
                  : 'var(--dim)',
              }}
            >{st.label}</button>
          ))}
        </div>
      </div>

      {/* Voice + Key */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 12 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Giọng hợp</label>
          <select value={form.voice_range} onChange={e => set('voice_range', e.target.value as VoiceRange)}>
            <option value="">--</option>
            <option value="thap">Thấp</option>
            <option value="trung">Trung</option>
            <option value="cao">Cao</option>
          </select>
        </div>
        <div>
          <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Key hay hát</label>
          <div style={{ display: 'flex', gap: 3 }}>
            {KEY_VALUES.map(k => (
              <button
                key={k}
                onClick={() => set('key_transpose', k)}
                style={{
                  flex: 1, padding: '6px 3px', borderRadius: 7, fontSize: 10, fontWeight: 700,
                  border: '1px solid', textAlign: 'center',
                  borderColor: form.key_transpose === k ? 'var(--purple)' : 'var(--border)',
                  background:  form.key_transpose === k ? 'rgba(165,94,234,0.25)' : 'var(--surface2)',
                  color:       form.key_transpose === k ? 'var(--purple)' : 'var(--dim)',
                }}
              >{k > 0 ? `+${k}` : k}</button>
            ))}
          </div>
        </div>
      </div>

      {/* Notes */}
      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Ghi chú cá nhân</label>
        <textarea
          value={form.personal_notes}
          onChange={e => set('personal_notes', e.target.value)}
          placeholder="VD: đoạn 2 dễ hụt hơi, lên cao ở điệp khúc..."
          rows={3}
        />
      </div>

      {/* Signature */}
      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Câu signature (mỗi câu 1 dòng)</label>
        <textarea
          value={sigText}
          onChange={e => setSigText(e.target.value)}
          placeholder="VD: Người ta đâu có thương mình như mình thương người ta..."
          rows={2}
        />
      </div>

      {/* YouTube */}
      <div style={{ marginBottom: 12 }}>
        <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>YouTube Karaoke</label>
        <input
          value={form.youtube_url}
          onChange={e => set('youtube_url', e.target.value)}
          placeholder="https://youtube.com/..."
        />
      </div>

      {/* Lyrics */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 5 }}>Full lyrics (optional)</label>
        <textarea
          value={form.full_lyrics}
          onChange={e => set('full_lyrics', e.target.value)}
          placeholder="Dán lời bài hát vào đây..."
          rows={4}
        />
      </div>

      <button
        onClick={handleSubmit}
        style={{ width: '100%', background: 'var(--accent)', border: 'none', borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, color: '#000' }}
      >
        💾 Lưu bài hát
      </button>
    </div>
  )
}
