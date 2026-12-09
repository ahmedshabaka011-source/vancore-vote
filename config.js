/* Vancore vote settings. See supabase/SETUP_SUPABASE.md.
   Supabase > Project Settings > API (or "Connect"): paste the Project URL and the anon / publishable key.
   The anon key is meant to be public: it can only call the two vote functions, nothing else.
   Leave both empty to use the office server instead (Start vote site.bat).
   The reveal time and the secret peek word live in the database, so nobody can change them from the page. */
window.VOTE_CONFIG = {
  supabaseUrl: "https://gzhsennkuaffabcqtvjc.supabase.co",
  supabaseKey: ""       // the anon / publishable key
};
