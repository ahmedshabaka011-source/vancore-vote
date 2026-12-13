# Vancore project vote (stand-alone site)

Anonymous vote between the demo projects: one vote per browser, which can be changed. Results open at the reveal time.

- Start it: double-click `Start vote site.bat` (or run `start_vote_lan.ps1`). It needs Python 3 on the PC. Teammates open `http://<this PC>:8770/`. A big-screen results view is at `/?results`.
- Projects: `projects.json` (slug, names, country, idea, accent). Pages are in `site/<slug>/`, PDFs in `pdf/`. The hop bar (`site/shared/switcher.js`) only shows these projects.
- Votes: `votes.json`. To reset the vote, stop the server and write `{}` into it.
- Firewall: the first time, Windows may ask to allow Python on port 8770. Allow it for Domain/Private networks.
- Online (any static host + Supabase): **start with `supabase/SETUP_SUPABASE.md`**.
- Results are locked until Monday 14 Dec 2026 00:00 (midnight Sun→Mon) Cairo (`vote_settings` in Supabase, `REVEAL` in `server.py` for the office server); voting closes then. Big screen: `/?results`.
- Add a project: put its page in `site/<slug>/` (with `assets/hero.jpg`), its PDF in `pdf/`, and add it to `projects.json`, the `PROJECTS` list at the top of the script in `index.html` and `projects` in Supabase `vote_settings`.
