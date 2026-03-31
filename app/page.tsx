'use client'
import { useState, useEffect } from 'react'
import { APP_ID } from '@/lib/constants'
import { useSongs } from '@/hooks/useSongs'
import { useSync } from '@/hooks/useSync'
import { useTheme } from '@/hooks/useTheme'
import { SongCard } from '@/components/song/SongCard'
import { SongForm } from '@/components/song/SongForm'
import { SongDetail } from '@/components/song/SongDetail'
import { SyncIndicator } from '@/components/ui/SyncIndicator'
import { ToastProvider, useToast } from '@/components/ui/Toast'
import { filterSongs, getRecentlySung, getForgottenSongs, getRandomBaiTu } from '@/lib/filters'
import { setupAutoSync } from '@/lib/sync'
import type { Song } from '@/types'

const FILTERS = [
  { value: 'all', label: 'Tất cả' },
  { value: 'bai_tu', label: '🔥 Bài tủ' },
  { value: 'hat_on', label: '✅ Hát ổn' },
  { value: 'de_hat', label: '😊 Dễ hát' },
  { value: 'buon', label: '😢 Buồn' },
  { value: 'chill', label: '🌙 Chill' },
  { value: 'to_tinh', label: '💕 Tỏ tình' },
  { value: 'quay', label: '🔥 Quẩy' },
  { value: 'nhau', label: '🍺 Nhậu' },
]

