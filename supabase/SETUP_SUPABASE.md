# Online vote with Supabase: hand-over steps (~10 min)

The website is plain files (any static host). Votes are saved in a Supabase database. Results stay locked until **Monday 14 Dec 2026, 10:00 Cairo time**; voting closes at the same moment.

## 1. Database (Supabase)
1. supabase.com > the project (or New project; any region, free plan is enough).
2. **SQL Editor > New query**: paste all of `setup.sql` from this folder and click **Run**. The last line should show `"total": 0` and `"revealed": false`.
3. Set the secret peek word (new query, Run):
   `update public.vote_settings set admin_key = 'your-secret-word' where id = 1;`
4. **Project Settings > API** (or the **Connect** button): copy the **Project URL** and the **anon / publishable** key. Never use the `service_role` / secret key in the page.

## 2. Website
1. Open `config.js` in the main folder and paste both values:
   `supabaseUrl: "https://xxxx.supabase.co",`  `supabaseKey: "eyJ..."`
2. Upload the folder's contents to a static host with `index.html` at the top:
   - **GitHub Pages**: repo > Settings > Pages > Deploy from branch `main`, `/ (root)`. Free plan needs a public repo.
   - Or Netlify / Vercel / Cloudflare Pages: drag the folder in.
3. Test: open the link, vote once. In Supabase **Table Editor > votes** the row appears. Delete it (or run `delete from public.votes;`).

## Links
- Voting: the site link.
- Monday screen: `<link>/?results`. Countdown; at 10:00 the **اكشف النتيجة** button appears and reveals last place to first.
- Private peek any time: `<link>/?results&key=your-secret-word`. Don't share it.
- Raw votes: Table Editor > `votes` (random browser id, project, comment, time).

## Changes later
- Reveal time: `update public.vote_settings set reveal_at = '2026-12-14 10:00:00+02' where id = 1;`
- Start over: `delete from public.votes where true;` (Supabase asks to confirm)
- Add a project: add its slug to `projects` in `vote_settings` (`update public.vote_settings set projects = array['canyon','terraces','island','siwa','new'] where id = 1;`) and see the main README.

## Good to know
- The anon key is public by design: the tables are locked, it can only call `vote_results` and `cast_vote`.
- Free Supabase projects pause after a week with no use: open the dashboard before Monday if it has been quiet.
- One vote per browser. A second browser could vote twice; fine for a team vote, not a public poll.
- With `config.js` left empty the page uses the office server (`Start vote site.bat`) instead, with the same Monday lock.
