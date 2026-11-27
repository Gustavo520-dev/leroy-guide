/* ==========================================================
   LEROY GUIDE · Dados da loja (catálogo, corredores, base técnica)
   Loja de demonstração: Leroy Merlin · Av. Paulista, SP
   Em produção, estes dados viriam da API de catálogo/estoque.
   ========================================================== */

const STORE = {
  nome: 'Leroy Merlin',
  unidade: 'Av. Paulista, SP',
};

/* ---------- Corredores (layout da loja) ---------- */
const CORREDORES = {
  '01': { nome: 'Iluminação',            icon: '💡' },
  '02': { nome: 'Jardim',                icon: '🌱' },
  '03': { nome: 'Organização',           icon: '📦' },
  '04': { nome: 'Tintas',                icon: '🎨' },
  '05': { nome: 'Acessórios de pintura', icon: '🖌️' },
  '06': { nome: 'Hidráulica',            icon: '🚰' },
  '07': { nome: 'Elétrica',              icon: '⚡' },
  '08': { nome: 'Ferramentas manuais',   icon: '🔨' },
  '09': { nome: 'Ferramentas elétricas', icon: '🔩' },
  '10': { nome: 'Fixação',               icon: '🪛' },
  '11': { nome: 'Pisos laminados',       icon: '🪵' },
  '12': { nome: 'Revestimentos',         icon: '🧱' },
  '13': { nome: 'Impermeabilização',     icon: '💧' },
  '14': { nome: 'Materiais básicos',     icon: '🏗️' },
  '15': { nome: 'Banheiro',              icon: '🚿' },
  '16': { nome: 'Cozinha',               icon: '🍳' },
};

// Chaves como '10' são tratadas como números pelo JS e iriam para o início; por isso a lista ordenada.
const CORR_IDS = Object.keys(CORREDORES).sort();

/* ---------- Catálogo ----------
   id, nome, marca, preco, c (corredor), p (prateleira), est (estoque),
   un (unidade de venda), icon, tags (palavras de busca), info (spec curta)
   rend: rendimento usado pela calculadora de projetos                      */
