# iampikapan.playlist

Cyber-styled private music library starter built with Next.js + Supabase.

## Included in this first version

- Admin sign-in using Supabase Auth (no public sign-up UI)
- Album creation
- Audio upload into a **private** Supabase Storage bucket
- Track metadata and editable lyrics field at upload time
- Password-protected playlist share links
- Read-only listener page with track playback and lyrics
- 12-hour HttpOnly share-session cookie; password hashes use bcrypt
- Signed audio URLs are short-lived (90 seconds) and only issued for tracks in that playlist

The first share-list creation automatically includes all tracks owned by the admin. Playlist track selection/reordering, cover-art upload, track editing/deletion, and synchronized lyrics are planned follow-up admin features.

## Requirements

- Node.js 20.9+
- A Supabase project
- A Vercel account (or another Node hosting provider) for public deployment

## 1. Configure Supabase

1. Create a new Supabase project.
2. Open **SQL Editor** and run `supabase/schema.sql`.
3. In **Authentication → Providers / Sign In**, keep Email enabled.
4. Disable public sign-ups. Create your own admin account manually in **Authentication → Users** (or use a secure invite flow).
5. Copy the project URL, anon/public key, and service-role key from **Project Settings → API**.
6. Keep the `private-audio` bucket private. The SQL creates it as private.

## 2. Configure and run locally

```bash
npm install
cp .env.example .env.local
```

Fill `.env.local`:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY` — server only; never expose this in a `NEXT_PUBLIC_` variable.
- `SHARE_TOKEN_SECRET` — generate a random secret of at least 32 characters.
- `NEXT_PUBLIC_SITE_URL` — `http://localhost:3000` locally.

Then:

```bash
npm run dev
```

Open `http://localhost:3000`, sign in with the admin account, create an album, upload tracks, then create a password-protected share link.

## 3. Deploy publicly

1. Push this folder to a private GitHub repository.
2. Import it into Vercel.
3. Add the same environment variables in Vercel → Project → Settings → Environment Variables.
4. Set `NEXT_PUBLIC_SITE_URL` to your deployed HTTPS domain.
5. Deploy. Use HTTPS only for the live site.

## Security notes

- Never commit `.env.local` or share the service-role key.
- The service-role key is used only by server routes and bypasses RLS, so protect it carefully.
- Share passwords are hashed with bcrypt and are not stored in plaintext.
- Listener access is scoped to one playlist using a signed, HttpOnly cookie. Audio URLs are signed for 90 seconds and are issued only after checking playlist membership.
- A shared link is still a bearer credential: anyone who has both the link and password can listen. Do not distribute the password publicly.
- Browser playback can be recorded by a determined listener; no website can fully prevent external recording of audio that a person is allowed to hear.
- Set reasonable storage quotas and review Supabase usage/billing before uploading large libraries.

## Current limitations

This is a deployable starter, not a hosted live service yet. It needs your own Supabase project and hosting deployment. The current first version automatically adds all of your tracks to each newly created playlist; fine-grained playlist selection/reordering is a planned next step. Upload limit is configured to 50 MB per file in the SQL; adjust it if your plan and needs allow.
