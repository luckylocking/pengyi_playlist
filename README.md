# iampikapan.playlist

A private music archive built with Next.js 15 and Supabase.

## Features
- Admin sign-in using Supabase Auth (no public sign-up UI)
- Create albums and upload audio files with lyrics
- Audio stored in a private Supabase Storage bucket
- Create password-protected playlist share links
- Listeners can only read playlist tracks and play audio; no editing endpoints are exposed
- Share passwords are bcrypt-hashed; listener sessions use a 12-hour HttpOnly cookie
- Audio is streamed through a 90-second signed URL after playlist membership verification

## Setup
1. Create a Supabase project.
2. Run `supabase/schema.sql` in Supabase SQL Editor.
3. In Supabase Auth, disable public sign-ups and manually create your administrator user.
4. Copy `.env.example` to `.env.local` and fill in all values.
5. Install dependencies with `npm install`, then run `npm run dev`.
6. Deploy this Next.js app to Vercel and add the same environment variables.

## Environment variables
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` (server only; never expose publicly)
- `SHARE_TOKEN_SECRET` (at least 32 random characters)
- `NEXT_PUBLIC_SITE_URL` (your deployed HTTPS URL)

## Important
This repository contains application source code only. It does not contain your music files, Supabase credentials, or a configured hosted database. Do not commit `.env.local` or service-role keys. The first version automatically adds all existing tracks to each new playlist. Upload size is limited to 50 MB per file.
