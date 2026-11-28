/* ==========================================================
   LEROY GUIDE · Interface
   ========================================================== */
const $  = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[c]));
const md  = s => s.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ---------- Localização via QR Code (?c=04) ---------- */
const params = new URLSearchParams(location.search);
const qrC = (params.get('c') || params.get('corredor') || '').padStart(2, '0');
const LOCAL = CORREDORES[qrC] ? qrC : null;
const localTxt = LOCAL ? `Corredor ${LOCAL} · ${CORREDORES[LOCAL].nome}` : 'Entrada da loja';

if (!sessionStorage.getItem('lg_acesso')){
  sessionStorage.setItem('lg_acesso', '1');
  Dados.log('acesso', { c: LOCAL || 'entrada' });
}

/* ---------- Elementos ---------- */
const viewStart = $('#view-start'), viewApp = $('#view-app'), viewAdmin = $('#view-admin');
const msgs = $('#messages'), typing = $('#typing'), chipsEl = $('#chips');
const input = $('#chat-input');

$('#scan-confirm').textContent = LOCAL ? `✓ QR Code do Corredor ${LOCAL}` : '✓ QR Code escaneado';
$('#app-sub').textContent = `Online · ${localTxt}`;

/* ---------- Toast ---------- */
let toastT;
function toast(txt){
  const t = $('#toast'); t.textContent = txt; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 1800);
}

/* ---------- Navegação ---------- */
let tabAtual = 'chat';
function abrirApp(tab = 'chat'){
  viewStart.classList.add('behind'); viewAdmin.classList.add('hidden');
  viewApp.classList.remove('hidden');
  setTab(tab);
}
function voltarInicio(){
  viewApp.classList.add('hidden'); viewAdmin.classList.add('hidden');
  viewStart.classList.remove('behind');
  atualizarInicio();
}
function setTab(tab){
  tabAtual = tab;
  $$('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  $$('.panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + tab));
  const titulos = { chat:'Leroy Guide', search:'Buscar produtos', map:'Mapa da loja', list:'Minha lista' };
  $('#app-title').textContent = titulos[tab];
  if (tab === 'chat'){
    if (!Chat.iniciado){ Chat.iniciado = true; Chat.enfileirar(() => Chat.saudar()); }
    if (matchMedia('(min-width: 481px)').matches) setTimeout(() => input.focus({ preventScroll:true }), 50);
  }
  if (tab === 'search') renderBusca();
  if (tab === 'map') renderMapa();
  if (tab === 'list') renderLista();
}

function atualizarInicio(){
  const pill = $('#resume-pill');
  const n = Lista.itens.length;
  pill.hidden = !n;
  pill.textContent = `📋 Continuar minha lista (${n} ${n === 1 ? 'item' : 'itens'})`;
}

function atualizarBadge(bump = false){
  const b = $('#list-badge');
  const n = Lista.contagem;
  b.textContent = n ? n : '';
  if (bump){ b.classList.remove('bump'); void b.offsetWidth; b.classList.add('bump'); }
}

function adicionar(id, q = 1, silencioso = false){
  const p = PRODUTO[id];
  if (!p || p.est === 0) return;
  Lista.add(id, q);
  atualizarBadge(true);
  atualizarBotoesAdd();
  if (!silencioso) toast(`✓ ${p.nome.split(' ').slice(0, 3).join(' ')} na lista`);
}

function atualizarBotoesAdd(){
  $$('[data-act="add"]').forEach(b => {
    const it = Lista.itens.find(x => x.id === b.dataset.id);
    if (PRODUTO[b.dataset.id].est === 0) return;
    b.classList.toggle('done', !!it); b.classList.toggle('primary', !it);
    b.textContent = it ? `✓ Na lista (${it.q})` : '+ Lista';
  });
}

/* ---------- Componentes ---------- */
function tagEstoque(p){
  if (p.est === 0) return '<span class="tag out">Esgotado nesta loja</span>';
  if (p.est <= 5)  return `<span class="tag low">Últimas ${p.est} un.</span>`;
  return `<span class="tag ok">✓ ${p.est} em estoque</span>`;
}

function cardProduto(p){
  const it = Lista.itens.find(x => x.id === p.id);
  const addBtn = p.est === 0
    ? `<button class="mini-btn" data-act="add" data-id="${p.id}" disabled>Indisponível</button>`
    : `<button class="mini-btn ${it ? 'done' : 'primary'}" data-act="add" data-id="${p.id}">${it ? `✓ Na lista (${it.q})` : '+ Lista'}</button>`;
  return `<div class="p-card">
    <div class="p-icon" aria-hidden="true">${p.icon}</div>
    <div class="p-body">
      <div class="p-name">${esc(p.nome)}</div>
      <div class="p-brand">${esc(p.marca)} · ${esc(p.info)}</div>
      <div class="p-price">${brl(p.preco)} <small>/ ${p.un}</small></div>
      <div class="tags"><span class="tag loc">📍 Corredor ${p.c} · Prat. ${p.p}</span>${tagEstoque(p)}</div>
      <div class="p-actions">${addBtn}<button class="mini-btn" data-act="map" data-id="${p.id}">🗺️ Ver no mapa</button></div>
    </div>
  </div>`;
}

