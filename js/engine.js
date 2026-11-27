/* ==========================================================
   LEROY GUIDE · Motor do assistente
   - Busca no catálogo (texto livre, sem acento, sinônimos, erros de digitação)
   - Interpretação de intenção do cliente
   - Calculadora de projetos
   - Estado da lista de compras e coleta de dados (localStorage)
   ========================================================== */

/* ---------- Utilidades ---------- */
const brl = v => v.toLocaleString('pt-BR', { style:'currency', currency:'BRL' });

function norm(s){
  return String(s).toLowerCase()
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/m²/g, 'm2')
    .replace(/[^a-z0-9,.\s]/g, ' ')
    .replace(/\s+/g, ' ').trim();
}

const STOPWORDS = new Set(('a o as os um uma uns umas de da do das dos para pra pro com sem em no na nos nas e ou que ' +
  'quero queria preciso precisando procuro procurando busco buscando estou to tou eu me voce voces vcs tem tens ' +
  'onde fica ficam encontro acho achar comprar compra levar ver mostrar mostra qual quais algum alguma ' +
  'favor por ola oi bom boa dia tarde noite obrigado obrigada vou ir aqui loja leroy merlin produto produtos coisa').split(' '));

function lev(a, b){
  if (Math.abs(a.length - b.length) > 2) return 9;
  const m = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j++) m[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i-1][j] + 1, m[i][j-1] + 1, m[i-1][j-1] + (a[i-1] === b[j-1] ? 0 : 1));
  return m[a.length][b.length];
}

function tokens(text){
  return norm(text).split(' ')
    .map(t => t.replace(/^[.,]+|[.,]+$/g, ''))
    .filter(t => t && !STOPWORDS.has(t))
    .map(t => SINONIMOS[t] || t);
}

/* ---------- Índice de busca ---------- */
const PRODUTO = Object.fromEntries(PRODUTOS.map(p => [p.id, p]));
const INDICE = PRODUTOS.map(p => ({
  p,
  nome: new Set(norm(p.nome).split(' ')),
  palavras: new Set(norm(`${p.nome} ${p.marca} ${p.tags} ${CORREDORES[p.c].nome}`).split(' ')),
}));

// Pontuação: palavra no nome (4) > palavra-chave/marca (3) > início de palavra (2) > erro de digitação (1)
function pontuaToken(tok, palavras, nome){
  const singular = tok.length > 3 && tok.endsWith('s') ? tok.slice(0, -1) : null;
  if (nome.has(tok) || (singular && nome.has(singular))) return 4;
  if (palavras.has(tok) || (singular && palavras.has(singular))) return 3;
  let best = 0;
  for (const w of palavras){
    if (tok.length >= 3 && w.startsWith(tok)) best = Math.max(best, 2);
    else if (tok.length >= 4 && w.length >= 4){
      const d = lev(tok, w);
      if (d === 1 || (d === 2 && tok.length >= 7)) best = Math.max(best, 1);
    }
  }
  return best;
}

function buscar(texto, categoria = null){
  const toks = tokens(texto);
  let base = categoria ? INDICE.filter(x => x.p.c === categoria) : INDICE;
  if (!toks.length) return categoria ? base.map(x => x.p) : [];
  const scored = base.map(x => {
    let s = 0, hits = 0;
    for (const t of toks){ const v = pontuaToken(t, x.palavras, x.nome); s += v; if (v) hits++; }
    return { p: x.p, s, hits };
  }).filter(x => x.s > 0);
  if (!scored.length) return [];
  const max = Math.max(...scored.map(x => x.s));
  return scored
    .filter(x => x.s >= max * 0.6)
    .sort((a, b) => b.s - a.s || (b.p.est > 0) - (a.p.est > 0) || a.p.preco - b.p.preco)
    .map(x => x.p);
}

/* ---------- Base técnica ---------- */
function buscarTecnico(texto){
  const toks = tokens(texto);
  let melhor = null, melhorS = 0;
  for (const kb of BASE_TECNICA){
    let s = 0;
    for (const t of toks) if (kb.k.some(k => k === t || (t.length >= 4 && k.startsWith(t)) || (k.length >= 4 && t.startsWith(k)))) s++;
    if (s > melhorS){ melhorS = s; melhor = kb; }
  }
  return { kb: melhor, score: melhorS };
}

/* ---------- Interpretação de intenção ---------- */
function extrairArea(texto){
  const m = norm(texto).match(/(\d+(?:[.,]\d+)?)\s*(m2|m|metros?(?: quadrados)?)?\b/);
  if (!m) return null;
  const v = parseFloat(m[1].replace(',', '.'));
  return v > 0 && v <= 2000 ? v : null;
}

