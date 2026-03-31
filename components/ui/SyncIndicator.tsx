'use client'
import type { SyncStatus } from '@/types'

const labels: Record<SyncStatus, string> = {
  idle: '',
  syncing: '⟳ Đang sync...',
  success: '✓ Đã sync',
  error: '⚠ Lỗi sync',
}
const colors: Record<SyncStatus, string> = {
  idle: 'transparent',
  syncing: 'var(--muted)',
  success: 'var(--green)',
  error: 'var(--accent2)',
}

export function SyncIndicator({ status, lastSynced, onSync }: {
  status: SyncStatus
  lastSynced?: string
  onSync: () => void
}) {
  if (status === 'idle' && !lastSynced) return null
  return (
    <button
      onClick={onSync}
      style={{
        background: 'none',
        border: 'none',
        fontSize: 11,
        color: status === 'idle' ? 'var(--dim)' : colors[status],
        padding: '4px 8px',
        borderRadius: 6,
        display: 'flex',
        alignItems: 'center',
        gap: 4,
        whiteSpace: 'nowrap',
      }}
    >
      {status !== 'idle' ? labels[status] : lastSynced
        ? `Synced ${new Date(lastSynced).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })}`
        : ''}
    </button>
  )
}