function cardCalculo(proj, area, res){
  const P = PROJETOS[proj];
  const rows = res.itens.map(it => {
    const p = PRODUTO[it.id];
    return `<div class="info-row"><span class="n">${esc(p.nome)}</span><span class="q">×${it.q}</span><span class="c">C${p.c}</span></div>`;
  }).join('');
  const payload = res.itens.map(it => `${it.id}:${it.q}`).join(',');
  return `<div class="info-card">
    <div class="info-head green">${P.icon} ${P.nome} · ${area.toLocaleString('pt-BR')} m²</div>
    <div class="calc-steps">${res.passos.map(md).join('<br>')}</div>
    ${rows}
    <div class="info-foot"><span style="color:var(--text-muted)">Total estimado</span><b>${brl(res.total)}</b></div>
    <div class="info-foot" style="padding-top:0"><button class="mini-btn primary" style="width:100%;justify-content:center;height:36px" data-act="addall" data-items="${payload}">+ Adicionar tudo à lista</button></div>
  </div>`;
}

function cardTabela(titulo, linhas, rodape){
  return `<div class="info-card"><div class="info-head orange">${titulo}</div>
    ${linhas.map(([n, v]) => `<div class="info-row"><span class="n">${esc(n)}</span><span class="v">${esc(v)}</span></div>`).join('')}
    ${rodape ? `<div class="info-foot"><span style="color:var(--text-muted)">${rodape[0]}</span><b style="font-size:12px">${rodape[1]}</b></div>` : ''}
  </div>`;
}

/* ==========================================================
   CHAT
   ========================================================== */
