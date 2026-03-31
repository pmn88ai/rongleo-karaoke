'use client'
import { useState, useEffect, useRef } from 'react'
import { getSettings, saveSettings, exportData, importData, getSongs } from '@/lib/storage'
import { syncAll } from '@/lib/sync'
import { createClient } from '@/lib/supabase'
import type { AppSettings, ExportData } from '@/types'

export default function SettingsPage() {
  const [settings, setSettings] = useState<AppSettings | null>(null)
  const [user, setUser] = useState<{ email?: string } | null>(null)
  const [msg, setMsg] = useState('')
  const [syncing, setSyncing] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    setSettings(getSettings())
    createClient().auth.getUser().then(({ data }) => setUser(data.user))
  }, [])

  function flash(m: string) { setMsg(m); setTimeout(() => setMsg(''), 3000) }

  function saveAI() {
    if (!settings) return
    saveSettings(settings)
    flash('✅ Đã lưu cài đặt AI!')
  }

  function doExport() {
    const data = exportData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `kho-nhac-backup-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    flash('📦 Đã xuất file backup!')
  }

  function doImport(mode: 'merge' | 'overwrite') {
    fileRef.current?.click()
    const handler = async (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0]
      if (!file) return
      try {
        const text = await file.text()
        const data: ExportData = JSON.parse(text)
        importData(data, mode)
        flash(`✅ Import thành công (${mode === 'merge' ? 'merge' : 'ghi đè'})! ${data.songs.length} bài.`)
      } catch {
        flash('❌ File không hợp lệ!')
      }
      fileRef.current!.value = ''
      fileRef.current!.removeEventListener('change', handler)
    }
    fileRef.current?.addEventListener('change', handler)
  }

  async function doSync() {
    setSyncing(true)
    try {
      const r = await syncAll()
      flash(`✅ Sync xong! ${r.pushed} bài đã push.${r.errors ? ` ${r.errors} lỗi.` : ''}`)
    } catch {
      flash('❌ Sync thất bại')
    } finally {
      setSyncing(false)
    }
  }

  async function doLogout() {
    await createClient().auth.signOut()
    setUser(null)
    flash('👋 Đã đăng xuất')
  }

  if (!settings) return null
  const songs = getSongs()

  return (
    <div style={{ maxWidth: 480, margin: '0 auto', minHeight: '100vh', background: 'var(--bg)', padding: '0 0 100px' }}>

      {/* Header */}
      <div style={{ background: 'var(--surface)', borderBottom: '1px solid var(--border)', padding: '16px 16px 16px', display: 'flex', alignItems: 'center', gap: 12, position: 'sticky', top: 0, zIndex: 10 }}>
        <a href="/" style={{ fontSize: 18, color: 'var(--muted)', textDecoration: 'none' }}>←</a>
        <div style={{ fontSize: 17, fontWeight: 700 }}>⚙️ Cài đặt</div>
      </div>

      <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Flash message */}
        {msg && (
          <div style={{ background: 'rgba(46,213,115,0.12)', border: '1px solid rgba(46,213,115,0.3)', borderRadius: 10, padding: '10px 14px', fontSize: 13, color: 'var(--green)' }}>
            {msg}
          </div>
        )}

        {/* Stats */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--muted)' }}>📊 THỐNG KÊ</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
            {[
              { label: 'Tổng bài', value: songs.length },
              { label: 'Bài tủ', value: songs.filter(s => s.status === 'bai_tu').length },
              { label: 'Đã hát', value: songs.filter(s => s.sing_count > 0).length },
            ].map(s => (
              <div key={s.label} style={{ background: 'var(--surface2)', borderRadius: 10, padding: '10px 4px' }}>
                <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--accent)' }}>{s.value}</div>
                <div style={{ fontSize: 10, color: 'var(--dim)' }}>{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Account */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--muted)' }}>🔐 TÀI KHOẢN</div>
          {user ? (
            <>
              <div style={{ fontSize: 14, marginBottom: 12 }}>✅ Đã đăng nhập: <strong>{user.email}</strong></div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={doSync} disabled={syncing} style={{ flex: 1, background: 'rgba(83,82,237,0.15)', border: '1px solid rgba(83,82,237,0.3)', borderRadius: 10, padding: 11, fontSize: 13, color: '#7f7eff' }}>
                  {syncing ? '⟳ Đang sync...' : '⟳ Sync ngay'}
                </button>
                <button onClick={doLogout} style={{ flex: 1, background: 'rgba(255,71,87,0.1)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: 10, padding: 11, fontSize: 13, color: 'var(--accent2)' }}>
                  Đăng xuất
                </button>
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 12 }}>Chưa đăng nhập — data chỉ lưu trên thiết bị này</div>
              <a href="/login" style={{ display: 'block', background: 'var(--accent)', borderRadius: 10, padding: 12, textAlign: 'center', fontSize: 14, fontWeight: 700, color: '#000', textDecoration: 'none' }}>
                🔑 Đăng nhập để sync
              </a>
            </>
          )}
        </div>

        {/* Theme */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 12, color: 'var(--muted)' }}>🌗 GIAO DIỆN</div>
          <div style={{ display: 'flex', gap: 8 }}>
            {(['dark', 'light'] as const).map(t => (
              <button key={t} onClick={() => {
                const s = { ...settings, theme: t }
                setSettings(s); saveSettings(s)
                document.documentElement.setAttribute('data-theme', t)
              }} style={{
                flex: 1, padding: 11, borderRadius: 10, fontSize: 13, fontWeight: 600,
                border: '1px solid', cursor: 'pointer',
                borderColor: settings.theme === t ? 'var(--accent)' : 'var(--border)',
                background: settings.theme === t ? 'rgba(245,197,24,0.12)' : 'var(--surface2)',
                color: settings.theme === t ? 'var(--accent)' : 'var(--muted)',
              }}>
                {t === 'dark' ? '🌙 Tối' : '☀️ Sáng'}
              </button>
            ))}
          </div>
        </div>

        {/* Export / Import */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: 'var(--muted)' }}>📦 BACKUP / RESTORE</div>
          <div style={{ fontSize: 12, color: 'var(--dim)', marginBottom: 12 }}>Phao cứu sinh nếu mất data</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button onClick={doExport} style={{ background: 'rgba(46,213,115,0.1)', border: '1px solid rgba(46,213,115,0.25)', borderRadius: 10, padding: 12, fontSize: 13, color: 'var(--green)', fontWeight: 600 }}>
              📤 Export JSON ({songs.length} bài)
            </button>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <button onClick={() => doImport('merge')} style={{ background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 10, padding: 11, fontSize: 13, color: 'var(--text)' }}>
                📥 Import (merge)
              </button>
              <button onClick={() => doImport('overwrite')} style={{ background: 'rgba(255,71,87,0.08)', border: '1px solid rgba(255,71,87,0.2)', borderRadius: 10, padding: 11, fontSize: 13, color: 'var(--accent2)' }}>
                ⚠️ Import (ghi đè)
              </button>
            </div>
          </div>
          <input ref={fileRef} type="file" accept=".json" style={{ display: 'none' }} />
        </div>

        {/* AI Settings */}
        <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 16 }}>
          <div style={{ fontSize: 13, fontWeight: 600, marginBottom: 4, color: 'var(--muted)' }}>🤖 AI SETTINGS</div>
          <div style={{ fontSize: 12, color: 'var(--dim)', marginBottom: 14 }}>Chỉnh prompt theo gu của mày</div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>Autofill Prompt (dùng {'{title}'} cho tên bài)</label>
            <textarea
              value={settings.ai.autofill_prompt}
              onChange={e => setSettings(s => s ? { ...s, ai: { ...s.ai, autofill_prompt: e.target.value } } : s)}
              rows={7}
              style={{ fontSize: 12, lineHeight: 1.6, resize: 'vertical' }}
            />
          </div>

          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, color: 'var(--muted)', marginBottom: 6 }}>Lyrics Prompt (dùng {'{title}'} và {'{artist}'})</label>
            <textarea
              value={settings.ai.lyrics_prompt}
              onChange={e => setSettings(s => s ? { ...s, ai: { ...s.ai, lyrics_prompt: e.target.value } } : s)}
              rows={5}
              style={{ fontSize: 12, lineHeight: 1.6, resize: 'vertical' }}
            />
          </div>

          <button onClick={saveAI} style={{ width: '100%', background: 'var(--accent)', border: 'none', borderRadius: 10, padding: 12, fontSize: 14, fontWeight: 700, color: '#000' }}>
            💾 Lưu AI Settings
          </button>
        </div>

      </div>

      {/* Bottom nav */}
      <div style={{ position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)', width: '100%', maxWidth: 480, background: 'var(--surface)', borderTop: '1px solid var(--border)', display: 'flex', padding: '8px 0' }}>
        {([['/', '🎵', 'Nhạc'], ['/karaoke', '🎤', 'Karaoke'], ['/playlists', '📂', 'Playlist'], ['/settings', '⚙️', 'Cài đặt']] as const).map(([href, icon, label]) => (
          <a key={href} href={href} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '4px 0', textDecoration: 'none', gap: 2 }}>
            <span style={{ fontSize: 20 }}>{icon}</span>
            <span style={{ fontSize: 10, color: href === '/settings' ? 'var(--accent)' : 'var(--muted)' }}>{label}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
