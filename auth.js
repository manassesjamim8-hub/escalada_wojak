// Login opcional. Visitante é o padrão: nada de terceiros é contatado até a pessoa tocar em "Entrar"
// ou já ter uma sessão salva. O jogo inteiro continua funcionando sem conta.
(function () {
  const cfg = window.WOJAK_SUPABASE || {};
  const ready = !!(cfg.url && cfg.key);
  const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  let client = null;
  const $ = (id) => document.getElementById(id);

  function load() {
    if (client) return Promise.resolve(client);
    return new Promise((ok, fail) => {
      const s = document.createElement('script');
      s.src = LIB;
      s.onload = () => { client = window.supabase.createClient(cfg.url, cfg.key); ok(client); };
      s.onerror = () => fail(new Error('Sem conexão com o serviço de login.'));
      document.head.appendChild(s);
    });
  }
  const say = (t, bad) => { const m = $('auth-msg'); if (m) { m.textContent = t; m.className = 'text-xs mt-2 ' + (bad ? 'text-rose-300' : 'text-emerald-300'); } };
  const consent = () => $('auth-consent').checked || (say('Marque que leu os Termos e a Privacidade.', true), false);

  function paint(user) {
    $('auth-guest').classList.toggle('hidden', !!user);
    $('auth-user').classList.toggle('hidden', !user);
    if (user) $('auth-email-out').textContent = user.email || 'conta conectada';
  }

  async function start(fn) {
    try { say('Aguarde…'); const c = await load(); const { error } = await fn(c); if (error) throw error; }
    catch (e) { say(e.message || 'Não foi possível entrar.', true); return false; }
    return true;
  }

  window.WojakAuth = {
    async google() { if (consent()) start((c) => c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })); },
    async email() {
      const email = $('auth-email').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) return say('Digite um e-mail válido.', true);
      if (!consent()) return;
      if (await start((c) => c.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } }))) say('Pronto! Abra o link que enviamos para o seu e-mail.');
    },
    async logout() { const c = await load(); await c.auth.signOut(); paint(null); },
    getUser: async () => (client ? (await client.auth.getUser()).data.user : null),
  };

  document.addEventListener('DOMContentLoaded', async () => {
    if (!$('auth-card')) return;
    if (!ready) { $('auth-login').classList.add('hidden'); $('auth-off').classList.remove('hidden'); return; }
    // Só carrega a biblioteca se já existe sessão salva ou se a pessoa voltou do link/Google.
    const back = /access_token|code=/.test(location.hash + location.search);
    const saved = Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
    if (back || saved) {
      try {
        const c = await load();
        c.auth.onAuthStateChange((_e, s) => paint(s && s.user));
        paint((await c.auth.getSession()).data.session?.user);
      } catch (e) { /* offline: segue como visitante */ }
    }
  });
})();