const Chat = {
  iniciado: false,
  pendente: null,        // { tipo:'area', projeto } | { tipo:'parede', projeto, area }
  fila: Promise.resolve(),
  ticket: null,

  rolar(){ msgs.scrollTop = msgs.scrollHeight; },
  add(role, html, extra = ''){
    const w = document.createElement('div');
    w.className = 'msg ' + role;
    if (html){ const b = document.createElement('div'); b.className = 'msg-bubble'; b.innerHTML = html; w.appendChild(b); }
    if (extra){ const e = document.createElement('div'); e.className = 'msg-extra'; e.innerHTML = extra; w.appendChild(e); }
    msgs.insertBefore(w, typing);
    this.rolar();
  },
  async bot(texto, extra = '', ms = 650){
    typing.classList.add('show'); this.rolar();
    await wait(ms);
    typing.classList.remove('show');
    this.add('bot', texto ? md(texto) : '', extra);
  },
  user(texto){ this.chips([]); this.add('user', esc(texto)); },
  chips(lista){
    chipsEl.innerHTML = '';
    lista.forEach(([rotulo, fn], i) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'chip'; b.textContent = rotulo;
      b.style.animationDelay = (i * 40) + 'ms';
      b.onclick = () => { this.user(rotulo); this.enfileirar(fn); };
      chipsEl.appendChild(b);
    });
  },
  enfileirar(fn){ this.fila = this.fila.then(fn).catch(console.error); return this.fila; },
  perguntar(texto, fn){ return this.enfileirar(async () => { this.user(texto); await fn(); }); },

  menuPrincipal(){
    this.chips([
      ['🔍 Encontrar produto', () => this.pedirProduto()],
      ['🧮 Calcular projeto',  () => this.menuProjetos()],
      ['🔧 Dúvida técnica',    () => this.menuDuvidas()],
      ['🙋 Chamar atendente',  () => this.chamarAtendente()],
    ]);
  },

  async saudar(){
    await this.bot('Olá! 👋 Sou o **Leroy Guide**, o assistente desta loja.', '', 500);
    if (LOCAL) await this.bot(`Vi pelo QR Code que você está no **Corredor ${LOCAL} · ${CORREDORES[LOCAL].nome}**.`, '', 500);
    await this.bot('Escreva com suas palavras o que você precisa: um produto, um projeto ou uma dúvida. Também dá para tocar nas opções abaixo.', '', 600);
    this.menuPrincipal();
  },

  async pedirProduto(){
    await this.bot('Qual produto você procura? Pode escrever do seu jeito: "cola de cano", "privada", "fio para chuveiro"…');
    this.chips([
      ['Argamassa AC-III', () => this.responder('argamassa ac3')],
      ['Tinta para banheiro', () => this.responder('tinta banheiro')],
      ['Fita veda rosca', () => this.responder('veda rosca')],
      ['Furadeira', () => this.responder('furadeira')],
    ]);
  },

  async menuProjetos(){
    await this.bot('Eu calculo o material para você. Qual é o projeto?');
    this.chips(Object.entries(PROJETOS).map(([k, P]) => [`${P.icon} ${P.nome}`, () => this.perguntarArea(k)]));
  },

  async menuDuvidas(){
    await this.bot('Pode perguntar! Alguns exemplos que os clientes mais fazem:');
    this.chips(BASE_TECNICA.slice(0, 6).map(kb => [kb.titulo, () => this.respTecnica(kb)]));
  },

  async perguntarArea(proj){
    const P = PROJETOS[proj];
    this.pendente = { tipo:'area', projeto: proj };
    await this.bot(P.pergunta, `<div class="alert">💡 ${P.ajuda}</div>`);
    input.placeholder = 'Digite a área, ex.: 25';
    this.chips(P.sugestoes.map(v => [`${v} m²`, () => this.receberArea(proj, v)]));
  },

  async receberArea(proj, area){
    this.pendente = null; input.placeholder = 'Ex.: onde fica a argamassa AC-III?';
    if (proj === 'pintura'){
      this.pendente = { tipo:'parede', projeto: proj, area };
      await this.bot('A parede é **nova (reboco)** ou **já foi pintada** antes?');
      this.chips([
        ['🧱 Parede nova', () => this.calcular(proj, area, { paredeNova:true })],
        ['🎨 Já pintada', () => this.calcular(proj, area, { paredeNova:false })],
      ]);
      return;
    }
    await this.calcular(proj, area);
  },

  async calcular(proj, area, opcoes = {}){
    this.pendente = null;
    const res = calcular(proj, area, opcoes);
    Dados.log('projeto', { p: proj, area });
    await this.bot('Pronto! Fiz a conta e já separei os produtos com o corredor de cada um:', '', 900);
    await this.bot('', cardCalculo(proj, area, res), 300);
    const dicas = {
      pintura: 'Dica: compre todas as latas do mesmo lote para não variar a cor.',
      laminado: 'Dica: deixe as caixas 48 h no cômodo antes de instalar, para o piso se adaptar.',
      porcelanato: 'Dica: espere 72 h para rejuntar e 7 dias para tráfego pesado.',
    };
    await this.bot(dicas[proj], '', 500);
    this.chips([
      ['📋 Ver minha lista', () => setTab('list')],
      ['🗺️ Rota na loja', () => { mostrarRotaLista(); }],
      ['🧮 Outro projeto', () => this.menuProjetos()],
    ]);
  },

  async respTecnica(kb){
    Dados.log('tecnico', { kb: kb.id });
    let extra = '';
    if (kb.tabela) extra += cardTabela('⚡ Bitola × circuito', kb.tabela, ['📍 Fios e cabos', 'Corredor 07']);
    if (kb.alerta) extra += `<div class="alert">⚠️ ${kb.alerta}</div>`;
    await this.bot(kb.r, extra, 800);
    const prods = kb.prods.map(id => PRODUTO[id]).slice(0, 3);
    await this.bot('Produtos que resolvem isso aqui na loja:', prods.map(cardProduto).join(''), 450);
    this.chips([
      ['🔧 Outra dúvida', () => this.menuDuvidas()],
      ['🗺️ Ver no mapa', () => mostrarNoMapa(prods.map(p => p.id))],
      ['🙋 Falar com atendente', () => this.chamarAtendente()],
    ]);
  },

  async chamarAtendente(){
    const corr = LOCAL || ultimoCorredor || null;
    if (!this.ticket){
      this.ticket = { cod: 'A' + String(Math.floor(Math.random() * 90) + 10), min: 2 + Math.floor(Math.random() * 3) };
      Dados.log('atendente', { c: corr || 'entrada' });
    }
    const onde = corr ? `Corredor ${corr} · ${CORREDORES[corr].nome}` : 'Balcão de atendimento (entrada)';
    await this.bot('Chamei um especialista para você. Enquanto ele chega, posso continuar ajudando por aqui.',
      `<div class="ticket"><div class="lbl">Sua senha</div><div class="code">${this.ticket.cod}</div><div class="lbl">📍 ${onde} · chega em ~${this.ticket.min} min</div></div>`, 700);
    this.menuPrincipal();
  },

  async responder(texto){
    // Resposta numérica a uma pergunta pendente (área do projeto)
    if (this.pendente?.tipo === 'area'){
      const area = extrairArea(texto);
      if (area) return this.receberArea(this.pendente.projeto, area);
    }
    if (this.pendente?.tipo === 'parede'){
      const n = norm(texto);
      if (/nova|reboco|crua|sem tinta/.test(n)) return this.calcular('pintura', this.pendente.area, { paredeNova:true });
      if (/pintada|ja|antiga|velha/.test(n))    return this.calcular('pintura', this.pendente.area, { paredeNova:false });
    }
    this.pendente = null; input.placeholder = 'Ex.: onde fica a argamassa AC-III?';

    const r = interpretar(texto);
    switch (r.tipo){
      case 'saudacao': await this.bot('Oi! 😊 Em que posso ajudar?'); return this.menuPrincipal();
      case 'menu':     await this.bot('Claro! Escolha uma opção ou escreva o que precisa:'); return this.menuPrincipal();
      case 'atendente':return this.chamarAtendente();
      case 'lista':    return setTab('list');
      case 'mapa':     return setTab('map');
      case 'projeto':  return r.area ? this.receberArea(r.projeto, r.area) : this.perguntarArea(r.projeto);
      case 'tecnico':  return this.respTecnica(r.kb);
      case 'produto': {
        const res = r.resultados;
        Dados.log('busca', { q: texto, n: res.length, origem:'chat' });
        const top = res.slice(0, 3);
        const intro = res.length === 1 ? 'Achei! 🎯' : `Encontrei ${res.length} opções. As mais indicadas:`;
        await this.bot(intro, top.map(cardProduto).join(''), 750);
        if (top[0].est === 0){
          const alt = res.find(p => p.est > 0);
          await this.bot(alt ? `O **${top[0].nome}** acabou nesta loja, mas o **${alt.nome}** está disponível no corredor ${alt.c}.` : 'Esse item acabou nesta loja. Um atendente pode verificar a entrega pelo site.', '', 500);
        }
        const chips = [];
        if (res.length > 3) chips.push([`Ver todos (${res.length})`, () => irParaBusca(texto)]);
        chips.push(['🗺️ Rota até lá', () => mostrarNoMapa(top.filter(p => p.est > 0).slice(0, 3).map(p => p.id))]);
        chips.push(['🔍 Buscar outro', () => this.pedirProduto()]);
        return this.chips(chips);
      }
      default: {
        Dados.log('busca', { q: texto, n: 0, origem:'chat' });
        await this.bot(`Não encontrei **"${esc(texto)}"** no catálogo desta loja. Registrei sua busca para a equipe da loja avaliar.`, '', 700);
        await this.bot('Quer tentar com outras palavras ou falar com um especialista?', '', 400);
        return this.chips([
          ['🙋 Chamar atendente', () => this.chamarAtendente()],
          ['📂 Ver por categoria', () => setTab('search')],
          ['🧮 Calcular projeto', () => this.menuProjetos()],
        ]);
      }
    }
  },
};

