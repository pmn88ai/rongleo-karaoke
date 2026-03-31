'use client'
import { useState } from 'react'
import { createClient } from '@/lib/supabase'

export default function LoginPage() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleLogin() {
    if (!email.trim()) return
    setLoading(true)
    setError('')
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.signInWithOtp({
        email: email.trim(),
        options: {
          emailRedirectTo: `${location.origin}/auth/callback`,
        },
      })
      if (error) throw error
      setSent(true)
    } catch (e: any) {
      setError(e.message || 'Lỗi, thử lại nhé')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh', background: 'var(--bg)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div style={{ width: '100%', maxWidth: 360, textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>🎤</div>
        <div style={{ fontSize: 22, fontWeight: 700, marginBottom: 4 }}>
          <span style={{ color: 'var(--accent)' }}>Kho Nhạc</span> Karaoke
        </div>
        <div style={{ fontSize: 13, color: 'var(--muted)', marginBottom: 32 }}>
          Đăng nhập để sync bài hát trên mọi thiết bị
        </div>

        {sent ? (
          <div style={{ background: 'rgba(46,213,115,0.1)', border: '1px solid rgba(46,213,115,0.3)', borderRadius: 14, padding: 24 }}>
            <div style={{ fontSize: 32, marginBottom: 10 }}>📬</div>
            <div style={{ fontWeight: 600, marginBottom: 6 }}>Kiểm tra email!</div>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>
              Tao đã gửi magic link đến <strong>{email}</strong>.<br />
              Bấm vào link trong email là đăng nhập ngay.
            </div>
          </div>
        ) : (
          <>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleLogin()}
              placeholder="email@của.mày"
              style={{ marginBottom: 12, fontSize: 15 }}
            />
            {error && <div style={{ fontSize: 12, color: 'var(--accent2)', marginBottom: 10 }}>{error}</div>}
            <button onClick={handleLogin} disabled={loading || !email.trim()} style={{
              width: '100%', background: 'var(--accent)', border: 'none',
              borderRadius: 12, padding: 14, fontSize: 15, fontWeight: 700, color: '#000',
              opacity: loading || !email.trim() ? 0.6 : 1,
            }}>
              {loading ? '⟳ Đang gửi...' : '✉️ Gửi Magic Link'}
            </button>
            <div style={{ marginTop: 12, fontSize: 12, color: 'var(--dim)' }}>
              Không cần mật khẩu — tao gửi link vào email là xong
            </div>
          </>
        )}

        <a href="/" style={{ display: 'block', marginTop: 24, fontSize: 13, color: 'var(--muted)', textDecoration: 'none' }}>
          ← Dùng không cần đăng nhập (chỉ lưu local)
        </a>
      </div>
    </div>
  )
}