function interpretar(texto){
  const n = norm(texto);
  const curto = n.split(' ').length <= 3;

  if (/^(oi|ola|bom dia|boa tarde|boa noite|e ai|hey|opa)\b/.test(n) && curto) return { tipo:'saudacao' };
  if (/(atendente|vendedor|funcionari|humano|pessoa|alguem me ajud|falar com)/.test(n)) return { tipo:'atendente' };
  if (/(minha lista|ver lista|lista de compra|carrinho)/.test(n)) return { tipo:'lista' };
  if (/(\bmapa\b|onde estou)/.test(n)) return { tipo:'mapa' };
  if (/^(menu|inicio|comecar|recomecar|ajuda)$/.test(n)) return { tipo:'menu' };

  const calc = /(quant[ao]s?|calcul|orcamento|m2|metros|preciso de tudo|lista para|projeto)/.test(n);
  const area = /\d/.test(n) ? extrairArea(texto) : null;
  if (/(pintar|pintura)/.test(n) && (calc || /(parede|quarto|sala|casa|comodo|apartamento)/.test(n)) || /quanta tinta|quantas latas/.test(n))
    return { tipo:'projeto', projeto:'pintura', area };
  if (/laminado/.test(n) && (calc || /(instalar|colocar|trocar)/.test(n)))
    return { tipo:'projeto', projeto:'laminado', area };
  if (/(porcelanato|ceramica|piso)/.test(n) && (calc || /(assentar|colocar|trocar|instalar)/.test(n)))
    return { tipo:'projeto', projeto: /laminado/.test(n) ? 'laminado' : 'porcelanato', area };

  const pergunta = /\?|^(qual|quais|como|quando|pode|posso|devo|precis|o que|que|diferenca|por que|porque|vale|serve|usar)|queimand|desarm|vazand|pingand|quebr|estrag|mofo|infiltr/.test(n);
  const tec = buscarTecnico(texto);
  if (tec.kb && (tec.score >= 3 || (pergunta && tec.score >= 2))) return { tipo:'tecnico', kb: tec.kb };

  const res = buscar(texto);
  if (res.length) return { tipo:'produto', resultados: res };
  if (tec.kb && tec.score >= 1 && pergunta) return { tipo:'tecnico', kb: tec.kb };
  return { tipo:'desconhecido' };
}

/* ---------- Calculadora de projetos ---------- */
function calcular(projeto, area, opcoes = {}){
  const itens = [], passos = [];
  const add = (id, q) => { if (q > 0) itens.push({ id, q }); };
  const fmt = v => v.toLocaleString('pt-BR', { maximumFractionDigits: 1 });

  if (projeto === 'pintura'){
    const demaos = 2, need = area * demaos;
    let c18 = Math.floor(need / 200), rest = need - c18 * 200, c36 = Math.ceil(rest / 40);
    if (c36 >= 5){ c18 += 1; c36 = 0; }
    passos.push(`${fmt(area)} m² × ${demaos} demãos = **${fmt(need)} m²** de cobertura`);
    passos.push(`Tinta: ${c18 ? c18 + ' × 18L (200 m²/demão)' : ''}${c18 && c36 ? ' + ' : ''}${c36 ? c36 + ' × 3,6L (40 m²/demão)' : ''}`);
    add('t2', c18); add('t1', c36);
    if (opcoes.paredeNova){
      const sel = Math.ceil(area / 35);
      passos.push(`Parede nova: ${sel} × selador (35 m² cada)`);
      add('t4', sel);
    } else {
      add('a4', Math.max(2, Math.ceil(area / 10)));
    }
    add('a1', area > 60 ? 2 : 1); add('a2', 1); add('a5', 1);
    add('a3', Math.max(1, Math.ceil(area / 30))); add('a6', 1);
  }

  if (projeto === 'laminado'){
    const cx = Math.ceil(area * 1.10 / 2.40);
    const manta = Math.ceil(area * 1.05 / 10);
    const perim = 4 * Math.sqrt(area);
    const rod = Math.ceil(perim / 2.40);
    passos.push(`${fmt(area)} m² + 10% de perda nos cortes = **${fmt(area * 1.1)} m²** → ${cx} caixas de 2,40 m²`);
    passos.push(`Manta: ${manta} rolo(s) de 10 m² · Rodapé: ~${fmt(perim)} m de perímetro → ${rod} barras`);
    add('s1', cx); add('s3', manta); add('s4', rod); add('f2', 1);
  }

  if (projeto === 'porcelanato'){
    const cx = Math.ceil(area * 1.10 / 1.44);
    const arg = Math.ceil(area / 4);
    const rej = Math.ceil(area / 5);
    const esp = Math.max(1, Math.ceil(area * 4 / 100));
    passos.push(`${fmt(area)} m² + 10% de perda = **${fmt(area * 1.1)} m²** → ${cx} caixas de 1,44 m²`);
    passos.push(`Argamassa AC-III (dupla colagem): ${arg} saco(s) · Rejunte: ${rej} saco(s)`);
    add('r1', cx); add('m2', arg); add('m4', rej); add('m5', esp); add('m6', 1); add('f1', 1);
  }

  const total = itens.reduce((s, it) => s + PRODUTO[it.id].preco * it.q, 0);
  return { itens, passos, total };
}

