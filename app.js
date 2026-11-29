/* Desafio Seca e Define · RP TEAM · app sem framework */
(function () {
  'use strict';

  var INICIO = '2026-11-28';
  var TREINOS_COMECAM = '2026-11-30';
  var FIM = '2026-12-18';
  var KEY = 'seca_define_sessao_v1';
  var ITENS = [
    { k: 'treino', ico: '🏋️', lbl: 'Treino de força', sub: 'Teu treino do MFIT', pts: 3 },
    { k: 'cardio', ico: '🏃', lbl: 'Cardio, esporte ou passos', sub: 'Zona 2, teu esporte ou a meta de passos', pts: 2 },
    { k: 'dieta', ico: '🥗', lbl: 'Segui a dieta', sub: 'Teu plano do WebDiet', pts: 3 },
    { k: 'agua', ico: '💧', lbl: 'Bati a água', sub: 'A meta do teu plano', pts: 1 },
    { k: 'sono', ico: '😴', lbl: 'Dormi 7h', sub: 'Ou mais', pts: 1 },
    { k: 'zero', ico: '🚫', lbl: 'Dia limpo', sub: 'Zero álcool, açúcar e refeição livre', pts: 2 },
    { k: 'grupo', ico: '💬', lbl: 'Participei do grupo', sub: 'Mandei foto, resposta ou incentivo hoje', pts: 2 }
  ];
  var DICA_FOTO = { '2026-11-29': 'Hoje: foto das compras, das marmitas ou da tua organização.' };
  function dicaFoto(dia) { return DICA_FOTO[dia] || 'A foto que a missão de hoje pede: prato, treino, garrafa, print dos passos.'; }
  function essencial(dia) { var w = new Date(dia + 'T12:00:00Z').getUTCDay(); return w === 1 || w === 5; }
  var PTS_FOTO = 2;
  var DIAS_2X = ['2026-11-30', '2026-12-07', '2026-12-14'];
  function pontosDia(c, dia) {
    if (!c) return 0;
    var p = 0;
    ITENS.forEach(function (it) { if (c[it.k]) p += it.pts; });
    if (c.treino && essencial(dia)) p += 3;
    if (c.foto_path) p += PTS_FOTO;
    return DIAS_2X.indexOf(dia) >= 0 ? p * 2 : p;
  }

  var cfg = window.APP_CONFIG || {};
  var app = document.getElementById('app');
  var nav = document.getElementById('nav');
  var sb = null;
  var S = null;          // sessao: {id, nome, is_staff, codigo, ident, aceite}
  var missoes = null;    // cache das missoes
  var tab = 'hoje';

  // ---------- util ----------
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function hoje() {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }
  function addDias(iso, n) {
    var d = new Date(iso + 'T12:00:00Z');
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
  }
  function diffDias(a, b) { // b - a
    return Math.round((new Date(b + 'T12:00:00Z') - new Date(a + 'T12:00:00Z')) / 86400000);
  }
  function fmtData(iso) {
    var d = new Date(iso + 'T12:00:00Z');
    var sem = d.toLocaleDateString('pt-BR', { weekday: 'short', timeZone: 'UTC' }).replace('.', '');
    return sem + ' ' + iso.slice(8, 10) + '/' + iso.slice(5, 7);
  }
  function primeiroNome(n) { return String(n || '').split(' ')[0]; }
  function toast(msg) {
    var t = document.getElementById('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  var store = {
    get: function () { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    set: function (v) { try { localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* sem storage: sessao so na memoria */ } },
    del: function () { try { localStorage.removeItem(KEY); } catch (e) { /* nada */ } }
  };
  function rpc(fn, args) {
    return sb.rpc(fn, args || {}).then(function (r) {
      if (r.error) throw r.error;
      return r.data;
    });
  }
  function fotoUrl(path) {
    return sb.storage.from('mural').getPublicUrl(path).data.publicUrl;
  }
  function erroRede(e) {
    console.error(e);
    toast('Sem conexão ou erro. Tenta de novo.');
  }

  // ---------- sessao ----------
  function salvarSessao() { store.set(S); }
  function sair() {
    S = null; store.del(); tab = 'hoje'; render();
  }

  // ---------- telas ----------
  function render() {
    if (!S) { nav.hidden = true; return telaLogin(); }
    if (!S.aceite) { nav.hidden = true; return telaTermo(); }
    renderNav();
    window.scrollTo(0, 0);
    if (tab === 'treino') return telaTreino();
    if (tab === 'mural') return telaMural();
    if (tab === 'placar') return telaPlacar();
    if (tab === 'equipe' && S.is_staff) return telaEquipe();
    tab = 'hoje';
    return telaHoje();
  }

  function renderNav() {
    var tabs = [['hoje', '🔥', 'Hoje'], ['treino', '🏋️', 'Treino'], ['mural', '📸', 'Mural'], ['placar', '🏆', 'Placar']];
    if (S.is_staff) tabs.push(['equipe', '📋', 'Equipe']);
    nav.innerHTML = '<div class="nav-in">' + tabs.map(function (t) {
      return '<button data-tab="' + t[0] + '" class="' + (tab === t[0] ? 'on' : '') + '"' + (tab === t[0] ? ' aria-current="page"' : '') + '><span class="i">' + t[1] + '</span>' + t[2] + '</button>';
    }).join('') + '</div>';
    nav.hidden = false;
  }
  nav.addEventListener('click', function (ev) {
    var b = ev.target.closest('button[data-tab]');
    if (!b) return;
    tab = b.getAttribute('data-tab');
    try { history.replaceState(null, '', '#' + tab); } catch (e) { /* nada */ }
    render();
  });

  var AVISO = null;
  function avisoFechado(id) { try { return localStorage.getItem('seca_define_aviso_ok') === String(id); } catch (e) { return false; } }
  function carregarAviso() {
    rpc('aviso_atual').then(function (r) {
      var a = r && r[0];
      var novo = a && !avisoFechado(a.id) ? a : null;
      var mudou = (novo && novo.id) !== (AVISO && AVISO.id);
      AVISO = novo;
      if (mudou && S && S.aceite) render();
    }).catch(function () { /* sem aviso */ });
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-aviso-ok]');
    if (!b || !AVISO) return;
    try { localStorage.setItem('seca_define_aviso_ok', String(AVISO.id)); } catch (e) { /* nada */ }
    AVISO = null;
    var el = document.getElementById('aviso'); if (el) el.remove();
  });
  // ---------- avisos no celular (push) ----------
  function pushSuportado() { return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window; }
  function ehIOS() { return /iphone|ipad|ipod/i.test(navigator.userAgent); }
  function standalone() { return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true; }
  function pushAdiado() { try { return Number(localStorage.getItem('seca_define_push_adiado') || 0) > Date.now(); } catch (e) { return false; } }
  function cardPush() {
    if (!cfg.VAPID_PUBLIC || pushAdiado()) return '';
    if (pushSuportado() && Notification.permission === 'granted' && S && S.push_ok) return '';
    if (pushSuportado() && Notification.permission === 'denied') return '';
    if (ehIOS() && !standalone()) {
      return '<div class="card" style="margin-top:16px"><b>🔔 Quer receber os avisos no celular?</b><div class="small muted" style="margin-top:6px">No iPhone, primeiro coloca o app na Tela de Início: Safari > compartilhar > "Adicionar à Tela de Início". Depois abre por lá e ativa aqui.</div><button class="btn dark" style="margin-top:10px" data-push-depois>Depois</button></div>';
    }
    if (!pushSuportado()) return '';
    return '<div class="card hot" style="margin-top:16px"><b>🔔 Ativa os avisos no celular</b><div class="small muted" style="margin-top:6px">Lembrete de água, treino e missão do dia direto na tela do teu celular. Prometo não encher 😄</div>' +
      '<div class="row" style="margin-top:10px;gap:8px"><button class="btn" data-push-ativar>Ativar avisos</button><button class="btn dark" data-push-depois>Depois</button></div></div>';
  }
  function b64ToU8(s) {
    var p = '='.repeat((4 - s.length % 4) % 4);
    var b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/'));
    var a = new Uint8Array(b.length);
    for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
    return a;
  }
  function ativarPush(btn) {
    btn.disabled = true; btn.textContent = 'Ativando...';
    Notification.requestPermission().then(function (perm) {
      if (perm !== 'granted') throw new Error('negado');
      return navigator.serviceWorker.register('sw.js').then(function () { return navigator.serviceWorker.ready; });
    }).then(function (reg) {
      return reg.pushManager.getSubscription().then(function (s) {
        return s || reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64ToU8(cfg.VAPID_PUBLIC) });
      });
    }).then(function (sub) {
      return rpc('salvar_push', { p_id: S.id, p_codigo: S.codigo, p_sub: sub.toJSON(), p_ua: navigator.userAgent });
    }).then(function (r) {
      if (!r || !r.ok) throw new Error('salvar');
      S.push_ok = true; salvarSessao();
      toast('Avisos ativados 🔔');
      render();
    }).catch(function (e) {
      console.error(e);
      toast(String(e && e.message) === 'negado' ? 'Tudo bem! Dá pra ativar depois nos ajustes do celular.' : 'Não deu pra ativar agora. Tenta de novo.');
      btn.disabled = false; btn.textContent = 'Ativar avisos';
    });
  }
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest && ev.target.closest('[data-push-ativar]');
    if (a) { ativarPush(a); return; }
    var d = ev.target.closest && ev.target.closest('[data-push-depois]');
    if (d) {
      try { localStorage.setItem('seca_define_push_adiado', String(Date.now() + 2 * 86400000)); } catch (e) { /* nada */ }
      var c = d.closest('.card'); if (c) c.remove();
    }
  });

  function topo() {
    return (AVISO ? '<div id="aviso" class="aviso"><span>' + esc(AVISO.texto) + '</span><button type="button" data-aviso-ok aria-label="Fechar aviso">OK</button></div>' : '') + '<div class="top"><div class="brand">Seca <b>&amp;</b> Define</div>' +
      '<div class="small muted">' + esc(primeiroNome(S.nome)) + (S.is_staff ? ' · equipe' : '') +
      ' · <button class="link-btn" data-sair>Sair</button></div></div>';
  }
  function ligarSair() {
    var b = app.querySelector('[data-sair]');
    if (b) b.addEventListener('click', function () { if (confirm('Sair do app neste celular?')) sair(); });
  }

  // LOGIN
  function telaLogin() {
    app.innerHTML =
      '<div class="hero"><div class="kicker">RP TEAM · 21 dias</div>' +
      '<h1>Desafio Seca <span>&amp;</span> Define</h1>' +
      '<p class="muted">28/11 a 18/12. Entra com teu celular (ou teu nome) e o código de 4 dígitos que a equipe te mandou.</p></div>' +
      '<form id="fLogin" autocomplete="on" novalidate>' +
      '<label class="field"><span>Celular com DDD ou teu nome</span>' +
      '<input class="input" id="lIdent" name="username" autocomplete="username" placeholder="51 99999-9999 ou Camila" required></label>' +
      '<label class="field"><span>Código</span>' +
      '<input class="input code" id="lCod" name="password" type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" autocomplete="current-password" placeholder="••••" required></label>' +
      '<div class="err" id="lErr"></div>' +
      '<button class="btn" type="submit" id="lBtn">Bora</button>' +
      '</form>' +
      '<p class="small muted center" style="margin-top:18px">Não tem o código? Chama a equipe no WhatsApp.</p>';
    var f = document.getElementById('fLogin');
    f.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var ident = document.getElementById('lIdent').value.trim();
      var cod = document.getElementById('lCod').value.replace(/\D/g, '');
      var err = document.getElementById('lErr');
      var btn = document.getElementById('lBtn');
      if (ident.length < 2 || cod.length !== 4) { err.textContent = 'Preenche o celular (ou nome) e os 4 dígitos.'; return; }
      btn.disabled = true; btn.textContent = 'Entrando...'; err.textContent = '';
      rpc('login', { p_telefone: ident, p_codigo: cod }).then(function (rows) {
        var u = rows && rows[0];
        if (!u) {
          err.textContent = 'Não achei. Confere o celular (ou nome) e o código. Muitos erros seguidos travam por 15 min.';
          return;
        }
        S = { id: u.id, nome: u.nome, is_staff: !!u.is_staff, aceite: u.aceite_termo_em, codigo: cod, ident: ident };
        salvarSessao();
        tab = 'hoje';
        render();
      }).catch(function (e) {
        console.error(e);
        err.textContent = 'Sem conexão. Tenta de novo.';
      }).then(function () { btn.disabled = false; btn.textContent = 'Bora'; });
    });
  }

  // TERMO (LGPD)
  function telaTermo() {
    app.innerHTML =
      '<div class="termo stack">' +
      '<div><div class="tag">Antes de começar</div><h1>Teus dados, tuas regras</h1></div>' +
      '<div class="card">' +
      '<h3>O que fica guardado</h3><ul>' +
      '<li>Teu nome, teu celular (se tu passou) e teu código de acesso.</li>' +
      '<li>Teus check-ins do dia: treino, dieta, água, sono e zero álcool/açúcar.</li>' +
      '<li>As fotos e legendas que TU escolher mandar no check-in.</li></ul>' +
      '<h3>Onde fica</h3><p>Num banco de dados do Supabase, com servidores nos EUA. Acesso protegido por código.</p>' +
      '<h3>Quem vê</h3><ul>' +
      '<li><b>Turma:</b> as fotos do mural (com teu nome e legenda) e o placar (só nome e número de dias).</li>' +
      '<li><b>Equipe RP TEAM</b> (Rafael, Bruna e Mateus): teus check-ins, pra te acompanhar e te cobrar.</li></ul>' +
      '<h3>Foto de corpo NUNCA aqui</h3><p>Aqui é só foto de prato, treino, garrafa, passos. Foto de corpo e medidas vão pelo formulário de avaliação, no privado com a equipe.</p>' +
      '<h3>Teus direitos</h3><p>Quer ver, corrigir ou apagar teus dados? Chama a equipe no WhatsApp que a gente resolve. Os dados do desafio são apagados até 90 dias depois do fim.</p>' +
      '</div>' +
      '<div class="err" id="tErr"></div>' +
      '<button class="btn" id="tOk">Li e aceito. Bora!</button>' +
      '<button class="btn ghost" id="tNao">Agora não</button>' +
      '</div>';
    document.getElementById('tNao').addEventListener('click', sair);
    document.getElementById('tOk').addEventListener('click', function () {
      var b = this;
      b.disabled = true;
      rpc('aceitar_termo', { p_id: S.id, p_codigo: S.codigo }).then(function (em) {
        if (!em) { document.getElementById('tErr').textContent = 'Sessão expirou. Entra de novo.'; setTimeout(sair, 1500); return; }
        S.aceite = em; salvarSessao(); render();
      }).catch(function (e) { b.disabled = false; erroRede(e); });
    });
  }

  // HOJE
  function carregarMissoes() {
    if (missoes) return Promise.resolve(missoes);
    return rpc('missoes_todas').then(function (m) { missoes = m || []; return missoes; });
  }

  function calcSequencia(dias, ref) {
    var set = {};
    dias.forEach(function (d) { set[d] = true; });
    var d = set[ref] ? ref : addDias(ref, -1);
    var n = 0;
    while (set[d]) { n++; d = addDias(d, -1); }
    return n;
  }

  function telaHoje() {
    var dia = hoje();
    app.innerHTML = topo() + '<div class="loading">Carregando teu dia...</div>';
    ligarSair();
    Promise.all([carregarMissoes(), rpc('meus_checkins3', { p_id: S.id, p_codigo: S.codigo })])
      .then(function (res) { desenharHoje(dia, res[0], res[1] || []); })
      .catch(function (e) {
        erroRede(e);
        app.innerHTML = topo() + '<div class="empty">Não deu pra carregar. <br><br><button class="btn dark" id="again">Tentar de novo</button></div>';
        ligarSair();
        document.getElementById('again').addEventListener('click', render);
      });
  }

  function desenharHoje(dia, ms, cks) {
    var antes = dia < INICIO;
    var depois = dia > FIM;
    var nDia = diffDias(INICIO, dia) + 1;
    var missao = null;
    ms.forEach(function (m) { if (m.data === dia) missao = m; });
    if (antes && ms.length) missao = ms[0];
    var podeCheckin = (!antes && !depois) || S.is_staff;
    var meu = null;
    cks.forEach(function (c) { if (c.dia === dia) meu = c; });
    var diasFeitos = cks.filter(function (c) { return c.dia >= INICIO && c.dia <= FIM; }).map(function (c) { return c.dia; });
    var seq = calcSequencia(diasFeitos, dia > FIM ? FIM : dia);

    var h = topo();

    // cabecalho do dia
    if (antes) {
      h += '<div class="card hot"><div class="tag">Começa sáb 28/11</div><h1>Falta' + (diffDias(dia, INICIO) > 1 ? 'm ' : ' ') + diffDias(dia, INICIO) + ' dia' + (diffDias(dia, INICIO) > 1 ? 's' : '') + '</h1>' +
        '<p class="muted" style="margin-top:8px">Sábado é dia de chegada e avaliação física. Domingo, organização. Os treinos começam seg 30/11. Já dá uma olhada na missão 1.</p></div>';
    } else if (depois) {
      h += '<div class="card hot"><div class="tag">Desafio encerrado</div><h1>Tu terminou! 🏁</h1>' +
        '<p class="muted" style="margin-top:8px">Isso já é mais do que a maioria faz. Confere o placar final.</p></div>';
    } else {
      h += '<div class="row" style="align-items:flex-end;margin-bottom:6px"><div><div class="tag" style="margin:0">' + esc(fmtData(dia)) + '</div>' +
        '<h1>Dia ' + nDia + '<span class="muted" style="font-size:18px"> de 21</span></h1></div></div>' +
        '<div class="progress"><i style="width:' + Math.round(nDia / 21 * 100) + '%"></i></div>';
      if (dia === INICIO) h += '<p class="small" style="margin-top:12px"><span class="pill accent">Hoje: chegada e avaliação física</span></p>';
      else if (dia < TREINOS_COMECAM) h += '<p class="small" style="margin-top:12px"><span class="pill accent">Hoje: organização. Treinos começam seg 30/11</span></p>';
    }

    h += cardPush();

    // missao
    if (missao) {
      h += '<div class="card' + (antes || depois ? '' : ' hot') + '" style="margin-top:16px"><div class="tag">Missão ' + missao.dia + (antes ? ' · sáb 28/11' : '') + '</div>' +
        '<h2>' + esc(missao.titulo) + '</h2><div class="mission-text">' + esc(missao.texto) + '</div></div>';
    }

    // status
    var totalPts = 0;
    cks.forEach(function (c) { if (c.dia >= INICIO && c.dia <= FIM) totalPts += (c.pontos != null ? c.pontos : pontosDia(c, c.dia)); });
    var eh2x = DIAS_2X.indexOf(dia) >= 0;
    h += '<div class="stats" style="margin-top:16px">' +
      '<div class="stat"><b class="accent">' + totalPts + '</b><span>⭐ teus pontos</span></div>' +
      '<div class="stat"><b>' + seq + '</b><span>🔥 dias seguidos</span></div></div>';
    if (essencial(dia) && !antes && !depois) h += '<div class="card" style="margin-top:12px"><b>🔑 DIA ESSENCIAL</b><div class="small muted" style="margin-top:4px">Segunda e sexta não se falta treino: o treino de força vale +3 extra hoje.</div></div>';
    if (eh2x && !antes && !depois) h += '<div class="card hot" style="margin-top:12px"><b>⚡ HOJE VALE 2X</b><div class="small muted" style="margin-top:4px">Segunda do NÃO SUMA: todo ponto de hoje vale em dobro.</div></div>';
    // calendario
    h += '<div style="margin-top:18px"><h2>Meus dias</h2><div class="cal">';
    for (var i = 0; i < 21; i++) {
      var d = addDias(INICIO, i);
      var ck = null;
      cks.forEach(function (c) { if (c.dia === d) ck = c; });
      var p = ck ? (ck.pontos != null ? ck.pontos : pontosDia(ck, d)) : 0;
      var fut = d > dia;
      h += '<div class="cd' + (d === dia ? ' hj' : '') + (fut ? ' fut' : '') + (ck ? ' ok' : '') + '"><small>Dia ' + (i + 1) + '</small><b>' + (fut ? '🔒' : p) + '</b>' + (DIAS_2X.indexOf(d) >= 0 ? '<i>2x</i>' : '') + '</div>';
    }
    h += '</div></div>';

    // check-in
    if (podeCheckin) {
      h += '<div style="margin-top:22px"><h2>Check-in de hoje</h2>' +
        (S.is_staff && (antes || depois) ? '<p class="small muted">Modo teste da equipe (fora do período). Não entra no placar.</p>' : '<p class="small muted">Marca o que tu fez hoje. Pode atualizar até meia-noite.</p>') +
        '</div>';
      if (meu) {
        h += '<div class="card done" style="margin-top:10px"><span class="big">✅</span><div><b>Check-in feito</b><div class="small muted">Se quiser, ajusta e salva de novo.</div></div></div>';
      }
      h += '<div class="toggles" style="margin-top:12px">' + ITENS.map(function (it) {
        var on = meu && meu[it.k];
        return '<button type="button" class="tog" data-k="' + it.k + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
          '<span class="ico">' + it.ico + '</span><span class="lbl">' + esc(it.lbl) + ' <span class="pts">+' + ((it.pts + (it.k === 'treino' && essencial(dia) ? 3 : 0)) * (eh2x ? 2 : 1)) + '</span><small>' + esc(it.sub) + '</small></span><span class="chk">✓</span></button>';
      }).join('') + '</div>';

      h += '<div style="margin-top:16px" class="stack">';
      if (meu && meu.foto_path) {
        h += '<div class="preview"><img src="' + esc(fotoUrl(meu.foto_path)) + '" alt="Tua foto de hoje"></div>' +
          '<p class="small muted">Tua foto de hoje já tá no mural. Mandar outra substitui no mural.</p>';
      }
      h += '<div id="prevBox" class="preview" hidden><img id="prevImg" alt="Prévia da foto"><button type="button" id="prevDel">Tirar</button></div>' +
        '<label class="photo-pick" id="pick"><input type="file" id="foto" accept="image/*">📸 ' + (meu && meu.foto_path ? 'Trocar foto' : (dia === '2026-11-29' ? 'Foto das compras, marmitas ou organização (+' : 'Foto da missão pro mural (+') + (PTS_FOTO * (eh2x ? 2 : 1)) + ' pontos)') + '</label>' +
        '<p class="small muted" style="margin:0">' + esc(dicaFoto(dia)) + ' Foto de corpo NÃO.</p>' +
        '<textarea class="input" id="leg" maxlength="280" placeholder="Legenda (opcional)">' + esc(meu && meu.legenda ? meu.legenda : '') + '</textarea>' +
        '<button class="btn" id="salvar">' + (meu ? 'Atualizar check-in' : 'Salvar check-in') + '</button></div>';
    } else if (depois) {
      h += '<button class="btn" style="margin-top:18px" data-go="placar">Ver o placar final 🏆</button>';
    } else {
      h += '<p class="small muted center" style="margin-top:18px">O check-in abre sáb 28/11.</p>';
    }

    app.innerHTML = h;
    ligarSair();
    var go = app.querySelector('[data-go]');
    if (go) go.addEventListener('click', function () { tab = go.getAttribute('data-go'); render(); });
    if (podeCheckin) ligarCheckin(dia);
  }

  function ligarCheckin(dia) {
    var blob = null;
    app.querySelectorAll('.tog').forEach(function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
        if (navigator.vibrate) { try { navigator.vibrate(10); } catch (e) { /* nada */ } }
      });
    });
    var input = document.getElementById('foto');
    var box = document.getElementById('prevBox');
    var img = document.getElementById('prevImg');
    input.addEventListener('change', function () {
      var f = input.files && input.files[0];
      if (!f) return;
      toast('Preparando a foto...');
      comprimir(f).then(function (b) {
        blob = b;
        if (img.src) URL.revokeObjectURL(img.src);
        img.src = URL.createObjectURL(b);
        box.hidden = false;
      }).catch(function () { toast('Não consegui ler essa foto. Tenta outra.'); });
    });
    document.getElementById('prevDel').addEventListener('click', function () {
      blob = null; box.hidden = true; input.value = '';
    });
    document.getElementById('salvar').addEventListener('click', function () {
      var btn = this;
      var v = {};
      app.querySelectorAll('.tog').forEach(function (b) { v[b.getAttribute('data-k')] = b.getAttribute('aria-pressed') === 'true'; });
      var legenda = document.getElementById('leg').value.trim();
      btn.disabled = true; btn.textContent = blob ? 'Enviando foto...' : 'Salvando...';
      var subir = blob
        ? sb.storage.from('mural').upload(S.id + '/' + dia + '-' + Date.now() + '.jpg', blob, { contentType: 'image/jpeg', upsert: false, cacheControl: '31536000' })
          .then(function (r) { if (r.error) throw r.error; return r.data.path; })
        : Promise.resolve(null);
      subir.then(function (path) {
        return rpc('fazer_checkin3', {
          p_id: S.id, p_codigo: S.codigo, p_dia: dia,
          p_treino: v.treino, p_cardio: v.cardio, p_dieta: v.dieta, p_agua: v.agua, p_sono: v.sono, p_zero: v.zero, p_grupo: v.grupo,
          p_foto_path: path, p_legenda: legenda || null
        });
      }).then(function (r) {
        if (r && r.ok) {
          toast('Check-in feito ✅ Bora!');
          render();
          return;
        }
        var e = r && r.erro;
        var msg = {
          sessao: 'Sessão expirou. Entra de novo.',
          termo: 'Aceita o termo antes.',
          dia: 'Data fora do dia de hoje. Confere a hora do celular.',
          fora: 'O check-in vale de 28/11 a 18/12.',
          foto: 'Problema com a foto. Tenta sem foto.'
        }[e] || 'Não deu pra salvar. Tenta de novo.';
        toast(msg);
        if (e === 'sessao') setTimeout(sair, 1500);
        if (e === 'termo') { S.aceite = null; salvarSessao(); render(); }
      }).catch(erroRede).then(function () {
        if (document.body.contains(btn)) { btn.disabled = false; btn.textContent = 'Salvar check-in'; }
      });
    });
  }

  // reduz pra no maximo 1280px, JPEG ~0.7
  function comprimir(file) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var im = new Image();
      im.onload = function () {
        try {
          var max = 1280;
          var w = im.naturalWidth, h = im.naturalHeight;
          var r = Math.min(1, max / Math.max(w, h));
          w = Math.round(w * r); h = Math.round(h * r);
          var c = document.createElement('canvas');
          c.width = w; c.height = h;
          c.getContext('2d').drawImage(im, 0, 0, w, h);
          URL.revokeObjectURL(url);
          var q = 0.7;
          var tentar = function () {
            c.toBlob(function (b) {
              if (!b) return reject(new Error('blob'));
              if (b.size > 1800000 && q > 0.4) { q -= 0.15; return tentar(); }
              resolve(b);
            }, 'image/jpeg', q);
          };
          tentar();
        } catch (e) { URL.revokeObjectURL(url); reject(e); }
      };
      im.onerror = function () { URL.revokeObjectURL(url); reject(new Error('img')); };
      im.src = url;
    });
  }

  // TREINO
  function telaTreino() {
    var T = window.TREINO || { rotinas: [], comoUsar: [], links: {} };
    var pk = 'seca_define_perfil';
    var perfil = null;
    try { perfil = localStorage.getItem(pk); } catch (e) { /* nada */ }
    if (!perfil) perfil = (T.homens || []).indexOf(primeiroNome(S.nome).toLowerCase()) >= 0 ? 'm' : 'f';
    var rots = perfil === 'm' && T.rotinasMasc ? T.rotinasMasc : T.rotinas;
    var h = topo() +
      '<h1>Treino</h1><p class="muted" style="margin-top:6px">Teu treino INDIVIDUAL tá no MFIT. Aqui é a base do desafio (plano B).</p>' +
      '<div class="row" style="margin:16px 0">' +
      '<a class="btn" href="' + esc(T.links.mfit) + '" target="_blank" rel="noopener">Abrir no MFIT</a>' +
      '<a class="btn dark" href="' + esc(T.links.webdiet) + '" target="_blank" rel="noopener">Minha dieta no WebDiet</a></div>' +
      '<div class="card"><div class="tag">Como usar</div><ul class="clean">' +
      T.comoUsar.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="row" style="margin-top:16px;gap:8px"><button class="btn' + (perfil === 'f' ? '' : ' dark') + '" data-perfil="f">Base feminina</button><button class="btn' + (perfil === 'm' ? '' : ' dark') + '" data-perfil="m">Base masculina</button></div>' +
      '<div style="margin-top:16px">' +
      rots.map(function (r, i) {
        return '<details class="rot"' + (i === 0 ? ' open' : '') + '><summary><span class="letra">' + esc(r.id) + '</span>' +
          '<span><b>' + esc(r.nome) + '</b><br><span class="small muted">' + esc(r.tempo) + (r.obs ? ' · ' + esc(r.obs) : '') + '</span></span>' +
          '<span class="seta">›</span></summary><ol>' +
          r.itens.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></details>';
      }).join('') + '</div>' +
      '<div class="card" style="margin-top:16px;border-color:#3a2a26"><div class="tag">Atenção</div><p class="small" style="color:#ddd;margin:0">' + esc(T.aviso) + '</p></div>';
    app.innerHTML = h;
    ligarSair();
    app.querySelectorAll('[data-perfil]').forEach(function (b) {
      b.addEventListener('click', function () {
        try { localStorage.setItem(pk, b.getAttribute('data-perfil')); } catch (e) { /* nada */ }
        telaTreino();
      });
    });
  }

  // MURAL
  function telaMural() {
    app.innerHTML = topo() + '<h1>Mural da turma</h1><p class="muted" style="margin-top:6px">Pratos, treinos, garrafas. Inspiração de quem tá junto.</p><div id="mur" style="margin-top:16px"><div class="loading" style="padding:20vh 0">Carregando fotos...</div></div>';
    ligarSair();
    rpc('mural', { p_limit: 60 }).then(function (fotos) {
      var el = document.getElementById('mur');
      if (!el) return;
      fotos = fotos || [];
      if (!fotos.length) { el.innerHTML = '<div class="empty">Ainda sem fotos. Faz teu check-in com foto e abre o mural! 📸</div>'; return; }
      el.innerHTML = '<div class="grid">' + fotos.map(function (f, i) {
        return '<button class="tile" data-i="' + i + '"><img loading="lazy" src="' + esc(fotoUrl(f.foto_path)) + '" alt="Foto de ' + esc(primeiroNome(f.nome)) + '">' +
          '<span class="cap">' + esc(primeiroNome(f.nome)) + ' · ' + esc(f.dia.slice(8, 10) + '/' + f.dia.slice(5, 7)) + '</span></button>';
      }).join('') + '</div>';
      el.addEventListener('click', function (ev) {
        var t = ev.target.closest('.tile');
        if (t) abrirFoto(fotos[+t.getAttribute('data-i')]);
      });
    }).catch(function (e) {
      erroRede(e);
      var el = document.getElementById('mur');
      if (el) el.innerHTML = '<div class="empty">Não deu pra carregar o mural.</div>';
    });
  }
  function abrirFoto(f) {
    var lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.innerHTML = '<button class="close">Fechar</button><img src="' + esc(fotoUrl(f.foto_path)) + '" alt="">' +
      '<div class="meta"><b>' + esc(f.nome) + '</b> <span class="muted small">' + esc(fmtData(f.dia)) + '</span>' +
      (f.legenda ? '<p style="margin-top:6px">' + esc(f.legenda) + '</p>' : '') + '</div>';
    lb.addEventListener('click', function () { lb.remove(); });
    document.body.appendChild(lb);
  }

  // PLACAR
  function telaPlacar() {
    app.innerHTML = topo() + '<h1>Placar</h1>' +
      '<div class="card hot" style="margin-top:14px"><b>🏆 Prêmio: 1 mês de consultoria + camiseta RP TEAM</b>' +
      '<div class="small muted" style="margin-top:6px">Ganha quem MAIS EVOLUIR, não quem emagrecer mais. No dia 21 a equipe compara a tua avaliação do dia 1 com a do dia 21 (medidas, fotos, hábitos) junto com os teus pontos de consistência.</div></div>' +
      '<details class="card" style="margin-top:12px"><summary><b>Como pontua</b></summary><div class="small" style="margin-top:8px">' +
      ITENS.map(function (it) { return it.ico + ' ' + esc(it.lbl) + ': <b>+' + it.pts + '</b>'; }).join('<br>') +
      '<br>📸 Foto da missão: <b>+' + PTS_FOTO + '</b><br>🔑 Segunda e sexta são dias essenciais: treino de força vale <b>+3 extra</b><br>⚡ Segundas do NÃO SUMA (30/11, 07/12, 14/12): <b>tudo vale 2x</b></div></details>' +
      '<div id="plc" style="margin-top:16px"><div class="loading" style="padding:20vh 0">Carregando placar...</div></div>';
    ligarSair();
    rpc('placar_pontos').then(function (rows) {
      var el = document.getElementById('plc');
      if (!el) return;
      rows = rows || [];
      var pos = 0, ult = null, minha = null;
      var html = rows.map(function (r, i) {
        if (r.pontos !== ult) { pos = i + 1; ult = r.pontos; }
        if (r.nome === S.nome) minha = pos;
        var medal = r.pontos > 0 && pos <= 3 ? ['🥇', '🥈', '🥉'][pos - 1] : pos + 'º';
        var cls = 'rk' + (r.pontos > 0 && pos <= 3 ? ' top' + pos : '') + (r.nome === S.nome ? ' eu' : '');
        return '<div class="' + cls + '"><span class="pos">' + medal + '</span>' +
          '<span class="nm">' + esc(r.nome) + '<small>🔥 ' + r.sequencia_atual + ' seguidos · ' + r.dias + ' dias</small></span>' +
          '<span class="num">' + r.pontos + '<small>pts</small></span></div>';
      }).join('');
      el.innerHTML = (minha ? '<div class="card done" style="margin-bottom:12px"><span class="big">' + minha + 'º</span><div><b>Tua posição</b><div class="small muted">Cada tarefa marcada te sobe no placar.</div></div></div>' : '') +
        '<div class="rank">' + html + '</div>';
      if (!rows.length) el.innerHTML = '<div class="empty">Placar abre no primeiro check-in.</div>';
    }).catch(function (e) {
      erroRede(e);
      var el = document.getElementById('plc');
      if (el) el.innerHTML = '<div class="empty">Não deu pra carregar o placar.</div>';
    });
  }

  // EQUIPE (so staff)
  function telaEquipe(diaSel) {
    var dia = diaSel || hoje();
    app.innerHTML = topo() + '<h1>Equipe</h1>' +
      '<div class="row" style="margin-top:14px;align-items:center"><input type="date" class="input" id="eqDia" value="' + esc(dia) + '" min="' + INICIO + '" max="' + FIM + '"></div>' +
      '<div id="eq" style="margin-top:16px"><div class="loading" style="padding:20vh 0">Carregando...</div></div>';
    ligarSair();
    document.getElementById('eqDia').addEventListener('change', function () { if (this.value) telaEquipe(this.value); });
    rpc('painel_equipe', { p_id: S.id, p_codigo: S.codigo, p_dia: dia }).then(function (rows) {
      var el = document.getElementById('eq');
      if (!el) return;
      rows = rows || [];
      var faltam = rows.filter(function (r) { return !r.fez; });
      var fizeram = rows.filter(function (r) { return r.fez; });
      var icones = function (r) {
        return ITENS.map(function (it) { return r[it.k] ? it.ico : '<span style="opacity:.18">' + it.ico + '</span>'; }).join('') + (r.tem_foto ? '📸' : '');
      };
      var linha = function (r) {
        var tel = String(r.telefone || '').replace(/\D/g, '');
        var wa = tel ? '<a class="wa" href="https://wa.me/' + (tel.length <= 11 ? '55' : '') + tel + '" target="_blank" rel="noopener">WhatsApp</a>' : '';
        return '<div class="eq' + (r.fez ? '' : ' falta') + '"><span class="nm">' + esc(r.nome) +
          '<small>' + r.dias_total + ' check-ins no total' + (r.legenda ? ' · "' + esc(r.legenda) + '"' : '') + '</small></span>' +
          (r.fez ? '<span class="its">' + icones(r) + '</span>' : wa) + '</div>';
      };
      el.innerHTML =
        '<div class="stats"><div class="stat"><b class="accent">' + faltam.length + '</b><span>faltam check-in</span></div>' +
        '<div class="stat"><b>' + fizeram.length + '<span class="muted" style="font-size:16px">/' + rows.length + '</span></b><span>fizeram</span></div></div>' +
        (faltam.length ? '<button class="btn dark" id="copiar" style="margin-top:14px">Copiar nomes de quem falta</button>' : '') +
        '<h2 style="margin:22px 0 10px">Faltam (' + faltam.length + ')</h2>' + (faltam.map(linha).join('') || '<p class="muted">Ninguém. Turma voando 🔥</p>') +
        '<h2 style="margin:22px 0 10px">Fizeram (' + fizeram.length + ')</h2>' + (fizeram.map(linha).join('') || '<p class="muted">Ninguém ainda.</p>');
      var cp = document.getElementById('copiar');
      if (cp) cp.addEventListener('click', function () {
        var txt = faltam.map(function (r) { return r.nome; }).join('\n');
        if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('Lista copiada'); }, function () { toast('Não deu pra copiar'); });
        else toast('Não deu pra copiar');
      });
    }).catch(function (e) {
      erroRede(e);
      var el = document.getElementById('eq');
      if (el) el.innerHTML = '<div class="empty">Não deu pra carregar.</div>';
    });
  }

  // ---------- inicio ----------
  function iniciar() {
    if (!window.supabase || !cfg.SUPABASE_URL || !cfg.SUPABASE_ANON_KEY) {
      app.innerHTML = '<div class="empty">Erro ao carregar o app. Confere a internet e abre de novo.</div>';
      return;
    }
    sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    var h = (location.hash || '').replace('#', '');
    if (['hoje', 'treino', 'mural', 'placar', 'equipe'].indexOf(h) >= 0) tab = h;
    S = store.get();
    if (S && (!S.id || !S.codigo)) S = null;
    render();
    carregarAviso();
    document.addEventListener('visibilitychange', function () { if (!document.hidden) carregarAviso(); });
    // revalida a sessao em segundo plano (codigo trocado = sai)
    if (S && S.ident) {
      rpc('login', { p_telefone: S.ident, p_codigo: S.codigo }).then(function (rows) {
        var u = rows && rows[0];
        if (!u) return; // pode ser trava temporaria; o _auth das outras chamadas decide
        var mudou = u.id !== S.id || !!u.is_staff !== S.is_staff || !!u.aceite_termo_em !== !!S.aceite;
        S.id = u.id; S.nome = u.nome; S.is_staff = !!u.is_staff; S.aceite = u.aceite_termo_em;
        salvarSessao();
        if (mudou) render();
      }).catch(function () { /* offline: segue com a sessao salva */ });
    }
    if ('serviceWorker' in navigator) {
      window.addEventListener('load', function () {
        navigator.serviceWorker.register('sw.js').catch(function () { /* opcional */ });
      });
    }
  }

  iniciar();
})();
