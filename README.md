# For Hamza & Rabia

A private romantic task-card game for two partners, built with Next.js App Router, TypeScript, Tailwind CSS, Supabase Auth, Postgres, and Storage.

## Local Setup

1. Copy `.env.example` to `.env.local`.
2. Fill in:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SITE_PASSWORD`
3. Run `supabase/schema.sql` in your Supabase SQL editor.
4. Create two Supabase Auth users manually.
5. Insert matching rows into `profiles` using those Auth user ids, with `username` set to `hamza` and `rabia`, and `password_set` set to `false`.
6. Visit `/`, unlock the site, then use the first-time password form for each account.

## Included Routes

- `/` shared site password gate
- `/login` Hamza/Rabia personal login and first-password setup
- `/board` shared anonymous shuffled task board
- `/dashboard` card creation and active-card management
- `/dashboard/archive` creator-only archived-card management

## Notes

- The Complete button is available immediately.
- Cards default to the other partner as assignee.
- Uploaded card images are removed from Supabase Storage when the creator deletes the card.
- A soft local tick sound is bundled at `public/sounds/tick.wav`.
