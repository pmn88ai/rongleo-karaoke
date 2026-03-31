-- ============================================================
-- MIGRATION: Add app_id for multi-app Supabase isolation
-- Chạy trong Supabase SQL Editor
-- Safe: existing data defaults to 'karaoke', không mất data
-- ============================================================

-- 1. Thêm cột app_id vào songs (default = 'karaoke' → backward compatible)
alter table songs
  add column if not exists app_id text not null default 'karaoke';

-- 2. Thêm cột app_id vào playlists
alter table playlists
  add column if not exists app_id text not null default 'karaoke';

-- 3. Index mới: query theo (user_id, app_id) — cái này quan trọng nhất
create index if not exists songs_user_app_idx    on songs(user_id, app_id);
create index if not exists playlists_user_app_idx on playlists(user_id, app_id);

-- 4. Backfill: đảm bảo data cũ có app_id đúng
update songs    set app_id = 'karaoke' where app_id = '';
update playlists set app_id = 'karaoke' where app_id = '';

-- 5. playlist_songs KHÔNG cần app_id — nó isolate qua playlist
--    (RLS đã handle qua playlist.user_id join)

-- ============================================================
-- Verify: kiểm tra sau khi chạy
-- ============================================================
-- select app_id, count(*) from songs    group by app_id;
-- select app_id, count(*) from playlists group by app_id;
