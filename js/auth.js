/* =========================================================
   SwipeInvite: Google sign-in (through Supabase Auth).
   Switches on by itself once SUPABASE_URL and SUPABASE_ANON_KEY
   are filled in js/data.js and Google is enabled in Supabase.
   Until then SIAuth.enabled is false and the site works without accounts.
   ========================================================= */
window.SIAuth = (function () {
  const enabled = typeof SUPABASE_URL !== "undefined" && !!SUPABASE_URL && !!SUPABASE_ANON_KEY && typeof GOOGLE_SIGNIN !== "undefined" && GOOGLE_SIGNIN;
  let client = null, user = null, token = null;
  const listeners = [];
  const emit = () => listeners.forEach(fn => { try { fn(user); } catch (e) {} });

  const ready = !enabled ? Promise.resolve(null) : new Promise(resolve => {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
    s.onload = async () => {
      try {
        client = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, { auth: { persistSession: true, detectSessionInUrl: true } });
        const { data } = await client.auth.getSession();
        user = data.session ? data.session.user : null;
        token = data.session ? data.session.access_token : null;
        client.auth.onAuthStateChange((_e, session) => {
          user = session ? session.user : null;
          token = session ? session.access_token : null;
          emit();
        });
      } catch (e) { console.warn("SwipeInvite sign-in unavailable", e); }
      resolve(user); emit();
    };
    s.onerror = () => resolve(null);
    document.head.appendChild(s);
  });

  return {
    enabled,
    ready,
    get user() { return user; },
    get token() { return token; },
    name() {
      if (!user) return "";
      const m = user.user_metadata || {};
      return m.full_name || m.name || user.email || "";
    },
    avatar() { return user && user.user_metadata ? user.user_metadata.avatar_url || "" : ""; },
    onChange(fn) { listeners.push(fn); },
    async signIn(returnTo) {
      await ready;
      if (!client) return;
      await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: returnTo || location.href } });
    },
    async signOut() { await ready; if (client) await client.auth.signOut(); }
  };
})();