$('#chat-form').addEventListener('submit', e => {
  e.preventDefault();
  const t = input.value.trim();
  if (!t) return;
  input.value = '';
  Chat.user(t);
  Chat.enfileirar(() => Chat.responder(t));
});

/* Entrada por voz (Web Speech API, quando o navegador suporta) */
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
if (SR){
  const mic = $('#btn-mic'); mic.hidden = false;
  const rec = new SR(); rec.lang = 'pt-BR'; rec.interimResults = false;
  rec.onresult = e => { input.value = e.results[0][0].transcript; $('#chat-form').requestSubmit(); };
  rec.onend = () => mic.classList.remove('rec');
  rec.onerror = () => { mic.classList.remove('rec'); toast('Não consegui ouvir. Tente de novo.'); };
  mic.onclick = () => {
    if (mic.classList.contains('rec')){ rec.stop(); return; }
    try { rec.start(); mic.classList.add('rec'); } catch {}
  };
}

/* ==========================================================
   BUSCA
   ========================================================== */
const sInput = $('#search-input');
let catAtual = null, buscaLogT;
const POPULARES = ['m2','t1','h3','p1','e2','b1'];

function renderCats(){
  const el = $('#cat-chips');
  el.innerHTML = `<button class="chip ${!catAtual ? 'on' : ''}" data-cat="">Todos</button>` +
    CORR_IDS.map(c => [c, CORREDORES[c]]).map(([c, C]) => `<button class="chip ${catAtual === c ? 'on' : ''}" data-cat="${c}">${C.icon} ${C.nome}</button>`).join('');
}

function renderBusca(){
  renderCats();
  const q = sInput.value.trim();
  const box = $('#search-results');
  if (!q && !catAtual){
    box.innerHTML = `<div class="results-meta">Mais procurados nesta loja</div><div class="results">${POPULARES.map(id => cardProduto(PRODUTO[id])).join('')}</div>`;
    return;
  }
  const res = q ? buscar(q, catAtual) : PRODUTOS.filter(p => p.c === catAtual);
  if (!res.length){
    box.innerHTML = `<div class="empty"><div class="big">🔎</div>Nada encontrado para <b>"${esc(q)}"</b>${catAtual ? ` em ${CORREDORES[catAtual].nome}` : ''}.<br>Tente outra palavra ou pergunte ao assistente.<br><br>
      <button class="mini-btn primary" data-act="ask" data-q="${esc(q)}">💬 Perguntar ao assistente</button>
      <button class="mini-btn" data-act="help">🙋 Atendente</button></div>`;
    return;
  }
  const meta = catAtual && !q ? `${res.length} produtos · Corredor ${catAtual} · ${CORREDORES[catAtual].nome}` : `${res.length} resultado${res.length > 1 ? 's' : ''} para "${esc(q)}"`;
  box.innerHTML = `<div class="results-meta">${meta}</div><div class="results">${res.map(cardProduto).join('')}</div>`;
}

