-- iampikapan.playlist database schema
create extension if not exists pgcrypto;

create table if not exists public.albums (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  artist text,
  created_at timestamptz not null default now()
);

create table if not exists public.tracks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  album_id uuid references public.albums(id) on delete set null,
  title text not null,
  lyrics text,
  storage_path text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.playlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  password_hash text not null,
  is_private boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.playlist_tracks (
  playlist_id uuid not null references public.playlists(id) on delete cascade,
  track_id uuid not null references public.tracks(id) on delete cascade,
  position integer not null default 0,
  primary key (playlist_id, track_id)
);

alter table public.albums enable row level security;
alter table public.tracks enable row level security;
alter table public.playlists enable row level security;
alter table public.playlist_tracks enable row level security;

-- No anonymous table access. Admin API verifies a Supabase Auth session,
-- then uses the server-only service role key for owner-scoped operations.
create policy "owners manage albums" on public.albums for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owners manage tracks" on public.tracks for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owners manage playlists" on public.playlists for all to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "owners manage playlist tracks" on public.playlist_tracks for all to authenticated
  using (exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = auth.uid()))
  with check (exists (select 1 from public.playlists p where p.id = playlist_id and p.user_id = auth.uid()));

insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('private-audio','private-audio',false,52428800,array['audio/mpeg','audio/mp4','audio/aac','audio/wav','audio/ogg','audio/flac','audio/x-m4a'])
on conflict (id) do update set public=false, file_size_limit=52428800;

-- Storage stays private. Only server routes using the service-role key can issue short-lived signed playback URLs.