function HomeContent() {
  const { songs, reload, upsert, remove, markSung } = useSongs()
  const { status: syncStatus, lastSynced, trigger: triggerSync } = useSync(reload)
  const { theme, toggle: toggleTheme } = useTheme()
  const toast = useToast()

  const [query, setQuery] = useState('')
  const [filter, setFilter] = useState('all')
  const [tab, setTab] = useState<'all' | 'bai_tu' | 'mood' | 'playlist'>('all')
  const [modal, setModal] = useState<'none' | 'add' | 'edit' | 'detail' | 'karaoke'>('none')
  const [selected, setSelected] = useState<Song | null>(null)
  const [quickVal, setQuickVal] = useState('')
  const [quickLoading, setQuickLoading] = useState(false)

  useEffect(() => {
    setupAutoSync()
  }, [])

  const filtered = filterSongs(songs, query, tab === 'bai_tu' ? 'bai_tu' : filter)
  const recentlySung = getRecentlySung(songs, 3)
  const forgotten = getForgottenSongs(songs, 30, 3)

  function openDetail(song: Song) { setSelected(song); setModal('detail') }
  function openEdit() { setModal('edit') }
  function closeModal() { setModal('none'); setSelected(null) }

  function handleSave(song: Song) {
    upsert(song)
    closeModal()
    toast(selected ? '✅ Đã cập nhật!' : '🎵 Thêm bài thành công!')
    triggerSync()
  }

  function handleDelete() {
    if (!selected) return
    if (!confirm('Xóa bài này?')) return
    remove(selected.id)
    closeModal()
    toast('🗑 Đã xóa')
    triggerSync()
  }

  function handleMarkSung() {
    if (!selected) return
    markSung(selected.id)
    const updated = songs.find(s => s.id === selected.id)
    if (updated) setSelected({ ...updated, sing_count: (updated.sing_count || 0) + 1, last_sung_at: new Date().toISOString() })
    toast(`🎤 Ghi lại rồi!`)
    triggerSync()
  }

  function handleLyricsUpdate(lyrics: string) {
    if (!selected) return
    const updated = upsert({ ...selected, full_lyrics: lyrics })
    setSelected(updated)
    triggerSync()
  }

  async function quickAIAdd() {
    if (!quickVal.trim()) return
    setQuickLoading(true)
    try {
      const { autofillSong } = await import('@/lib/ai')
      const data = await autofillSong(quickVal)
      const now = new Date().toISOString()
      upsert({
        id: crypto.randomUUID(),
        app_id: APP_ID,
        title: data.title || quickVal,
        artist: data.artist || '',
        moods: data.moods || [],
        difficulty: data.difficulty || 0,
        voice_range: (data.voice_range || '') as import('@/types').VoiceRange,
        key_transpose: data.key_transpose || 0,
        self_rating: 0,
        status: 'chua_thuoc' as const,
        signature_lyrics: data.signature_lyrics || [],
        sing_count: 0,
        created_at: now,
        updated_at: now,
        is_synced: false,
      } as Song)
      toast('✨ AI thêm: ' + (data.title || quickVal))
      setQuickVal('')
      triggerSync()
    } catch {
      quickSave()
    } finally {
      setQuickLoading(false)
    }
  }

  function quickSave() {
    if (!quickVal.trim()) return
    const now = new Date().toISOString()
    upsert({
      id: crypto.randomUUID(),
      app_id: APP_ID,
      title: quickVal.trim(),
      artist: '', moods: [], difficulty: 0,
      voice_range: '', key_transpose: 0, self_rating: 0,
      status: 'chua_thuoc', signature_lyrics: [],
      sing_count: 0, created_at: now, updated_at: now, is_synced: false,
    } as Song)
    toast('✅ Lưu nháp: ' + quickVal.trim())
    setQuickVal('')
    triggerSync()
  }

  function randomBaiTu() {
    const s = getRandomBaiTu(songs)
    if (!s) { toast('Chưa có bài tủ nào!', 'info'); return }
    openDetail(s)
  }

  const Overlay = ({ children }: { children: React.ReactNode }) => (
    <div onClick={(e) => { if (e.target === e.currentTarget) closeModal() }} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
      zIndex: 998, display: 'flex', alignItems: 'flex-end',
    }}>
      <div style={{
        background: 'var(--surface)', borderRadius: '20px 20px 0 0',
        padding: '20px 16px 0', width: '100%', maxHeight: '92vh',
        overflowY: 'auto', maxWidth: 480, margin: '0 auto',
      }}>
        {children}
      </div>
    </div>
  )

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: 'var(--bg)' }}>

      {/* HEADER */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '14px 16px 0', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: -0.5 }}>
            🎤 <span style={{ color: 'var(--accent)' }}>Kho Nhạc</span>
          </div>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            <SyncIndicator status={syncStatus} lastSynced={lastSynced} onSync={triggerSync} />
            <button onClick={randomBaiTu} title="Random bài tủ" style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '7px 10px', fontSize: 13, color: 'var(--text)' }}>🎲</button>
            <button onClick={toggleTheme} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '7px 10px', fontSize: 13, color: 'var(--text)' }}>
              {theme === 'dark' ? '☀️' : '🌙'}
            </button>
            <a href="/karaoke" style={{ background: 'var(--accent2)', border: 'none', borderRadius: 8, padding: '7px 10px', fontSize: 13, fontWeight: 600, color: '#fff', textDecoration: 'none' }}>
              🎯 Mode
            </a>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 0, overflowX: 'auto', scrollbarWidth: 'none' }}>
          {([['all','Tất cả'],['bai_tu','🔥 Bài Tủ'],['mood','Mood'],['playlist','Playlist']] as const).map(([t, label]) => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding: '8px 14px', fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap',
              background: 'none', border: 'none',
              color: tab === t ? 'var(--accent)' : 'var(--muted)',
              borderBottom: `2px solid ${tab === t ? 'var(--accent)' : 'transparent'}`,
            }}>{label}</button>
          ))}
        </div>
      </div>

      {/* SEARCH */}
      <div style={{ padding: '12px 16px' }}>
        <input value={query} onChange={e => setQuery(e.target.value)}
          placeholder="Tìm tên bài, ca sĩ, mood..."
          style={{ width: '100%', borderRadius: 10, padding: '10px 14px', fontSize: 14 }} />
      </div>

      {/* FILTER CHIPS */}
      <div style={{ display: 'flex', gap: 6, padding: '0 16px 12px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        {FILTERS.map(f => (
          <button key={f.value} onClick={() => setFilter(f.value)} style={{
            background: filter === f.value ? 'var(--accent)' : 'var(--surface)',
            border: `1px solid ${filter === f.value ? 'var(--accent)' : 'var(--border)'}`,
            borderRadius: 20, padding: '5px 12px', fontSize: 12, whiteSpace: 'nowrap',
            color: filter === f.value ? '#000' : 'var(--muted)',
            fontWeight: filter === f.value ? 600 : 400,
          }}>{f.label}</button>
        ))}
      </div>

      {/* QUICK ADD */}
      <div style={{ margin: '0 16px 16px', background: 'var(--surface)', border: '1px dashed var(--border)', borderRadius: 12, padding: '10px 12px', display: 'flex', gap: 8, alignItems: 'center' }}>
        <span style={{ fontSize: 14 }}>⚡</span>
        <input value={quickVal} onChange={e => setQuickVal(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && quickSave()}
          placeholder="Nhớ bài hay? Nhập tên + lưu nhanh..."
          style={{ flex: 1, background: 'none', border: 'none', fontSize: 13, padding: 0, borderRadius: 0, width: 'auto' }} />
        <button onClick={quickAIAdd} disabled={quickLoading} style={{ background: 'rgba(245,197,24,0.12)', border: '1px solid rgba(245,197,24,0.3)', borderRadius: 8, padding: '5px 10px', fontSize: 12, color: 'var(--accent)', whiteSpace: 'nowrap' }}>
          {quickLoading ? '⟳' : 'AI ✨'}
        </button>
        <button onClick={quickSave} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '5px 10px', fontSize: 12, color: 'var(--muted)' }}>Lưu</button>
      </div>

      {/* RECENTLY SUNG */}
      {tab === 'all' && recentlySung.length > 0 && (
        <div style={{ padding: '0 16px 16px' }}>
          <div style={{ fontSize: 12, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: 8 }}>
            🕐 Vừa hát gần đây
          </div>
          <div style={{ display: 'flex', gap: 8, overflowX: 'auto', scrollbarWidth: 'none', paddingBottom: 4 }}>
            {recentlySung.map(s => (
              <button key={s.id} onClick={() => openDetail(s)} style={{
                background: 'var(--surface)', border: '1px solid var(--border)',
                borderRadius: 12, padding: '8px 12px', whiteSpace: 'nowrap', flexShrink: 0,
                fontSize: 13, color: 'var(--text)', maxWidth: 160, overflow: 'hidden', textOverflow: 'ellipsis',
              }}>
                {s.title}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* FORGOTTEN SONGS */}
      {tab === 'all' && forgotten.length > 0 && (
        <div style={{ margin: '0 16px 16px', background: 'rgba(83,82,237,0.08)', border: '1px solid rgba(83,82,237,0.15)', borderRadius: 12, padding: '10px 12px' }}>
          <div style={{ fontSize: 11, color: '#7f7eff', fontWeight: 600, marginBottom: 6 }}>🧊 Lâu rồi chưa hát</div>
          {forgotten.map(s => (
            <button key={s.id} onClick={() => openDetail(s)} style={{
              display: 'block', width: '100%', textAlign: 'left', background: 'none',
              border: 'none', padding: '4px 0', fontSize: 13, color: 'var(--text)',
            }}>
              {s.title} <span style={{ fontSize: 11, color: 'var(--dim)' }}>— {s.artist || '—'}</span>
            </button>
          ))}
        </div>
      )}

      {/* SONG LIST */}
      <div style={{ fontSize: 12, color: 'var(--muted)', padding: '0 16px 10px', display: 'flex', justifyContent: 'space-between' }}>
        <span style={{ textTransform: 'uppercase', letterSpacing: '0.5px' }}>Danh sách</span>
        <span style={{ color: 'var(--dim)' }}>{filtered.length} bài</span>
      </div>

      <div style={{ padding: '0 12px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--dim)' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>🎵</div>
            <div>Chưa có bài nào</div>
            <div style={{ fontSize: 12, marginTop: 6 }}>Nhấn + để thêm bài đầu tiên</div>
          </div>
        ) : (
          filtered.map(s => <SongCard key={s.id} song={s} onClick={openDetail} />)
        )}
      </div>

      <div style={{ height: 90 }} />

      {/* FAB */}
      <button onClick={() => { setSelected(null); setModal('add') }} style={{
        position: 'fixed', bottom: 24, right: 24, width: 52, height: 52,
        background: 'var(--accent)', borderRadius: '50%', border: 'none',
        fontSize: 24, zIndex: 90, boxShadow: '0 4px 20px rgba(245,197,24,0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>+</button>

      {/* BOTTOM NAV */}
      <div style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 480, background: 'var(--surface)',
        borderTop: '1px solid var(--border)', display: 'flex',
        padding: '8px 0 env(safe-area-inset-bottom)',
      }}>
        {([
          ['/', '🎵', 'Nhạc'],
          ['/karaoke', '🎤', 'Karaoke'],
          ['/playlists', '📂', 'Playlist'],
          ['/settings', '⚙️', 'Cài đặt'],
        ] as const).map(([href, icon, label]) => (
          <a key={href} href={href} style={{
            flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center',
            padding: '4px 0', textDecoration: 'none', gap: 2,
          }}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            <span style={{ fontSize: 10, color: 'var(--muted)' }}>{label}</span>
          </a>
        ))}
      </div>

      <ToastProvider />

      {/* MODALS */}
      {(modal === 'add' || modal === 'edit') && (
        <Overlay>
          <SongForm initial={modal === 'edit' ? selected ?? undefined : undefined} onSave={handleSave} onClose={closeModal} />
        </Overlay>
      )}

      {modal === 'detail' && selected && (
        <Overlay>
          <SongDetail
            song={selected}
            onEdit={openEdit}
            onDelete={handleDelete}
            onMarkSung={handleMarkSung}
            onLyricsUpdate={handleLyricsUpdate}
            onClose={closeModal}
          />
        </Overlay>
      )}
    </div>
  )
}

export default function HomePage() {
  return <HomeContent />
}
