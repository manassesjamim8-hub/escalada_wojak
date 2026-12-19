// Login opcional. Visitante é o padrão: nada de terceiros é contatado até a pessoa tocar em "Entrar"
// ou já ter uma sessão salva. O jogo inteiro continua funcionando sem conta.
(function () {
  const cfg = window.WOJAK_SUPABASE || {};
  const ready = !!(cfg.url && cfg.key);
  const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js';
  const KEY = 'wojak-entrada';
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
  const say = (t, bad) => { for (const id of ['w-msg', 'auth-msg2']) { const w = $(id); if (w) { w.textContent = t; w.className = 'text-xs mt-2 ' + (bad ? 'text-rose-300' : 'text-emerald-300'); } } const m = $('auth-msg'); if (m) { m.textContent = t; m.className = 'text-xs mt-2 ' + (bad ? 'text-rose-300' : 'text-emerald-300'); } };
  const consent = (p) => $(p + '-consent').checked || (say('Marque que leu os Termos e a Privacidade.', true), false);

  let hasRow = false, optAt = null;
  const flag = () => { try { optAt ? localStorage.setItem('wojak-optin', '1') : localStorage.removeItem('wojak-optin'); } catch (e) {} if (window.WojakRanking) { WojakRanking.sync(); WojakRanking.show(); } };
  async function loadProfile() {
    const { data, error } = await client.from('players').select('nickname,ranking_opt_in_at').maybeSingle();
    if (error) return say('Perfil indisponível agora. Rode a migração 001 do servidor.', true);
    hasRow = !!data; optAt = data ? data.ranking_opt_in_at : null; flag();
    $('auth-nick').value = data ? data.nickname : '';
    $('auth-optin').checked = !!optAt;
    if (!data) askNick();
  }
  // Logo após entrar, pede o apelido e já coloca a pessoa no ranking (aviso claro; dá para sair no cartão Conta).
  function askNick() {
    if ($('nick-modal') || sessionStorage.getItem('wojak-nick-skip')) return;
    const d = document.createElement('div');
    d.id = 'nick-modal'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'n-title');
    d.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(2,6,23,.92);display:flex;align-items:center;justify-content:center;padding:1.5rem;overflow:auto';
    d.innerHTML = '<div style="max-width:24rem;width:100%" class="space-y-3 text-slate-200"><h2 id="n-title" class="font-display font-black text-2xl text-white">Escolha seu apelido</h2>' +
      '<p class="text-sm text-slate-300">Ao confirmar, você entra no <b>ranking global</b> e o apelido fica <b>visível para outros jogadores</b>. Você pode sair quando quiser, no cartão Conta.</p>' +
      '<input id="n-nick" maxlength="20" autocomplete="off" placeholder="Ex.: Wojak_Raiz" class="w-full px-3 py-3 rounded-xl bg-slate-900 border border-slate-700 text-white">' +
      '<p class="text-xs text-slate-400">3 a 20 letras (sem acento), números, _ ou -</p><p id="n-msg" class="text-xs text-rose-300" role="alert"></p>' +
      '<button type="button" id="n-ok" class="w-full px-4 py-3 rounded-xl bg-indigo-600 text-white text-sm font-bold">Entrar no ranking</button>' +
      '<button type="button" id="n-skip" class="w-full px-4 py-2 rounded-xl text-slate-400 text-xs">Agora não</button></div>';
    document.body.appendChild(d);
    $('n-skip').onclick = () => { try { sessionStorage.setItem('wojak-nick-skip', '1'); } catch (e) {} d.remove(); };
    $('n-ok').onclick = async () => {
      const nickname = $('n-nick').value.trim();
      if (!/^[A-Za-z0-9_-]{3,20}$/.test(nickname)) { $('n-msg').textContent = 'Apelido: 3 a 20 letras, números, _ ou -.'; return; }
      const stamp = new Date().toISOString();
      const { error } = await client.from('players').insert({ nickname, ranking_opt_in_at: stamp, terms_version: '2026-12-17' });
      if (error) { $('n-msg').textContent = why(error); return; }
      hasRow = true; optAt = stamp; $('auth-nick').value = nickname; $('auth-optin').checked = true; flag(); d.remove();
    };
    $('n-nick').focus();
  }
  const why = (e) => e.code === '23505' ? 'Esse apelido já está em uso.' : e.code === '23514' ? 'Apelido inválido.' : (e.message || 'Erro ao salvar.');

  function paint(user) {
    $('auth-guest').classList.toggle('hidden', !!user);
    $('auth-user').classList.toggle('hidden', !user);
    if (user) { $('auth-email-out').textContent = user.email || 'conta conectada'; loadProfile(); }
  }

  async function start(fn) {
    try { say('Aguarde…'); const c = await load(); const { error } = await fn(c); if (error) throw error; }
    catch (e) { say(e.message || 'Não foi possível entrar.', true); return false; }
    return true;
  }

  window.WojakAuth = {
    async google(p = 'auth') { if (consent(p)) start((c) => c.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } })); },
    async email(p = 'auth') {
      const email = $(p + '-email').value.trim();
      if (!/^\S+@\S+\.\S+$/.test(email)) return say('Digite um e-mail válido.', true);
      if (!consent(p)) return;
      if (await start((c) => c.auth.signInWithOtp({ email, options: { emailRedirectTo: location.origin + location.pathname } }))) say('Pronto! Abra o link que enviamos para o seu e-mail.');
    },
    async logout() { const c = await load(); await c.auth.signOut(); optAt = null; flag(); paint(null); },
    ready: async () => !!client && !!(await client.auth.getSession()).data.session,
    rpc: (n, a) => client.rpc(n, a),
    db: () => client,
    async saveProfile() {
      const nickname = $('auth-nick').value.trim(), opt = $('auth-optin').checked;
      if (!/^[A-Za-z0-9_-]{3,20}$/.test(nickname)) return say('Apelido: 3 a 20 letras, números, _ ou -.', true);
      const stamp = opt ? (optAt || new Date().toISOString()) : null;
      const q = hasRow ? client.from('players').update({ nickname, ranking_opt_in_at: stamp })
        : client.from('players').insert({ nickname, ranking_opt_in_at: stamp, terms_version: '2026-12-17' });
      const { error } = await q;
      if (error) return say(why(error), true);
      hasRow = true; optAt = stamp; flag(); say('Salvo!');
    },
    async deleteProfile() {
      if (!hasRow) return say('Você ainda não tem dados no ranking.', true);
      if (!confirm('Apagar seu apelido e seus dados do ranking? Seu progresso no aparelho não muda.')) return;
      const { error } = await client.from('players').delete().eq('id', (await client.from('players').select('id').single()).data?.id);
      if (error) return say(why(error), true);
      hasRow = false; optAt = null; flag(); $('auth-nick').value = ''; $('auth-optin').checked = false; say('Dados do ranking apagados.');
    },
    guest() { try { localStorage.setItem(KEY, 'visitante'); } catch (e) {} const w = $('welcome'); if (w) w.remove(); },
    getUser: async () => (client ? (await client.auth.getUser()).data.user : null),
  };

  function welcome() {
    const d = document.createElement('div');
    d.id = 'welcome';
    d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.setAttribute('aria-labelledby', 'w-title');
    d.style.cssText = 'position:fixed;inset:0;z-index:100000;background:#0f172a;display:flex;align-items:center;justify-content:center;padding:1.5rem;overflow:auto';
    d.innerHTML = '<div style="max-width:24rem;width:100%" class="space-y-3 text-slate-200">' +
      '<h2 id="w-title" class="font-display font-black text-2xl text-white">Bem-vindo à Grande Escalada</h2>' +
      '<p class="text-sm text-slate-300">Entre com uma conta para o ranking global (em breve) ou jogue agora como visitante. O jogo é o mesmo nos dois casos.</p>' +
      '<label class="flex gap-2 text-xs text-slate-300"><input id="w-consent" type="checkbox"> <span>Li e aceito os <a class="underline" href="termos.html" target="_blank">Termos</a> e a <a class="underline" href="privacidade.html" target="_blank">Privacidade</a>.</span></label>' +
      '<button type="button" onclick="WojakAuth.google(\'w\')" class="w-full px-4 py-2 rounded-xl bg-white text-slate-900 text-sm font-bold">Entrar com Google</button>' +
      '<div class="flex gap-2"><input id="w-email" type="email" autocomplete="email" placeholder="seu@email.com" class="flex-1 min-w-0 px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-sm text-white"><button type="button" onclick="WojakAuth.email(\'w\')" class="px-4 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold">Receber link</button></div>' +
      '<p id="w-msg" class="text-xs" role="status"></p>' +
      '<button type="button" onclick="WojakAuth.guest()" class="w-full px-4 py-3 rounded-xl border border-slate-500 text-white text-sm font-bold">Jogar como visitante</button></div>';
    document.body.appendChild(d);
  }

  document.addEventListener('DOMContentLoaded', async () => {
    if (!$('auth-card')) return;
    if (!ready) { $('auth-login').classList.add('hidden'); $('auth-off').classList.remove('hidden'); return; }
    // Só carrega a biblioteca se já existe sessão salva ou se a pessoa voltou do link/Google.
    const back = /access_token|code=/.test(location.hash + location.search);
    const saved = Object.keys(localStorage).some((k) => k.startsWith('sb-') && k.endsWith('-auth-token'));
    let chosen = null;
    try { chosen = localStorage.getItem(KEY); } catch (e) {}
    if (!chosen && !back && !saved) welcome();
    if (back || saved) {
      try { localStorage.setItem(KEY, 'conta'); } catch (e) {}
      try {
        const c = await load();
        c.auth.onAuthStateChange((_e, s) => paint(s && s.user));
        paint((await c.auth.getSession()).data.session?.user);
      } catch (e) { /* offline: segue como visitante */ }
    }
  });
})();