sInput.addEventListener('input', () => {
  renderBusca();
  clearTimeout(buscaLogT);
  const q = sInput.value.trim();
  if (q.length >= 3) buscaLogT = setTimeout(() => Dados.log('busca', { q, n: buscar(q, catAtual).length, origem:'busca' }), 1200);
});
$('#cat-chips').addEventListener('click', e => {
  const b = e.target.closest('[data-cat]'); if (!b) return;
  catAtual = b.dataset.cat || null; renderBusca();
  b.scrollIntoView({ inline:'center', block:'nearest', behavior:'smooth' });
});
function irParaBusca(q){ sInput.value = q; catAtual = null; setTab('search'); }

/* ==========================================================
   MAPA
   ========================================================== */
let mapaAlvos = [];      // corredores destacados, na ordem da rota
let mapaFoco = null;     // { c, produto? }
let ultimoCorredor = null;

function corrPos(c){
  const n = parseInt(c, 10), row = n <= 8 ? 0 : 1, i = (n - 1) % 8;
  const x = 22 + i * 36, y = row ? 148 : 28;
  return { x, y, w:22, h:92, cx: x + 11, ay: row ? 251 : 134 };
}
const ENTRADA = { x: 240, y: 277 };
function pontoVoce(){ return LOCAL ? { x: corrPos(LOCAL).cx, y: corrPos(LOCAL).ay } : ENTRADA; }

function rota(alvos){
  const ini = pontoVoce();
  const pts = [[ini.x, ini.y]];
  let cur = { x: ini.x, y: ini.y };
  if (!LOCAL){ pts.push([ini.x, 251]); cur = { x: ini.x, y: 251 }; }
  for (const c of alvos){
    const p = corrPos(c);
    if (cur.y !== p.ay){
      const meio = (cur.x + p.cx) / 2;
      const gaps = [11, ...Array.from({ length: 7 }, (_, i) => 51 + 36 * i), 308];
      const gx = gaps.reduce((a, b) => Math.abs(b - meio) < Math.abs(a - meio) ? b : a);
      pts.push([gx, cur.y], [gx, p.ay]);
    }
    pts.push([p.cx, p.ay]);
    cur = { x: p.cx, y: p.ay };
  }
  return pts;
}

function renderMapa(){
  const svg = $('#map-svg');
  let h = '';
  h += `<rect class="zone" x="10" y="264" width="140" height="28" rx="6"/><text class="zone-txt" x="80" y="282">CAIXAS</text>`;
  h += `<rect class="zone" x="170" y="264" width="140" height="28" rx="6"/><text class="zone-txt" x="240" y="282" dx="34">ENTRADA</text>`;
  Object.keys(CORREDORES).forEach(c => {
    const p = corrPos(c), hl = mapaAlvos.includes(c) || mapaFoco?.c === c;
    const pulse = mapaFoco?.c === c ? ' pulse' : '';
    h += `<rect class="shelf${hl ? ' hl' + pulse : ''}" data-c="${c}" x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" rx="4"><title>Corredor ${c} · ${CORREDORES[c].nome}</title></rect>`;
    h += `<text class="num${hl ? ' hl' : ''}" x="${p.cx}" y="${p.y + p.h / 2 + 4}">${c}</text>`;
  });
  const alvos = mapaAlvos.length ? mapaAlvos : (mapaFoco ? [mapaFoco.c] : []);
  if (alvos.length){
    const pts = rota(alvos);
    h += `<polyline class="route" points="${pts.map(p => p.join(',')).join(' ')}"/>`;
    if (alvos.length > 1) alvos.forEach((c, i) => {
      const p = corrPos(c);
      h += `<circle class="step" cx="${p.cx}" cy="${p.ay}" r="7.5"/><text class="step-txt" x="${p.cx}" y="${p.ay + 3}">${i + 1}</text>`;
    });
  }
  const v = pontoVoce();
  h += `<circle class="you-ring" cx="${v.x}" cy="${v.y}" r="9"/><circle class="you" cx="${v.x}" cy="${v.y}" r="5.5"/>`;
  svg.innerHTML = h;

  // Painel de informação
  const info = $('#map-info');
  if (mapaAlvos.length > 1){
    info.innerHTML = `<h3>🧭 Rota com ${mapaAlvos.length} paradas</h3><p>Siga a linha laranja na ordem dos números. A rota passa pelos corredores da sua lista do mais próximo ao mais distante, sem voltar.</p>`;
  } else if (mapaFoco){
    const C = CORREDORES[mapaFoco.c], pr = mapaFoco.produto;
    const dist = LOCAL ? Math.abs(parseInt(mapaFoco.c, 10) - parseInt(LOCAL, 10)) : null;
    const perto = dist === 0 ? 'Você já está neste corredor!' : dist !== null ? `Fica a ${dist} corredor${dist > 1 ? 'es' : ''} de você.` : 'Siga a linha laranja a partir da entrada.';
    const qtd = PRODUTOS.filter(p => p.c === mapaFoco.c).length;
    info.innerHTML = pr
      ? `<h3>📍 Corredor ${mapaFoco.c} · Prateleira ${pr.p}</h3><p><b style="color:var(--text)">${esc(pr.nome)}</b><br>${C.icon} Seção ${C.nome}. ${perto}</p>`
      : `<h3>${C.icon} Corredor ${mapaFoco.c} · ${C.nome}</h3><p>${qtd} produtos neste corredor. ${perto}</p><div class="p-actions"><button class="mini-btn primary" data-act="cat" data-c="${mapaFoco.c}">Ver produtos do corredor</button></div>`;
  } else {
    info.innerHTML = `<h3>🗺️ Você está ${LOCAL ? 'no ' + localTxt : 'na entrada'}</h3><p>Toque em um corredor para ver o que tem nele, ou use "Ver no mapa" em qualquer produto para traçar a rota.</p>`;
  }

  $('#corr-list').innerHTML = CORR_IDS.map(c => [c, CORREDORES[c]]).map(([c, C]) =>
    `<button class="corr-item ${mapaAlvos.includes(c) || mapaFoco?.c === c ? 'on' : ''}" data-c="${c}"><b>${c}</b> ${C.icon} ${C.nome}</button>`).join('');
}