const PRODUTOS = [
  // Tintas · C04
  { id:'t1', nome:'Tinta Acrílica Fosca Branco Gelo 3,6L', marca:'Suvinil', preco:89.90,  c:'04', p:'A', est:42, un:'lata', icon:'🎨', tags:'tinta parede pintura branca fosca acrilica galao quarto sala', info:'Rende até 40 m² por demão' },
  { id:'t2', nome:'Tinta Acrílica Fosca Branco Gelo 18L',  marca:'Suvinil', preco:359.90, c:'04', p:'A', est:15, un:'lata', icon:'🎨', tags:'tinta parede pintura branca fosca acrilica balde lata grande', info:'Rende até 200 m² por demão' },
  { id:'t3', nome:'Tinta Semibrilho Antimofo 3,6L',        marca:'Coral',   preco:109.90, c:'04', p:'B', est:23, un:'lata', icon:'🎨', tags:'tinta banheiro cozinha umidade mofo antimofo semibrilho lavavel', info:'Resiste à umidade, lavável' },
  { id:'t4', nome:'Selador Acrílico 3,6L',                 marca:'Coral',   preco:49.90,  c:'04', p:'C', est:30, un:'lata', icon:'🪣', tags:'selador fundo preparador parede nova reboco', info:'Rende até 35 m² (1 demão)' },
  { id:'t5', nome:'Massa Corrida PVA 25kg',                marca:'Suvinil', preco:69.90,  c:'04', p:'D', est:18, un:'balde', icon:'🪣', tags:'massa corrida parede nivelar acabamento', info:'Para áreas internas secas' },
  { id:'t6', nome:'Esmalte Sintético Brilhante 900ml',     marca:'Coral',   preco:49.90,  c:'04', p:'B', est:27, un:'lata', icon:'🎨', tags:'esmalte tinta madeira metal portao porta grade', info:'Para madeira e metal' },

  // Acessórios de pintura · C05
  { id:'a1', nome:'Rolo de Lã 23cm com Cabo',   marca:'Atlas',   preco:34.90, c:'05', p:'A', est:36, un:'un',   icon:'🖌️', tags:'rolo pintura la pintar', info:'Para tintas acrílicas' },
  { id:'a2', nome:'Bandeja para Pintura',       marca:'Atlas',   preco:14.90, c:'05', p:'A', est:40, un:'un',   icon:'🖌️', tags:'bandeja pintura rolo', info:'Compatível com rolo 23cm' },
  { id:'a3', nome:'Fita Crepe 48mm x 50m',      marca:'Adere',   preco:16.90, c:'05', p:'B', est:60, un:'rolo', icon:'🖌️', tags:'fita crepe pintura proteger rodape', info:'Protege rodapés e batentes' },
  { id:'a4', nome:'Lixa para Massa nº 150',     marca:'Norton',  preco:1.90,  c:'05', p:'C', est:200,un:'un',   icon:'🖌️', tags:'lixa massa parede pintura', info:'Grão 150' },
  { id:'a5', nome:'Pincel 2" Cerdas Gris',      marca:'Atlas',   preco:12.90, c:'05', p:'A', est:45, un:'un',   icon:'🖌️', tags:'pincel pintura recorte cantos', info:'Para recortes e cantos' },
  { id:'a6', nome:'Lona Plástica 4x5m',         marca:'Vonder',  preco:19.90, c:'05', p:'D', est:25, un:'un',   icon:'🖌️', tags:'lona plastica proteger chao moveis pintura', info:'Protege piso e móveis' },

  // Hidráulica · C06
  { id:'h1', nome:'Tubo PVC Soldável 25mm 6m',   marca:'Tigre', preco:29.90, c:'06', p:'A', est:50, un:'barra', icon:'🚰', tags:'tubo cano pvc agua soldavel', info:'Água fria' },
  { id:'h2', nome:'Adesivo para PVC 175g',       marca:'Tigre', preco:18.90, c:'06', p:'B', est:38, un:'un',    icon:'🚰', tags:'cola adesivo pvc cano tubo', info:'Para tubos soldáveis' },
  { id:'h3', nome:'Fita Veda Rosca 18mm x 25m',  marca:'Tigre', preco:7.90,  c:'06', p:'B', est:90, un:'rolo',  icon:'🚰', tags:'veda rosca fita vazamento torneira registro', info:'Veda conexões roscáveis' },
  { id:'h4', nome:'Registro de Gaveta 3/4"',     marca:'Deca',  preco:79.90, c:'06', p:'C', est:12, un:'un',    icon:'🚰', tags:'registro gaveta agua valvula', info:'Bitola 3/4"' },
  { id:'h5', nome:'Sifão Universal Sanfonado',   marca:'Tigre', preco:19.90, c:'06', p:'C', est:33, un:'un',    icon:'🚰', tags:'sifao pia lavatorio tanque esgoto', info:'Para pia e lavatório' },

  // Elétrica · C07
  { id:'e1', nome:'Cabo Flexível 1,5mm² 100m', marca:'Sil',       preco:169.90, c:'07', p:'A', est:20, un:'rolo', icon:'⚡', tags:'fio cabo eletrico 1,5 1.5 iluminacao', info:'Circuitos de iluminação' },
  { id:'e2', nome:'Cabo Flexível 2,5mm² 100m', marca:'Sil',       preco:249.90, c:'07', p:'A', est:18, un:'rolo', icon:'⚡', tags:'fio cabo eletrico 2,5 2.5 tomada', info:'Tomadas de uso geral' },
  { id:'e3', nome:'Cabo Flexível 4mm² 100m',   marca:'Sil',       preco:389.90, c:'07', p:'B', est:9,  un:'rolo', icon:'⚡', tags:'fio cabo eletrico 4mm', info:'Ar-condicionado e chuveiro até 5500W' },
  { id:'e4', nome:'Cabo Flexível 6mm² 100m',   marca:'Sil',       preco:569.90, c:'07', p:'B', est:6,  un:'rolo', icon:'⚡', tags:'fio cabo eletrico 6mm chuveiro forno', info:'Chuveiro de alta potência' },
  { id:'e5', nome:'Tomada 2P+T 10A Branca',    marca:'Tramontina',preco:14.90,  c:'07', p:'C', est:80, un:'un',   icon:'⚡', tags:'tomada interruptor eletrica 10a', info:'Padrão NBR 14136' },
  { id:'e6', nome:'Disjuntor DIN Monopolar 20A',marca:'Steck',    preco:19.90,  c:'07', p:'D', est:40, un:'un',   icon:'⚡', tags:'disjuntor quadro eletrico protecao', info:'Curva C' },
  { id:'e7', nome:'Fita Isolante 19mm x 20m',  marca:'3M',        preco:9.90,   c:'07', p:'C', est:70, un:'rolo', icon:'⚡', tags:'fita isolante eletrica emenda fio', info:'Antichama' },

  // Iluminação · C01
  { id:'l1', nome:'Lâmpada LED Bulbo 9W Branca Fria', marca:'Philips', preco:12.90, c:'01', p:'A', est:120, un:'un', icon:'💡', tags:'lampada led bulbo luz 9w', info:'Equivale a 60W incandescente' },
  { id:'l2', nome:'Plafon LED Sobrepor 18W',          marca:'Avant',   preco:49.90, c:'01', p:'B', est:22,  un:'un', icon:'💡', tags:'plafon luminaria teto led', info:'Luz neutra 4000K' },
  { id:'l3', nome:'Fita LED 5m com Fonte',            marca:'Taschibra',preco:89.90,c:'01', p:'C', est:14,  un:'un', icon:'💡', tags:'fita led decoracao sanca movel', info:'Luz quente 3000K' },

  // Ferramentas manuais · C08
  { id:'f1', nome:'Nível de Bolha 60cm',              marca:'Vonder',    preco:39.90, c:'08', p:'A', est:16, un:'un', icon:'🔨', tags:'nivel bolha prumo', info:'3 bolhas' },
  { id:'f2', nome:'Trena 5m',                         marca:'Stanley',   preco:29.90, c:'08', p:'A', est:35, un:'un', icon:'🔨', tags:'trena medir metro fita metrica', info:'Trava automática' },
  { id:'f3', nome:'Jogo de Chaves de Fenda e Phillips 6 pçs', marca:'Tramontina', preco:34.90, c:'08', p:'B', est:21, un:'jogo', icon:'🔨', tags:'chave fenda philips jogo', info:'Ponta magnética' },
  { id:'f4', nome:'Martelo Unha 27mm',                marca:'Tramontina',preco:44.90, c:'08', p:'C', est:19, un:'un', icon:'🔨', tags:'martelo prego', info:'Cabo de fibra' },

  // Ferramentas elétricas · C09
  { id:'p1', nome:'Furadeira de Impacto 550W',          marca:'Bosch', preco:289.90, c:'09', p:'A', est:8, un:'un', icon:'🔩', tags:'furadeira impacto furar parede broca', info:'Uso doméstico: buchas em alvenaria' },
  { id:'p2', nome:'Martelete SDS-Plus 820W',             marca:'Bosch', preco:789.90, c:'09', p:'B', est:0, un:'un', icon:'🔩', tags:'martelete rompedor concreto furadeira profissional', info:'Concreto e demolição leve' },
  { id:'p3', nome:'Parafusadeira e Furadeira 12V',       marca:'Bosch', preco:449.90, c:'09', p:'A', est:11, un:'un', icon:'🔩', tags:'parafusadeira bateria furadeira sem fio', info:'2 baterias inclusas' },
  { id:'p4', nome:'Jogo de Brocas para Concreto 5 pçs',  marca:'Bosch', preco:29.90,  c:'09', p:'C', est:44, un:'jogo', icon:'🔩', tags:'broca concreto parede widia metal duro', info:'5, 6, 8, 10 e 12 mm' },

  // Fixação · C10
  { id:'x1', nome:'Bucha 6mm com Parafuso (50 un)', marca:'Fischer', preco:14.90, c:'10', p:'A', est:65, un:'pct', icon:'🪛', tags:'bucha parafuso 6mm fixar quadro', info:'Cargas leves' },
  { id:'x2', nome:'Bucha 8mm com Parafuso (25 un)', marca:'Fischer', preco:16.90, c:'10', p:'A', est:52, un:'pct', icon:'🪛', tags:'bucha parafuso 8mm fixar prateleira armario', info:'Cargas médias e pesadas' },
  { id:'x3', nome:'Kit Fixação para Drywall (20 un)',marca:'Fischer', preco:24.90, c:'10', p:'B', est:20, un:'kit', icon:'🪛', tags:'bucha drywall gesso parede seca', info:'Para paredes de gesso' },

  // Pisos · C11
  { id:'s1', nome:'Piso Laminado Carvalho 8mm (cx 2,40 m²)', marca:'Eucafloor', preco:139.90, c:'11', p:'A', est:60, un:'cx',   icon:'🪵', tags:'piso laminado madeira chao quarto sala', info:'Caixa cobre 2,40 m²' },
  { id:'s2', nome:'Piso Vinílico Click 4mm (cx 2,20 m²)',    marca:'Tarkett',   preco:189.90, c:'11', p:'B', est:34, un:'cx',   icon:'🪵', tags:'piso vinilico click chao', info:'Caixa cobre 2,20 m²' },
  { id:'s3', nome:'Manta Acústica 2mm (rolo 10 m²)',         marca:'Eucafloor', preco:59.90,  c:'11', p:'C', est:28, un:'rolo', icon:'🪵', tags:'manta acustica piso laminado ruido', info:'Rolo cobre 10 m²' },
  { id:'s4', nome:'Rodapé MDF Branco 7cm x 2,40m',           marca:'Santa Luzia',preco:24.90, c:'11', p:'D', est:90, un:'barra',icon:'🪵', tags:'rodape mdf branco acabamento', info:'Barra de 2,40 m' },

  // Revestimentos · C12
  { id:'r1', nome:'Porcelanato Acetinado 60x60 (cx 1,44 m²)', marca:'Portobello', preco:79.90, c:'12', p:'A', est:120, un:'cx', icon:'🧱', tags:'porcelanato piso banheiro cozinha 60x60 chao', info:'Caixa cobre 1,44 m²' },
  { id:'r2', nome:'Revestimento de Parede 32x57 (cx 2,00 m²)', marca:'Eliane',     preco:54.90, c:'12', p:'B', est:85,  un:'cx', icon:'🧱', tags:'revestimento azulejo parede banheiro cozinha ceramica', info:'Caixa cobre 2,00 m²' },

  // Impermeabilização · C13
  { id:'i1', nome:'Impermeabilizante Flexível 18kg', marca:'Quartzolit', preco:289.90, c:'13', p:'A', est:10, un:'balde', icon:'💧', tags:'impermeabilizante banheiro box laje infiltracao', info:'Rende até 6 m² (3 demãos)' },
  { id:'i2', nome:'Silicone Acético Transparente 280g', marca:'Tekbond', preco:24.90, c:'13', p:'B', est:48, un:'tubo', icon:'💧', tags:'silicone vedar box pia vidro', info:'Vedação de box e pias' },

  // Materiais básicos · C14
  { id:'m1', nome:'Cimento CP-II 50kg',              marca:'Votorantim', preco:39.90, c:'14', p:'A', est:150, un:'saco', icon:'🏗️', tags:'cimento saco massa concreto obra', info:'Uso geral' },
  { id:'m2', nome:'Argamassa AC-III Cinza 20kg',     marca:'Quartzolit', preco:42.90, c:'14', p:'B', est:95,  un:'saco', icon:'🏗️', tags:'argamassa ac3 aciii porcelanato assentar colante', info:'Porcelanato e áreas externas' },
  { id:'m3', nome:'Argamassa AC-II Cinza 20kg',      marca:'Quartzolit', preco:24.90, c:'14', p:'B', est:110, un:'saco', icon:'🏗️', tags:'argamassa ac2 acii ceramica assentar colante', info:'Cerâmica interna e externa' },
  { id:'m4', nome:'Rejunte Flexível Cinza 1kg',      marca:'Quartzolit', preco:17.90, c:'14', p:'C', est:75,  un:'saco', icon:'🏗️', tags:'rejunte junta piso azulejo porcelanato', info:'Rende ~5 m² (60x60, junta 2mm)' },
  { id:'m5', nome:'Espaçador para Piso 2mm (100 un)',marca:'Cortag',     preco:7.90,  c:'14', p:'C', est:60,  un:'pct',  icon:'🏗️', tags:'espacador cruzeta piso junta', info:'Junta de 2 mm' },
  { id:'m6', nome:'Desempenadeira Dentada 8mm',      marca:'Cortag',     preco:19.90, c:'14', p:'D', est:30,  un:'un',   icon:'🏗️', tags:'desempenadeira espatula dentada argamassa', info:'Para peças até 60x60' },
  { id:'m7', nome:'Areia Média Ensacada 20kg',       marca:'Mineração SP',preco:9.90, c:'14', p:'A', est:200, un:'saco', icon:'🏗️', tags:'areia saco massa obra', info:'Ensacada e lavada' },

  // Banheiro · C15
  { id:'b1', nome:'Chuveiro Elétrico 7500W 220V',     marca:'Lorenzetti', preco:159.90, c:'15', p:'A', est:17, un:'un',  icon:'🚿', tags:'chuveiro eletrico ducha banho', info:'Exige cabo 6mm² e disjuntor 40A' },
  { id:'b2', nome:'Vaso Sanitário com Caixa Acoplada',marca:'Deca',       preco:699.90, c:'15', p:'B', est:4,  un:'un',  icon:'🚿', tags:'vaso sanitario privada bacia caixa acoplada', info:'Duplo acionamento' },
  { id:'b3', nome:'Ducha Higiênica com Registro',     marca:'Docol',      preco:129.90, c:'15', p:'C', est:13, un:'un',  icon:'🚿', tags:'ducha higienica banheiro', info:'Metal cromado' },
  { id:'b4', nome:'Kit Box de Vidro Temperado 8mm',   marca:'Blindex',    preco:899.90, c:'15', p:'D', est:3,  un:'kit', icon:'🚿', tags:'box vidro banheiro temperado', info:'Até 1,20 m de largura' },

  // Cozinha · C16
  { id:'k1', nome:'Torneira Gourmet Monocomando', marca:'Docol',      preco:349.90, c:'16', p:'A', est:7,  un:'un', icon:'🍳', tags:'torneira cozinha pia gourmet', info:'Bica móvel' },
  { id:'k2', nome:'Cuba Inox 50x40cm',            marca:'Tramontina', preco:249.90, c:'16', p:'B', est:9,  un:'un', icon:'🍳', tags:'cuba pia inox cozinha', info:'Com válvula' },

  // Jardim · C02
  { id:'g1', nome:'Mangueira 20m com Esguicho', marca:'Tramontina', preco:79.90, c:'02', p:'A', est:15, un:'un',   icon:'🌱', tags:'mangueira jardim regar', info:'Antitorção' },
  { id:'g2', nome:'Terra Vegetal Adubada 25kg', marca:'Vida Verde', preco:14.90, c:'02', p:'B', est:70, un:'saco', icon:'🌱', tags:'terra adubo vaso planta jardim', info:'Para vasos e canteiros' },
  { id:'g3', nome:'Vaso Plástico Redondo 40cm', marca:'Nutriplan',  preco:39.90, c:'02', p:'C', est:24, un:'un',   icon:'🌱', tags:'vaso planta jardim', info:'Com furo de drenagem' },

  // Organização · C03
  { id:'o1', nome:'Prateleira MDF 60x20cm com Suporte', marca:'Prat-K', preco:49.90, c:'03', p:'A', est:26, un:'un', icon:'📦', tags:'prateleira mdf parede organizar', info:'Suporta até 10 kg' },
  { id:'o2', nome:'Caixa Organizadora 20L com Tampa',   marca:'Ordene', preco:29.90, c:'03', p:'B', est:48, un:'un', icon:'📦', tags:'caixa organizadora plastico guardar', info:'Empilhável' },
];

