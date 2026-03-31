-- ============================================================
-- KHO NHẠC KARAOKE — Supabase Schema
-- Chạy trong Supabase SQL Editor: https://supabase.com/dashboard/project/_/sql
-- ============================================================

-- Enable UUID extension (thường đã có sẵn)
create extension if not exists "uuid-ossp";

-- ── SONGS ──────────────────────────────────────────────────

create table songs (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid references auth.users(id) on delete cascade not null,
  title         text not null,
  artist        text default '',
  artist_pref   text default '',
  composer      text default '',
  genre         text default '',
  moods         jsonb default '[]'::jsonb,
  difficulty    int default 0 check (difficulty between 0 and 5),
  voice_range   text default '',
  key_transpose int default 0 check (key_transpose between -6 and 6),
  personal_notes text default '',
  self_rating   int default 0 check (self_rating between 0 and 5),
  status        text default 'chua_thuoc' check (status in ('chua_thuoc', 'hat_on', 'bai_tu')),
  signature_lyrics jsonb default '[]'::jsonb,
  full_lyrics   text default '',
  youtube_url   text default '',
  last_sung_at  timestamptz,
  sing_count    int default 0,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

-- RLS: mỗi user chỉ thấy bài của mình
alter table songs enable row level security;

create policy "songs: owner select" on songs for select using (auth.uid() = user_id);
create policy "songs: owner insert" on songs for insert with check (auth.uid() = user_id);
create policy "songs: owner update" on songs for update using (auth.uid() = user_id);
create policy "songs: owner delete" on songs for delete using (auth.uid() = user_id);

-- Index cho query nhanh
create index songs_user_id_idx on songs(user_id);
create index songs_status_idx on songs(user_id, status);
create index songs_updated_at_idx on songs(user_id, updated_at desc);

-- ── PLAYLISTS ──────────────────────────────────────────────

create table playlists (
  id          uuid primary key default uuid_generate_v4(),
  user_id     uuid references auth.users(id) on delete cascade not null,
  name        text not null,
  description text default '',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table playlists enable row level security;

create policy "playlists: owner select" on playlists for select using (auth.uid() = user_id);
create policy "playlists: owner insert" on playlists for insert with check (auth.uid() = user_id);
create policy "playlists: owner update" on playlists for update using (auth.uid() = user_id);
create policy "playlists: owner delete" on playlists for delete using (auth.uid() = user_id);

create index playlists_user_id_idx on playlists(user_id);

-- ── PLAYLIST_SONGS ─────────────────────────────────────────

create table playlist_songs (
  id          uuid primary key default uuid_generate_v4(),
  playlist_id uuid references playlists(id) on delete cascade not null,
  song_id     uuid references songs(id) on delete cascade not null,
  position    int default 0,
  unique(playlist_id, song_id)
);

alter table playlist_songs enable row level security;

-- playlist_songs RLS qua join với playlists
create policy "playlist_songs: owner select" on playlist_songs for select
  using (exists (select 1 from playlists where id = playlist_id and user_id = auth.uid()));
create policy "playlist_songs: owner insert" on playlist_songs for insert
  with check (exists (select 1 from playlists where id = playlist_id and user_id = auth.uid()));
create policy "playlist_songs: owner delete" on playlist_songs for delete
  using (exists (select 1 from playlists where id = playlist_id and user_id = auth.uid()));

create index playlist_songs_playlist_idx on playlist_songs(playlist_id, position);

-- ── updated_at trigger ─────────────────────────────────────

create or replace function update_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger songs_updated_at before update on songs
  for each row execute function update_updated_at();

create trigger playlists_updated_at before update on playlists
  for each row execute function update_updated_at();
