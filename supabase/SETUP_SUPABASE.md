# Vote setup: Supabase + Google sign-in

Static site (GitHub Pages) + Supabase database. Every vote needs a Google sign-in: one vote per Google account, on any browser or device. The votes table stores only a scrambled code, never the email. Results stay locked until **Mon 14 Dec 2026, 00:00 (midnight Sun→Mon) Cairo**; voting closes then.

## 1. Database
SQL Editor > New query: paste all of `setup.sql`, Run (Supabase asks to confirm: OK). Safe to run again.

## 2. Supabase return address
Authentication > URL Configuration:
- Site URL: the site link, e.g. `https://<user>.github.io/vancore-vote/`
- Redirect URLs > Add: the same link + `**`

## 3. Google sign-in key
1. console.cloud.google.com > new project `Vancore Vote`.
2. **Google Auth Platform** (OAuth consent screen): External, app name, your email. Under Audience click **Publish app** (otherwise only listed test users can sign in).
3. **Clients > Create client**: Web application. Authorized redirect URI = the **Callback URL** shown in Supabase > Authentication > Sign In / Providers > Google (`https://<ref>.supabase.co/auth/v1/callback`).
4. Copy the Client ID and Client secret.
5. Supabase > Sign In / Providers > **Google**: turn on, paste Client ID and secret, Save.

## 4. Site
`config.js`: `supabaseUrl` + the **anon public** key (Project Settings > API Keys > Legacy). Upload the folder; GitHub > Settings > Pages > `main` / root.

## Links
- Vote: the site link. Reveal screen: `<link>/?results` (button **اكشف النتيجة** at midnight).
- Optional peek: `update public.vote_settings set admin_key = 'word' where id = 1;` then `<link>/?results&key=word`.

## Changes later
- Reveal: `update public.vote_settings set reveal_at = '2026-12-14 00:00:00+02' where id = 1;`
- Start over: `delete from public.votes where true;`
- Projects: `update public.vote_settings set projects = array['canyon','terraces','island','siwa'] where id = 1;` (+ README).

## Good to know
- Someone with two Google accounts could still vote twice; nothing short of company accounts stops that.
- The anon key is public by design: tables are locked; it can only read the locked results. Voting needs a Google session.
- Free Supabase projects pause after a week unused.
- `config.js` empty = office-server mode (`Start vote site.bat`, one vote per browser).