/* ---------- Sinônimos (linguagem do cliente → termos do catálogo) ---------- */
const SINONIMOS = {
  fio: 'cabo', fios: 'cabo', cano: 'tubo', canos: 'tubo', privada: 'sanitario', bacia: 'sanitario', vaso_sanitario: 'sanitario',
  pia: 'cuba', azulejo: 'revestimento', ceramica: 'revestimento', cola: 'adesivo',
  lampadas: 'lampada', luz: 'lampada', parafusos: 'parafuso', buchas: 'bucha',
  furar: 'furadeira', broca: 'broca', tintas: 'tinta', pintar: 'tinta', massa: 'massa',
  rodape: 'rodape', regar: 'mangueira', planta: 'vaso', plantas: 'vaso', ducha: 'chuveiro',
  espatula: 'desempenadeira', cruzeta: 'espacador', cruzetas: 'espacador', laminado: 'laminado',
  vinilico: 'vinilico', impermeabilizar: 'impermeabilizante', infiltracao: 'impermeabilizante',
  vazamento: 'veda', torneiras: 'torneira', chuveiros: 'chuveiro', prateleiras: 'prateleira',
};

/* ---------- Base de conhecimento técnico ----------
   k: palavras-chave (pontuação), r: resposta, prods: produtos relacionados,
   alerta: aviso de segurança opcional                                       */
