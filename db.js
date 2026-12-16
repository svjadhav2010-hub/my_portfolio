window.getDb = () => new Promise(done => {
  const c = window.CONFIG;
  if (!c.SUPABASE_URL || !c.SUPABASE_ANON_KEY) return done(null);
  const s = document.createElement("script");
  s.src = "vendor/supabase.js";
  s.onload = () => done(supabase.createClient(c.SUPABASE_URL, c.SUPABASE_ANON_KEY));
  s.onerror = () => done(null);
  document.head.appendChild(s);
});
