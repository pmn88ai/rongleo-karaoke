# 🎤 Kho Nhạc Karaoke

App quản lý bài hát cá nhân — local-first, sync Supabase, AI-powered.

## Setup (5 bước)

### 1. Clone & install
```bash
git clone <repo>
cd kho-nhac-karaoke
npm install
```

### 2. Tạo Supabase project
1. Vào https://supabase.com → New project
2. **SQL Editor** → paste toàn bộ nội dung `supabase-schema.sql` → Run
3. **Settings → API** → copy `Project URL` và `anon key`
4. **Authentication → URL Configuration** → thêm `https://your-domain.vercel.app/**` vào Redirect URLs

### 3. Lấy Anthropic API key
1. Vào https://console.anthropic.com/
2. API Keys → Create key

### 4. Tạo .env.local
```bash
cp .env.example .env.local
# Điền các giá trị vào .env.local
```

### 5. Dev hoặc deploy
```bash
# Local dev
npm run dev

# Deploy Vercel
vercel --prod
# Nhớ set env vars trong Vercel dashboard
```

## Deploy Vercel

```bash
# Lần đầu
vercel

# Set env vars (hoặc qua dashboard)
vercel env add NEXT_PUBLIC_SUPABASE_URL
vercel env add NEXT_PUBLIC_SUPABASE_ANON_KEY
vercel env add ANTHROPIC_API_KEY
vercel env add NEXT_PUBLIC_SITE_URL

# Deploy production
vercel --prod
```

## Architecture

```
Local-first:
  User action → localStorage (instant) → background sync → Supabase

Pages:
  /           - Danh sách bài, quick add, filter, mood
  /karaoke    - Combat mode: search + copy + YouTube
  /playlists  - Manual playlists
  /settings   - AI prompts, export/import, account
  /login      - Magic link auth
```

## Features

- ✅ CRUD bài hát với Personal Layer (key, giọng, notes, status)
- ✅ AI Autofill từ tên bài (structured JSON)
- ✅ AI Generate lyrics (editable, hybrid)
- ✅ Quick Add (1 field, Enter, AI ✨)
- ✅ Karaoke Mode — max 2 tap, copy tên, mở YouTube
- ✅ Random bài tủ 🎲
- ✅ Recently sung + Forgotten songs
- ✅ Playlists thủ công
- ✅ Export/Import JSON (merge & overwrite)
- ✅ Dark/Light theme
- ✅ Magic link auth (no password)
- ✅ Multi-device sync (local-first, Supabase backup)
- ✅ Offline-first (đọc & sửa không cần mạng)