/* ---------- Estado persistente: lista + eventos ---------- */
const DB = {
  get(k, def){ try { return JSON.parse(localStorage.getItem(k)) ?? def; } catch { return def; } },
  set(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

const Lista = {
  itens: DB.get('lg_lista', []),
  salvar(){ DB.set('lg_lista', this.itens); },
  add(id, q = 1){
    const it = this.itens.find(x => x.id === id);
    if (it) it.q += q; else this.itens.push({ id, q, ok:false });
    this.salvar(); Dados.log('add', { id, q });
  },
  qtd(id, delta){
    const it = this.itens.find(x => x.id === id); if (!it) return;
    it.q = Math.max(1, it.q + delta); this.salvar();
  },
  toggle(id){ const it = this.itens.find(x => x.id === id); if (it){ it.ok = !it.ok; this.salvar(); } },
  remover(id){ this.itens = this.itens.filter(x => x.id !== id); this.salvar(); },
  limpar(){ this.itens = []; this.salvar(); },
  get contagem(){ return this.itens.reduce((s, x) => s + x.q, 0); },
  get total(){ return this.itens.reduce((s, x) => s + PRODUTO[x.id].preco * x.q, 0); },
  get pegos(){ return this.itens.filter(x => x.ok).length; },
  rota(){ return [...this.itens].sort((a, b) => PRODUTO[a.id].c.localeCompare(PRODUTO[b.id].c) || PRODUTO[a.id].p.localeCompare(PRODUTO[b.id].p)); },
};

const Dados = {
  eventos: DB.get('lg_eventos', []),
  log(t, d = {}){
    this.eventos.push({ t, ts: Date.now(), ...d });
    if (this.eventos.length > 2000) this.eventos.splice(0, this.eventos.length - 2000);
    DB.set('lg_eventos', this.eventos);
  },
  limpar(){ this.eventos = []; DB.set('lg_eventos', []); },
  resumo(){
    const ev = this.eventos;
    const por = t => ev.filter(e => e.t === t);
    const conta = (arr, key) => {
      const m = {}; arr.forEach(e => { const k = key(e); if (k) m[k] = (m[k] || 0) + 1; });
      return Object.entries(m).sort((a, b) => b[1] - a[1]);
    };
    const buscas = por('busca');
    const notas = por('avaliacao');
    return {
      acessos: por('acesso').length,
      buscas: buscas.length,
      semResultado: buscas.filter(e => !e.n).length,
      adicoes: por('add').reduce((s, e) => s + (e.q || 1), 0),
      atendentes: por('atendente').length,
      projetos: por('projeto').length,
      nota: notas.length ? notas.reduce((s, e) => s + e.nota, 0) / notas.length : null,
      nNotas: notas.length,
      topTermos: conta(buscas.filter(e => e.n), e => norm(e.q)).slice(0, 6),
      topFalhas: conta(buscas.filter(e => !e.n), e => norm(e.q)).slice(0, 6),
      topCorredores: conta([...por('add').map(e => ({ c: PRODUTO[e.id]?.c })), ...por('mapa')], e => e.c).slice(0, 5),
      comentarios: notas.filter(e => e.txt).slice(-4).reverse(),
    };
  },
  exemplo(){
    const agora = Date.now(), h = 3600e3;
    const termos = [['tinta branca',9],['furadeira',7],['argamassa ac3',6],['chuveiro',5],['fio 2,5',5],['porcelanato',4],['veda rosca',3],['lampada led',3]];
    const falhas = [['ar condicionado split',4],['geladeira',2],['tinta spray dourada',2],['papel de parede',3]];
    termos.forEach(([q, k]) => { for (let i = 0; i < k; i++) this.eventos.push({ t:'busca', q, n:3, ts: agora - Math.random() * 10 * h }); });
    falhas.forEach(([q, k]) => { for (let i = 0; i < k; i++) this.eventos.push({ t:'busca', q, n:0, ts: agora - Math.random() * 10 * h }); });
    ['t1','t1','p1','m2','m2','b1','e2','r1','r1','r1','h3','l1'].forEach(id => this.eventos.push({ t:'add', id, q:1, ts: agora - Math.random() * 10 * h }));
    [['04'],['09'],['14'],['15']].forEach(([c]) => this.eventos.push({ t:'atendente', c, ts: agora - Math.random() * 10 * h }));
    [5,5,4,5,4,5,3,5].forEach((nota, i) => this.eventos.push({ t:'avaliacao', nota, txt: ['Achei tudo rápido!','A calculadora de tinta ajudou muito','','','Faltou o preço do site','','','Muito prático'][i], ts: agora - i * h }));
    for (let i = 0; i < 37; i++) this.eventos.push({ t:'acesso', c: ['04','09','14','15','entrada','entrada'][i % 6], ts: agora - Math.random() * 10 * h });
    for (let i = 0; i < 6; i++) this.eventos.push({ t:'projeto', p: ['pintura','porcelanato','laminado'][i % 3], ts: agora - i * h });
    DB.set('lg_eventos', this.eventos);
  },
};