const BASE_TECNICA = [
  { id:'broca', titulo:'Furar parede de concreto ou alvenaria',
    k:['broca','concreto','furar','parede','furadeira','widia','martelete','bucha','alvenaria','tijolo'],
    r:'Para **alvenaria** (tijolo e bloco) uma furadeira de impacto resolve. Para **concreto** use broca de **metal duro (widia)** e, se for furar muito, prefira um martelete. Bucha 6 mm para cargas leves (quadros) e 8 mm para prateleiras e armários.',
    prods:['p1','p4','x1','x2'] },
  { id:'tinta-banheiro', titulo:'Tinta para banheiro e cozinha',
    k:['tinta','banheiro','cozinha','umidade','mofo','vapor','lavavel'],
    r:'Em ambientes úmidos use tinta **semibrilho ou brilho com antimofo**. Ela resiste ao vapor e pode ser lavada. A tinta fosca absorve umidade e mancha mais rápido.',
    prods:['t3','a1','a2'] },
  { id:'bitola', titulo:'Qual bitola de fio usar',
    k:['bitola','fio','cabo','mm','eletrico','chuveiro','tomada','ar','condicionado','circuito','grossura'],
    tabela:[['Iluminação','1,5 mm²'],['Tomadas de uso geral','2,5 mm²'],['Ar-condicionado / chuveiro até 5500W','4 mm²'],['Chuveiro 7500W / forno','6 mm²']],
    r:'A bitola depende da carga do circuito. Referência geral da **NBR 5410**:',
    prods:['e1','e2','e3','e4'],
    alerta:'Instalações elétricas devem ser feitas por um eletricista qualificado, com o disjuntor desligado.' },
  { id:'argamassa', titulo:'Diferença entre AC-I, AC-II e AC-III',
    k:['argamassa','ac1','ac2','ac3','aci','acii','aciii','diferenca','porcelanato','assentar','colante'],
    r:'**AC-I**: cerâmica em área interna seca. **AC-II**: cerâmica em áreas internas e externas, inclusive úmidas. **AC-III**: porcelanato, peças grandes, fachadas e piscinas. Para porcelanato 60x60, use AC-III com **dupla colagem** (na peça e no contrapiso).',
    prods:['m2','m3','m6'] },
  { id:'selador', titulo:'Preciso usar selador?',
    k:['selador','fundo','reboco','parede','nova','preparar','precisa'],
    r:'Em **parede nova (reboco)** sim: o selador uniformiza a absorção e economiza tinta. Em parede já pintada e em bom estado, basta lixar, limpar o pó e aplicar a tinta.',
    prods:['t4','a4'] },
  { id:'chuveiro', titulo:'Instalar chuveiro elétrico',
    k:['chuveiro','instalar','disjuntor','7500','5500','queimando','desarmando','ligacao'],
    r:'Um chuveiro de **7500 W em 220 V** precisa de circuito exclusivo com **cabo de 6 mm²** e **disjuntor de 40 A**. Se o disjuntor desarma ou a resistência queima com frequência, geralmente o cabo está subdimensionado.',
    prods:['b1','e4'],
    alerta:'Desligue o disjuntor antes de mexer. Na dúvida, chame um eletricista.' },
  { id:'laminado-umido', titulo:'Piso laminado em banheiro ou cozinha',
    k:['laminado','banheiro','cozinha','molhar','agua','umido','area','molhada','vinilico'],
    r:'Piso laminado **não deve molhar**: ele incha com água. Em banheiro e área de serviço use **porcelanato**. Em cozinha, o vinílico aguenta respingos, mas não pode ser lavado com água corrente.',
    prods:['r1','s2'] },
  { id:'veda-rosca', titulo:'Como usar fita veda rosca',
    k:['veda','rosca','vazando','vazamento','torneira','registro','conexao','pingando'],
    r:'Enrole de **10 a 15 voltas no sentido da rosca** (horário, olhando pela ponta), esticando bem a fita. Depois rosqueie à mão e finalize com meia volta de ferramenta, sem forçar.',
    prods:['h3','h4'] },
  { id:'rejunte', titulo:'Quando e como rejuntar',
    k:['rejunte','rejuntar','junta','quando','esperar','tempo','flexivel'],
    r:'Espere **72 horas** após assentar o piso. Use **rejunte flexível** em áreas com variação de temperatura ou umidade. Limpe o excesso com esponja úmida antes de secar, em até 20 minutos.',
    prods:['m4','m5'] },
  { id:'led', titulo:'Qual lâmpada LED escolher',
    k:['lampada','led','watts','luz','quente','fria','amarela','branca','kelvin','iluminacao','quarto','sala','garagem'],
    r:'Uma LED de **9 W equivale a uma incandescente de 60 W**. Luz **quente (2700–3000K)** para quartos e salas; **neutra (4000K)** para cozinha e banheiro; **fria (6500K)** para áreas de trabalho e garagem.',
    prods:['l1','l2','l3'] },
  { id:'impermeabilizar', titulo:'Impermeabilizar banheiro',
    k:['impermeabilizar','impermeabilizante','box','infiltracao','banheiro','vazando','laje','umidade'],
    r:'Aplique de 3 a 4 demãos cruzadas no piso, subindo **30 cm nas paredes** e **1,20 m na área do box**. Espere a secagem e faça o teste de estanqueidade (72 h com água) antes de assentar o piso.',
    prods:['i1','i2'] },
];

/* ---------- Projetos (calculadora) ---------- */
const PROJETOS = {
  pintura: { nome:'Pintura de parede', icon:'🎨', pergunta:'Quantos **m² de parede** você vai pintar?', ajuda:'Dica: some o comprimento das paredes e multiplique pela altura. Um quarto 3x3 m com pé-direito de 2,6 m tem cerca de 31 m².', sugestoes:[20,31,45,60] },
  laminado:{ nome:'Piso laminado', icon:'🪵', pergunta:'Qual a **área do piso** em m²?', ajuda:'Dica: comprimento × largura do cômodo. Um quarto 3x4 m tem 12 m².', sugestoes:[9,12,15,20] },
  porcelanato:{ nome:'Piso porcelanato', icon:'🧱', pergunta:'Qual a **área do piso** em m²?', ajuda:'Dica: comprimento × largura. Um banheiro 2x2,5 m tem 5 m².', sugestoes:[5,8,12,20] },
};