function mostrarNoMapa(ids){
  const prods = ids.map(id => PRODUTO[id]).filter(Boolean);
  if (!prods.length) return;
  if (prods.length === 1){ mapaAlvos = []; mapaFoco = { c: prods[0].c, produto: prods[0] }; }
  else { mapaFoco = null; mapaAlvos = [...new Set(prods.map(p => p.c))].sort(); }
  ultimoCorredor = prods[0].c;
  prods.forEach(p => Dados.log('mapa', { c: p.c }));
  setTab('map');
}

function mostrarRotaLista(){
  if (!Lista.itens.length){ toast('Sua lista está vazia'); return; }
  mapaFoco = null;
  mapaAlvos = [...new Set(Lista.rota().filter(x => !x.ok).map(x => PRODUTO[x.id].c))];
  if (!mapaAlvos.length) mapaAlvos = [...new Set(Lista.rota().map(x => PRODUTO[x.id].c))];
  if (mapaAlvos.length === 1){ mapaFoco = { c: mapaAlvos[0] }; mapaAlvos = []; }
  setTab('map');
}

function focarCorredor(c){ mapaAlvos = []; mapaFoco = { c }; ultimoCorredor = c; Dados.log('mapa', { c }); renderMapa(); }

/* ==========================================================
   LISTA
   ========================================================== */
function renderLista(){
  const box = $('#list-body');
  if (!Lista.itens.length){
    box.innerHTML = `<div class="empty"><div class="big">📋</div><b>Sua lista está vazia</b><br>Adicione produtos pela busca ou peça para o assistente calcular um projeto. A lista fica salva neste celular.<br><br>
      <button class="mini-btn primary" data-act="tab" data-tab="search">🔍 Buscar produtos</button>
      <button class="mini-btn" data-act="projeto">🧮 Calcular projeto</button></div>`;
    return;
  }
  const rota = Lista.rota();
  const pegos = Lista.pegos, n = Lista.itens.length;
  let html = `<div class="list-summary">
    <div class="ls-top"><div><div class="ls-meta">Total estimado · ${Lista.contagem} un.</div><div class="ls-total">${brl(Lista.total)}</div></div>
    <div class="ls-meta" style="text-align:right">${pegos} de ${n} itens<br>no carrinho</div></div>
    <div class="progress"><i style="width:${(pegos / n) * 100}%"></i></div>
    <div class="ls-actions">
      <button class="mini-btn primary" data-act="rota">🧭 Rota na loja</button>
      <button class="mini-btn" data-act="share">📤 Compartilhar</button>
      <button class="mini-btn" data-act="finish">✅ Finalizar</button>
      <button class="mini-btn" data-act="clear">🗑️ Limpar</button>
    </div></div>`;
  let ultimo = null, passo = 0;
  for (const it of rota){
    const p = PRODUTO[it.id];
    if (p.c !== ultimo){
      ultimo = p.c; passo++;
      html += `<div class="group-title"><span class="step-n">${passo}</span>Corredor ${p.c} · ${CORREDORES[p.c].nome}</div>`;
    }
    html += `<div class="l-item ${it.ok ? 'ok' : ''}">
      <button class="check ${it.ok ? 'on' : ''}" data-act="toggle" data-id="${p.id}" aria-label="${it.ok ? 'Desmarcar' : 'Marcar como pego'}">${it.ok ? '<svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="m3 8 3.5 3.5L13 5" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ''}</button>
      <div class="l-body"><div class="l-name">${esc(p.nome)}</div><div class="l-sub">Prat. ${p.p} · ${brl(p.preco)} × ${it.q} = <b style="color:var(--text)">${brl(p.preco * it.q)}</b></div></div>
      <div class="stepper"><button data-act="dec" data-id="${p.id}" aria-label="Diminuir">−</button><span>${it.q}</span><button data-act="inc" data-id="${p.id}" aria-label="Aumentar">+</button></div>
      <button class="del" data-act="del" data-id="${p.id}" aria-label="Remover">✕</button>
    </div>`;
  }
  box.innerHTML = html;
}

