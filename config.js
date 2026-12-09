/* Vancore vote settings. See supabase/SETUP_SUPABASE.md.
   Supabase > Project Settings > API (or "Connect"): paste the Project URL and the anon / publishable key.
   The anon key is meant to be public: it can only call the two vote functions, nothing else.
   Leave both empty to use the office server instead (Start vote site.bat).
   The reveal time and the secret peek word live in the database, so nobody can change them from the page. */
window.VOTE_CONFIG = {
  supabaseUrl: "https://gzhsennkuaffabcqtvjc.supabase.co",
  supabaseKey: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imd6aHNlbm5rdWFmZmFiY3F0dmpjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY4MzIwODksImV4cCI6MjExMjQwODA4OX0.sMo5ksC8hK4PZKSzfotuuT_6lVDqfDxPQBKs5NwjTuM"       // the anon / publishable key
};
