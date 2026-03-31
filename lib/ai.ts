import { getSettings } from './storage'
import type { Song } from '@/types'

async function callAI(prompt: string): Promise<string> {
  const res = await fetch('/api/ai', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ prompt }),
  })
  if (!res.ok) throw new Error('AI API lỗi')
  const data = await res.json()
  return data.text || ''
}

function parseJSON<T>(raw: string): T | null {
  try {
    const clean = raw.replace(/```json|```/g, '').trim()
    return JSON.parse(clean)
  } catch {
    try {
      const m = raw.match(/\{[\s\S]*\}/)
      return m ? JSON.parse(m[0]) : null
    } catch {
      return null
    }
  }
}

export async function autofillSong(title: string): Promise<Partial<Song>> {
  const { ai } = getSettings()
  const prompt = ai.autofill_prompt.replace('{title}', title)
  const raw = await callAI(prompt)
  const json = parseJSON<Partial<Song>>(raw)
  if (!json) throw new Error('AI không trả về dữ liệu hợp lệ')
  return {
    title: json.title || title,
    artist: json.artist || '',
    composer: json.composer || '',
    genre: json.genre || '',
    moods: Array.isArray(json.moods) ? json.moods : [],
    difficulty: Number(json.difficulty) || 3,
    key_transpose: Number(json.key_transpose) || 0,
    signature_lyrics: Array.isArray(json.signature_lyrics) ? json.signature_lyrics : [],
    voice_range: json.voice_range || '',
  }
}

export async function generateLyrics(song: Song): Promise<string> {
  const { ai } = getSettings()
  const prompt = ai.lyrics_prompt
    .replace('{title}', song.title)
    .replace('{artist}', song.artist || 'ca sĩ Việt Nam')
  return callAI(prompt)
}
