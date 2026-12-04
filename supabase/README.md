# WatchoSpec — Supabase Setup Guide

1. Create a new project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run `supabase/migrations/0001_phase1.sql`.
3. Copy `.env.local.example` to `.env.local` and fill in:
   - `OWNER_EMAIL=somkhandai09@gmail.com`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (and/or `NEXT_PUBLIC_SUPABASE_ANON_KEY`)
   - `SUPABASE_SERVICE_ROLE_KEY`
4. In Supabase **Authentication -> URL Configuration**, add:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/api/auth/callback`
5. *(Optional)* To enable Google Login:
   - Configure Google OAuth Client ID & Secret under **Authentication -> Providers -> Google**.
   - Set `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` in `.env.local`.
6. Sign up or log in using `somkhandai09@gmail.com`. The database trigger automatically assigns `role = 'owner'` to this email only, and `/owner` verifies both the authenticated Supabase email and `profiles.role = 'owner'` server-side.
