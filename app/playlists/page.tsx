'use client'
import { useState, useEffect } from 'react'
import { getPlaylists, savePlaylist, deletePlaylist, getSongs, getPlaylistSongIds, addSongToPlaylist, removeSongFromPlaylist } from '@/lib/storage'
import type { Playlist, Song } from '@/types'
import { APP_ID } from '@/lib/constants'

export default function PlaylistsPage() {
  const [playlists, setPlaylists] = useState<Playlist[]>([])
  const [songs, setSongs] = useState<Song[]>([])
  const [selected, setSelected] = useState<Playlist | null>(null)
  const [newName, setNewName] = useState('')
  const [creating, setCreating] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    setPlaylists(getPlaylists())
    setSongs(getSongs())
  }, [])

  function flash(m: string) { setMsg(m); setTimeout(() => setMsg(''), 2500) }
  function reload() { setPlaylists(getPlaylists()) }

  function createPlaylist() {
    if (!newName.trim()) return
    const now = new Date().toISOString()
    const pl: Playlist = { id: crypto.randomUUID(), app_id: APP_ID, name: newName.trim(), created_at: now, updated_at: now, is_synced: false }
    savePlaylist(pl)
    setNewName('')
    setCreating(false)
    reload()
    flash('✅ Tạo playlist: ' + pl.name)
  }

  function doDelete(id: string) {
    if (!confirm('Xóa playlist này?')) return
    deletePlaylist(id)
    if (selected?.id === id) setSelected(null)
    reload()
    flash('🗑 Đã xóa')
  }

  const selectedSongIds = selected ? getPlaylistSongIds(selected.id) : []
  const selectedSongs = selectedSongIds.map(id => songs.find(s => s.id === id)).filter(Boolean) as Song[]

  function toggleSong(songId: string) {
    if (!selected) return
    if (selectedSongIds.includes(songId)) removeSongFromPlaylist(selected.id, songId)
    else addSongToPlaylist(selected.id, songId)
    reload()
    setSelected(s => s ? { ...s } : s) // force re-render
  }

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: 'var(--bg)', paddingBottom: 80 }}>

      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '16px', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 10 }}>
        <a href="/" style={{ fontSize: 18, color: 'var(--muted)', textDecoration: 'none' }}>←</a>
        <div style={{ fontSize: 17, fontWeight: 700, flex: 1 }}>📂 Playlist</div>
        <button onClick={() => setCreating(!creating)} style={{ background: 'var(--accent)', border: 'none', borderRadius: 8, padding: '7px 14px', fontSize: 13, fontWeight: 700, color: '#000' }}>+ Tạo</button>
      </div>

      <div style={{ padding: 16 }}>
        {msg && <div style={{ background: 'rgba(46,213,115,0.12)', border: '1px solid rgba(46,213,115,0.25)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--green)', marginBottom: 12 }}>{msg}</div>}

        {creating && (
          <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 14, marginBottom: 16, display: 'flex', gap: 8 }}>
            <input value={newName} onChange={e => setNewName(e.target.value)} onKeyDown={e => e.key === 'Enter' && createPlaylist()} placeholder="Tên playlist... (VD: Đi nhậu)" style={{ flex: 1 }} autoFocus />
            <button onClick={createPlaylist} style={{ background: 'var(--accent)', border: 'none', borderRadius: 8, padding: '0 14px', fontWeight: 700, color: '#000', fontSize: 13 }}>Tạo</button>
          </div>
        )}

        {/* Playlist list or detail */}
        {selected ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <button onClick={() => setSelected(null)} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 8, padding: '6px 10px', fontSize: 13, color: 'var(--muted)' }}>←</button>
              <div style={{ fontWeight: 700, fontSize: 16, flex: 1 }}>{selected.name}</div>
              <span style={{ fontSize: 12, color: 'var(--dim)' }}>{selectedSongIds.length} bài</span>
            </div>

            {selectedSongs.length > 0 && (
              <div style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Trong playlist</div>
                {selectedSongs.map(s => (
                  <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                    <div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{s.title}</div>
                      <div style={{ fontSize: 12, color: 'var(--muted)' }}>{s.artist}</div>
                    </div>
                    <button onClick={() => toggleSong(s.id)} style={{ background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: 8, padding: '5px 10px', fontSize: 12, color: 'var(--accent2)' }}>- Xóa</button>
                  </div>
                ))}
              </div>
            )}

            <div style={{ fontSize: 11, color: 'var(--muted)', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Thêm bài</div>
            {songs.filter(s => !selectedSongIds.includes(s.id)).map(s => (
              <div key={s.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{s.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{s.artist}</div>
                </div>
                <button onClick={() => toggleSong(s.id)} style={{ background: 'rgba(46,213,115,0.1)', border: '1px solid rgba(46,213,115,0.25)', borderRadius: 8, padding: '5px 10px', fontSize: 12, color: 'var(--green)' }}>+ Thêm</button>
              </div>
            ))}
          </>
        ) : (
          <>
            {playlists.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--dim)' }}>
                <div style={{ fontSize: 36, marginBottom: 12 }}>📂</div>
                <div>Chưa có playlist nào</div>
                <div style={{ fontSize: 12, marginTop: 6 }}>Nhấn "+ Tạo" để bắt đầu</div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {playlists.map(pl => {
                  const count = getPlaylistSongIds(pl.id).length
                  return (
                    <div key={pl.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer' }}
                      onClick={() => setSelected(pl)}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 600 }}>{pl.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>{count} bài</div>
                      </div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button onClick={e => { e.stopPropagation(); doDelete(pl.id) }} style={{ background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: 8, padding: '5px 10px', fontSize: 12, color: 'var(--accent2)' }}>🗑</button>
                        <span style={{ fontSize: 18, color: 'var(--dim)' }}>›</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, background: 'var(--surface)', borderTop: '1px solid var(--border)', display: 'flex', padding: '8px 0' }}>
        {([['/', '🎵', 'Nhạc'], ['/karaoke', '🎤', 'Karaoke'], ['/playlists', '📂', 'Playlist'], ['/settings', '⚙️', 'Cài đặt']] as const).map(([href, icon, label]) => (
          <a key={href} href={href} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4px 0', textDecoration: 'none', gap: 2 }}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            <span style={{ fontSize: 10, color: href === '/playlists' ? 'var(--accent)' : 'var(--muted)' }}>{label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