function textoLista(){
  const linhas = Lista.rota().map(it => { const p = PRODUTO[it.id]; return `• ${it.q}× ${p.nome} — Corredor ${p.c}, Prat. ${p.p} (${brl(p.preco * it.q)})`; });
  return `🛠️ Minha lista · Leroy Merlin ${STORE.unidade}\n\n${linhas.join('\n')}\n\nTotal estimado: ${brl(Lista.total)}\nMontada com o Leroy Guide`;
}

async function compartilhar(){
  const txt = textoLista();
  Dados.log('compartilhar');
  if (navigator.share){ try { await navigator.share({ title:'Minha lista · Leroy Guide', text: txt }); return; } catch {} }
  window.open('https://wa.me/?text=' + encodeURIComponent(txt), '_blank', 'noopener');
}

/* ---------- Avaliação ---------- */
let nota = 0;
function abrirAvaliacao(){
  nota = 0; $('#rating-text').value = '';
  $('#stars').innerHTML = [1,2,3,4,5].map(i => `<button class="star" data-n="${i}" aria-label="${i} estrela${i > 1 ? 's' : ''}">⭐</button>`).join('');
  $('#sheet-bg').classList.add('open'); $('#sheet-bg').setAttribute('aria-hidden', 'false');
}
function fecharAvaliacao(){ $('#sheet-bg').classList.remove('open'); $('#sheet-bg').setAttribute('aria-hidden', 'true'); }
$('#stars').addEventListener('click', e => {
  const b = e.target.closest('.star'); if (!b) return;
  nota = +b.dataset.n;
  $$('.star').forEach(s => s.classList.toggle('on', +s.dataset.n <= nota));
});
$('#btn-rate').onclick = () => {
  if (!nota){ toast('Escolha de 1 a 5 estrelas'); return; }
  Dados.log('avaliacao', { nota, txt: $('#rating-text').value.trim().slice(0, 200) });
  fecharAvaliacao();
  toast('Obrigado! Boa obra 🛠️');
};
$('#btn-rate-skip').onclick = fecharAvaliacao;
$('#sheet-bg').addEventListener('click', e => { if (e.target.id === 'sheet-bg') fecharAvaliacao(); });

/* ==========================================================
   PAINEL DO GESTOR (coleta de dados)
   ========================================================== */
function barras(lista, warn = false){
  if (!lista.length) return '<div class="hint">Sem dados ainda.</div>';
  const max = lista[0][1];
  return lista.map(([k, v]) => `<div class="bar-row ${warn ? 'warn' : ''}"><span class="bl" title="${esc(k)}">${esc(k)}</span><span class="bt"><i style="width:${(v / max) * 100}%"></i></span><span class="bv">${v}</span></div>`).join('');
}

function renderAdmin(){
  const r = Dados.resumo();
  const box = $('#admin-body');
  const taxa = r.buscas ? Math.round(r.semResultado / r.buscas * 100) : 0;
  box.innerHTML = `
    <div class="kpis">
      <div class="kpi"><div class="k-val">${r.acessos}</div><div class="k-lbl">Acessos via QR Code</div></div>
      <div class="kpi"><div class="k-val">${r.buscas}</div><div class="k-lbl">Buscas realizadas</div></div>
      <div class="kpi warn"><div class="k-val">${taxa}%</div><div class="k-lbl">Buscas sem resultado</div></div>
      <div class="kpi good"><div class="k-val">${r.nota ? r.nota.toFixed(1).replace('.', ',') + ' ★' : '—'}</div><div class="k-lbl">Satisfação (${r.nNotas} avaliações)</div></div>
      <div class="kpi"><div class="k-val">${r.adicoes}</div><div class="k-lbl">Itens adicionados à lista</div></div>
      <div class="kpi"><div class="k-val">${r.atendentes}</div><div class="k-lbl">Atendentes chamados</div></div>
    </div>
    <div class="block"><h4>🔥 Mais procurados</h4><div class="hint">O que os clientes buscam com mais frequência.</div>${barras(r.topTermos)}</div>
    <div class="block"><h4>⚠️ Procurados e não encontrados</h4><div class="hint">Oportunidade: produto fora do mix da loja ou sinalização ruim.</div>${barras(r.topFalhas, true)}</div>
    <div class="block"><h4>📍 Corredores com mais interesse</h4><div class="hint">Ajuda a decidir onde colocar mais atendentes no horário de pico.</div>${barras(r.topCorredores.map(([c, v]) => [`${c} · ${CORREDORES[c]?.nome || 'Entrada'}`, v]))}</div>
    <div class="block"><h4>💬 Comentários recentes</h4>${r.comentarios.length ? r.comentarios.map(c => `<div class="quote">"${esc(c.txt)}" <span>· ${'★'.repeat(c.nota)}</span></div>`).join('') : '<div class="hint">Nenhum comentário ainda.</div>'}</div>
    <div class="admin-actions">
      <button class="mini-btn" data-act="csv">⬇️ Exportar CSV</button>
      <button class="mini-btn" data-act="seed">🧪 Carregar dados de exemplo</button>
      <button class="mini-btn" data-act="wipe">🗑️ Limpar dados</button>
    </div>
    <p class="hint" style="margin-top:12px;font-size:11px;color:var(--text-muted);line-height:1.5">Os dados são anônimos e ficam neste navegador (demo). Em produção, seriam enviados para a API da loja e consolidados por unidade.</p>`;
}

function exportarCSV(){
  const linhas = [['tipo','data_hora','termo','resultados','produto','quantidade','corredor','nota','comentario']];
  Dados.eventos.forEach(e => linhas.push([e.t, new Date(e.ts).toISOString(), e.t === 'busca' ? e.q : '', e.n ?? '', e.id || e.p || e.kb || '', e.t === 'add' ? e.q : '', e.c || '', e.nota || '', e.txt || '']));
  const csv = linhas.map(l => l.map(v => `"${String(v).replace(/"/g, '""')}"`).join(';')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['﻿' + csv], { type:'text/csv;charset=utf-8' }));
  a.download = 'leroy-guide-dados.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* ==========================================================
   EVENTOS GLOBAIS (delegação)
   ========================================================== */
$('#screen').addEventListener('click', e => {
  const shelf = e.target.closest('.shelf, .corr-item');
  if (shelf){ focarCorredor(shelf.dataset.c); return; }

  const b = e.target.closest('[data-act]');
  if (!b) return;
  const id = b.dataset.id;
  switch (b.dataset.act){
    case 'add':    adicionar(id); break;
    case 'map':    mostrarNoMapa([id]); break;
    case 'addall': {
      b.dataset.items.split(',').forEach(s => { const [i, q] = s.split(':'); adicionar(i, +q, true); });
      b.textContent = '✓ Tudo adicionado à lista'; b.disabled = true;
      toast('✓ Itens do projeto na lista'); break;
    }
    case 'tab':    setTab(b.dataset.tab); break;
    case 'cat':    catAtual = b.dataset.c; sInput.value = ''; setTab('search'); break;
    case 'ask':    setTab('chat'); Chat.perguntar(b.dataset.q, () => Chat.responder(b.dataset.q)); break;
    case 'help':   setTab('chat'); Chat.perguntar('Quero falar com um atendente', () => Chat.chamarAtendente()); break;
    case 'projeto':setTab('chat'); Chat.perguntar('Quero calcular um projeto', () => Chat.menuProjetos()); break;
    case 'toggle': Lista.toggle(id); renderLista(); if (Lista.pegos === Lista.itens.length) toast('🎉 Tudo no carrinho!'); break;
    case 'inc':    Lista.qtd(id, 1); renderLista(); atualizarBadge(); break;
    case 'dec':    Lista.qtd(id, -1); renderLista(); atualizarBadge(); break;
    case 'del':    Lista.remover(id); renderLista(); atualizarBadge(); atualizarBotoesAdd(); break;
    case 'rota':   mostrarRotaLista(); break;
    case 'share':  compartilhar(); break;
    case 'finish': abrirAvaliacao(); break;
    case 'clear':  if (confirmarLimpar(b)){ Lista.limpar(); renderLista(); atualizarBadge(); atualizarBotoesAdd(); } break;
    case 'csv':    exportarCSV(); break;
    case 'seed':   Dados.exemplo(); renderAdmin(); toast('Dados de exemplo carregados'); break;
    case 'wipe':   Dados.limpar(); renderAdmin(); toast('Dados apagados'); break;
  }
});

// Confirmação em dois toques (sem alert/confirm do navegador)
function confirmarLimpar(b){
  if (b.dataset.confirm){ return true; }
  b.dataset.confirm = '1'; b.textContent = 'Toque de novo'; b.style.borderColor = 'var(--red)';
  setTimeout(() => { if (b.isConnected){ delete b.dataset.confirm; b.textContent = '🗑️ Limpar'; b.style.borderColor = ''; } }, 2500);
  return false;
}

$$('.tab').forEach(t => t.addEventListener('click', () => setTab(t.dataset.tab)));
$('#btn-start').onclick = () => abrirApp('chat');
$('#btn-home').onclick = voltarInicio;
$('#btn-help').onclick = () => { setTab('chat'); Chat.perguntar('Quero falar com um atendente', () => Chat.chamarAtendente()); };
$('#resume-pill').onclick = () => abrirApp('list');
$('#btn-admin').onclick = () => { viewStart.classList.add('behind'); viewAdmin.classList.remove('hidden'); renderAdmin(); };
$('#btn-admin-back').onclick = voltarInicio;

$$('.feature-item').forEach(f => f.addEventListener('click', () => {
  abrirApp(f.dataset.go);
  if (f.dataset.ask === 'projeto') Chat.perguntar('Quero calcular um projeto', () => Chat.menuProjetos());
  if (f.dataset.ask === 'duvida')  Chat.perguntar('Tenho uma dúvida técnica', () => Chat.menuDuvidas());
}));

/* ---------- Inicialização ---------- */
atualizarInicio();
atualizarBadge();
if (params.has('painel')){ viewStart.classList.add('behind'); viewAdmin.classList.remove('hidden'); renderAdmin(); }
