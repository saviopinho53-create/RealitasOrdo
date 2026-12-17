/**
 * js/creator.js — Criador de Agentes em Formato de Documento Duplo (Ordo Realitas).
 * 5 Etapas: Introdução -> Atributos (Pentagrama) -> Origem -> Classe -> Autenticação.
 */
import { computeDerived, getProfLabel, skillName } from './rules.js';
import { D, FB, esc, makeEmptySkills, state, uid } from './state.js';
import { openChoiceModal, setView, toast } from './ui.js';

const ORDO_CREST_LG = `<svg class="wiz-crest-lg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M18 14L35 55L22 92L45 76L30 108L60 98L90 108L75 76L98 92L85 55L102 14L79 44L60 18L41 44L18 14Z" fill="currentColor"/>
  <circle cx="60" cy="55" r="20" fill="#ecd5ad" stroke="currentColor" stroke-width="4.5"/>
  <path d="M45 55C50 45 70 45 75 55C70 66 50 66 45 55Z" fill="currentColor"/>
  <circle cx="60" cy="55" r="5.5" fill="#ecd5ad"/>
</svg>`;

const ORDO_CREST_SM = `<svg class="wiz-crest-sm" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M18 14L35 55L22 92L45 76L30 108L60 98L90 108L75 76L98 92L85 55L102 14L79 44L60 18L41 44L18 14Z" fill="currentColor"/>
  <circle cx="60" cy="55" r="20" fill="#ecd5ad" stroke="currentColor" stroke-width="4.5"/>
  <path d="M45 55C50 45 70 45 75 55C70 66 50 66 45 55Z" fill="currentColor"/>
  <circle cx="60" cy="55" r="5.5" fill="#ecd5ad"/>
</svg>`;

function getProgressionRows(classId) {
  if (classId === 'sobrevivente') {
    return [
      { nex: 'Est. 1', text: 'Empenho (1 PE, +2 em teste)', pe: 1 },
      { nex: 'Est. 2', text: 'Habilidade de trilha (Sobrevivente)', pe: 1 },
      { nex: 'Est. 3', text: 'Cicatrizado (+1 atributo ou poder)', pe: 2 },
      { nex: 'Est. 4', text: 'Habilidade de trilha (Sobrevivente)', pe: 2 },
      { nex: 'Est. 5', text: 'Treinamento Especial (Migrar Classe)', pe: 2 }
    ];
  }
  if (classId === 'mundano') {
    return [
      { nex: '0%', text: 'Empenho (1 PE para +2 em um teste)', pe: 1 }
    ];
  }
  const map = {
    combatente: [
      ['5%', 'Ataque especial (2 PE, +5)', 1],
      ['10%', 'Habilidade de trilha', 2],
      ['15%', 'Poder de combatente', 3],
      ['20%', 'Aumento de atributo', 4],
      ['25%', 'Ataque especial (3 PE, +10)', 5],
      ['30%', 'Poder de combatente', 6],
      ['35%', 'Grau de treinamento', 7],
      ['40%', 'Habilidade de trilha', 8],
      ['45%', 'Poder de combatente', 9],
      ['50%', 'Aumento de atributo, versatilidade', 10],
      ['55%', 'Ataque especial (4 PE, +15)', 11],
      ['60%', 'Poder de combatente', 12],
      ['65%', 'Habilidade de trilha', 13],
      ['70%', 'Grau de treinamento', 14],
      ['75%', 'Poder de combatente', 15],
      ['80%', 'Aumento de atributo', 16],
      ['85%', 'Ataque especial (5 PE, +20)', 17],
      ['90%', 'Poder de combatente', 18],
      ['95%', 'Aumento de atributo', 19],
      ['99%', 'Habilidade de trilha', 20]
    ],
    especialista: [
      ['5%', 'Eclético, Perito (2 PE, +1d6)', 1],
      ['10%', 'Habilidade de trilha', 2],
      ['15%', 'Poder de especialista', 3],
      ['20%', 'Aumento de atributo', 4],
      ['25%', 'Perito (3 PE, +1d8)', 5],
      ['30%', 'Poder de especialista', 6],
      ['35%', 'Grau de treinamento', 7],
      ['40%', 'Habilidade de trilha, Engenhosidade', 8],
      ['45%', 'Poder de especialista', 9],
      ['50%', 'Aumento de atributo, versatilidade', 10],
      ['55%', 'Perito (4 PE, +1d10)', 11],
      ['60%', 'Poder de especialista', 12],
      ['65%', 'Habilidade de trilha', 13],
      ['70%', 'Grau de treinamento', 14],
      ['75%', 'Poder de especialista, Engenhosidade', 15],
      ['80%', 'Aumento de atributo', 16],
      ['85%', 'Perito (5 PE, +1d12)', 17],
      ['90%', 'Poder de especialista', 18],
      ['95%', 'Aumento de atributo', 19],
      ['99%', 'Habilidade de trilha', 20]
    ],
    ocultista: [
      ['5%', 'Escolhido pelo Outro Lado (1º círculo)', 1],
      ['10%', 'Habilidade de trilha', 2],
      ['15%', 'Poder de ocultista', 3],
      ['20%', 'Aumento de atributo', 4],
      ['25%', 'Escolhido pelo Outro Lado (2º círculo)', 5],
      ['30%', 'Poder de ocultista', 6],
      ['35%', 'Grau de treinamento', 7],
      ['40%', 'Habilidade de trilha', 8],
      ['45%', 'Poder de ocultista', 9],
      ['50%', 'Aumento de atributo, versatilidade', 10],
      ['55%', 'Escolhido pelo Outro Lado (3º círculo)', 11],
      ['60%', 'Poder de ocultista', 12],
      ['65%', 'Habilidade de trilha', 13],
      ['70%', 'Grau de treinamento', 14],
      ['75%', 'Poder de ocultista', 15],
      ['80%', 'Aumento de atributo', 16],
      ['85%', 'Escolhido pelo Outro Lado (4º círculo)', 17],
      ['90%', 'Poder de ocultista', 18],
      ['95%', 'Aumento de atributo', 19],
      ['99%', 'Habilidade de trilha', 20]
    ]
  };
  return (map[classId] || map.combatente).map(([nex, text, pe]) => ({ nex, text, pe }));
}

function renderPentagramSvg(attrs, interactive = true) {
  const cx = 190;
  const cy = 175;
  const maxR = 86;
  const nodes = [
    { key: 'agi', abbr: 'AGI', full: 'agilidade', angle: -90 },
    { key: 'int', abbr: 'INT', full: 'intelecto', angle: -18 },
    { key: 'vig', abbr: 'VIG', full: 'vigor', angle: 54 },
    { key: 'pre', abbr: 'PRE', full: 'presença', angle: 126 },
    { key: 'for', abbr: 'FOR', full: 'força', angle: 198 }
  ];
  const pt = (angDeg, r) => {
    const rad = (angDeg * Math.PI) / 180;
    return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
  };
  const rings = [0.22, 0.44, 0.66, 0.84, 1].map((f) => {
    const pts = nodes.map((n) => pt(n.angle, maxR * f).map((v) => v.toFixed(1)).join(',')).join(' ');
    return `<polygon points="${pts}" fill="none" stroke="#1a120c" stroke-width="${f === 1 ? 2.2 : 1.1}" opacity="${f === 1 ? 0.92 : 0.45}"/>`;
  }).join('');

  const spokes = nodes.map((n) => {
    const [x, y] = pt(n.angle, maxR);
    return `<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="#1a120c" stroke-width="1.2" opacity="0.52"/>`;
  }).join('');

  const valPolyPts = nodes.map((n) => {
    const v = Math.max(0, Math.min(5, Number(attrs[n.key] ?? 1)));
    const f = 0.16 + (v / 3) * 0.72;
    return pt(n.angle, maxR * Math.min(1, f)).map((c) => c.toFixed(1)).join(',');
  }).join(' ');

  const circlesHtml = nodes.map((n) => {
    const [x, y] = pt(n.angle, maxR + 6);
    const val = Number(attrs[n.key] ?? 1);
    return `
      <div class="pent-node" style="left:${(x / 380) * 100}%;top:${(y / 350) * 100}%;">
        <div class="pent-circle">
          ${interactive ? `<button type="button" class="pent-adj pent-minus" data-attr-dec="${n.key}" aria-label="Diminuir ${n.full}">−</button>` : ''}
          <span class="pent-val">${val}</span>
          ${interactive ? `<button type="button" class="pent-adj pent-plus" data-attr-inc="${n.key}" aria-label="Aumentar ${n.full}">+</button>` : ''}
        </div>
        <div class="pent-label pent-pos-${n.key}">
          <strong>${n.abbr}</strong>
          <span>${n.full}</span>
        </div>
      </div>`;
  }).join('');

  return `
    <div class="pentagram-wrap ${interactive ? 'is-interactive' : 'is-mini'}">
      <svg viewBox="0 0 380 350" class="pentagram-svg" aria-hidden="true">
        ${rings}
        ${spokes}
        <polygon points="${valPolyPts}" fill="rgba(143, 29, 29, 0.22)" stroke="#7a1616" stroke-width="2.2"/>
      </svg>
      ${circlesHtml}
    </div>
  `;
}

export function initCreatorState() {
  state.creator = {
    step: 1, // 1: Introdução, 2: Atributos, 3: Origem, 4: Classe, 5: Perícias, 6: Autenticação
    mobileSubPage: 0, // 0 ou 1 no modo página única (mobile <= 919px)
    docNo: `${Math.floor(100000 + Math.random() * 899999)}/${Math.floor(100 + Math.random() * 899)}`,
    name: '',
    player: '',
    age: '',
    avatar: '',
    appearance: '',
    personality: '',
    history: '',
    objective: '',
    classId: 'combatente',
    classTab: 'progressao', // 'progressao' | 'habilidades' | 'trilhas'
    stage: 1,
    nex: 5,
    level: 1,
    usePD: false,
    useAmmoCount: false,
    separateLevelNex: false,
    origemId: D.ORIGENS[0].id,
    origemBook: 'all', // 'all' | 'base' | 'sah'
    origemQuery: '',
    patenteId: 'recruta',
    attrs: { agi: 1, for: 1, int: 1, pre: 1, vig: 1 },
    fixedChoices: { combat: 'luta', resist: 'fortitude' },
    selectedSkills: [],
    selectedRituals: [],
    ritualQuery: '',
    ritualElementFilter: 'all',
    amaldicoarElement: 'sangue',
    amnesicoSkills: [],
    feridoElement: 'sangue',
    feridoRitualId: '',
    cultistaPowerId: '',
    trackId: '',
    monstruosoElement: 'sangue',
    affinity: 'none',
    bonusAttrs: { agi: 0, for: 0, int: 0, pre: 0, vig: 0 },
    creatorClassPowers: [],
    creatorGeneralPowers: [],
    creatorParanormalPowers: [],
    versatility: null,
    veteranSkills: [],
    expertSkills: [],
    customChoices: {}
  };
}

export function getCreatorSkillBreakdown(cr) {
  const cls = D.CLASSES[cr.classId] || D.CLASSES.combatente;
  const origem = D.ORIGENS.find((o) => o.id === cr.origemId);
  let origemSkills = origem ? [...origem.skills] : [];
  if (cr.origemId === 'amnesico' && Array.isArray(cr.amnesicoSkills) && cr.amnesicoSkills.length > 0) {
    origemSkills = [...cr.amnesicoSkills];
  } else if (cr.origemId === 'treinado_hell_hunters') {
    const thh = cr.customChoices?.treinado_hell_hunters;
    origemSkills = thh === 'pontaria_reflexos' ? ['pontaria', 'reflexos'] : thh === 'luta_fortitude' ? ['luta', 'fortitude'] : [];
  } else if (cr.origemId === 'ferido_por_ritual') {
    const elSkillMap = { sangue: 'fortitude', morte: 'vontade', conhecimento: 'vontade', energia: 'reflexos' };
    origemSkills = ['ocultismo', elSkillMap[cr.feridoElement || 'sangue'] || 'vontade'];
  }

  const mandatorySkills = [];
  if (cr.classId === 'combatente') {
    mandatorySkills.push(cr.fixedChoices.combat || 'luta');
    mandatorySkills.push(cr.fixedChoices.resist || 'fortitude');
  } else if (cr.classId === 'ocultista') {
    mandatorySkills.push('ocultismo', 'vontade');
  }

  const grantedSet = new Set(origemSkills);
  let duplicateBonus = 0;
  for (const ms of mandatorySkills) {
    if (grantedSet.has(ms)) duplicateBonus += 1;
    else grantedSet.add(ms);
  }

  const amnesicoBonus = (cr.origemId === 'amnesico' && (!Array.isArray(cr.amnesicoSkills) || cr.amnesicoSkills.length === 0)) ? 2 : 0;
  const freeLimit = (cls.baseSkillsCount || 1) + Math.max(0, cr.attrs.int) + duplicateBonus + amnesicoBonus;
  cr.selectedSkills = (cr.selectedSkills || []).filter((s) => !grantedSet.has(s)).slice(0, freeLimit);

  return { cls, origem, origemSkills, mandatorySkills, grantedSet, duplicateBonus, freeLimit };
}

export function renderCreator() {
  if (!state.creator) initCreatorState();
  const cr = state.creator;
  if (!cr.docNo) cr.docNo = '635339/832';
  const container = document.getElementById('view-creator');
  const sb = getCreatorSkillBreakdown(cr);

  const isLowPool = cr.classId === 'mundano' || cr.classId === 'sobrevivente';
  const maxPool = isLowPool ? 3 : 4;
  const sumAttrs = Object.values(cr.attrs).reduce((a, b) => a + b, 0);
  const pointsLeft = 5 + maxPool - sumAttrs;
  const todayStr = new Date().toLocaleDateString('pt-BR');

  const STEPS = [
    { num: 1, label: 'Introdução' },
    { num: 2, label: 'Atributos' },
    { num: 3, label: 'Origem' },
    { num: 4, label: 'Classe' },
    { num: 5, label: cr.classId === 'ocultista' ? 'Perícias & Rituais' : 'Perícias' },
    { num: 6, label: 'Autenticação' }
  ];

  const docHeader = (sub = 'Termo de boas-vindas') => `
    <div class="wiz-doc-header">
      <div>
        <div class="wiz-doc-title font-display">ORDO REALITAS</div>
        <div class="wiz-doc-meta">Documento oficial n: ${esc(cr.docNo)}<br/>${esc(sub)}</div>
      </div>
      ${ORDO_CREST_SM}
    </div>
    <hr class="wiz-rule-solid" />
  `;

  let leftPageHtml = '';
  let rightPageHtml = '';

  if (cr.step === 1) {
    // PASSO 1: INTRODUÇÃO
    leftPageHtml = `
      <div class="wiz-cover-page">
        ${ORDO_CREST_LG}
        <div class="wiz-cover-brand font-display">ORDO REALITAS</div>
        <h2 class="wiz-cover-heading font-display">Ficha do Agente</h2>
        <hr class="wiz-rule-solid" style="width:76%;margin:10px auto 14px;" />
        <p class="wiz-cover-warn">
          Este documento é estritamente confidencial e não pode deixar a base sob nenhuma circunstância.
        </p>
        <div class="wiz-cover-boxes">
          <div class="wiz-stamp-box"><span>Doc.No:</span> <strong>${esc(cr.docNo)}</strong></div>
          <div class="wiz-stamp-box"><span>Data:</span> <strong>${esc(todayStr)}</strong></div>
        </div>
      </div>
    `;
    rightPageHtml = `
      ${docHeader('Termo de boas-vindas')}
      <div class="wiz-intro-body">
        <p><strong>Bem-Vindo, Agente.</strong></p>
        <p>A partir de agora, você faz parte da Ordo Realitas, uma organização dedicada a proteger a Membrana, a barreira que separa o nosso mundo do Outro Lado.</p>
        <p>O que esperamos de você:</p>
        <div class="wiz-directive">
          <span class="wiz-black-bar">1. Eliminar ameaças sobrenaturais</span>
          <p>Se for perigoso, instável ou tentar romper a Membrana, lide com isso com eficiência e sem hesitar.</p>
        </div>
        <div class="wiz-directive">
          <span class="wiz-black-bar">2. Apoiar as equipes de campo</span>
          <p>Trabalhamos em conjunto, logo, ofereça suporte e cobertura em combate aos outros membros.</p>
        </div>
        <div class="wiz-directive">
          <span class="wiz-black-bar">3. Registrar tudo*</span>
          <p>Nenhum caso deve desaparecer sem registro. Seus relatórios vão ajudar a Ordem em operações futuras.</p>
        </div>
        <div class="wiz-directive">
          <span class="wiz-black-bar">4. Desmantelar grupos ocultistas</span>
          <p>Eles são grandes ameaças à Membrana, interfira sempre que possível.</p>
        </div>
        <div class="wiz-directive">
          <span class="wiz-black-bar">5. Proteger civis</span>
          <p>A população não precisa saber o que está acontecendo.</p>
        </div>
        <p class="wiz-intro-closing">Antes de terminarmos, precisamos apenas de algumas informações sobre você. Continue lendo o documento e insira as informações necessárias.</p>
        <div class="wiz-footnote">*Não gravar o combate</div>
      </div>
    `;
  } else if (cr.step === 2) {
    // PASSO 2: ATRIBUTOS (PENTAGRAMA)
    leftPageHtml = `
      ${docHeader('Registro de Aptidão Física e Mental')}
      <div class="wiz-section-head">
        <span>ATRIBUTOS</span>
        <span class="wiz-pts-badge ${pointsLeft === 0 ? 'ok' : pointsLeft < 0 ? 'err' : ''}">
          ${pointsLeft >= 0 ? `Pontos restantes: ${pointsLeft}` : `Excesso: ${Math.abs(pointsLeft)}`}
        </span>
      </div>
      <hr class="wiz-rule-dashed" />
      ${renderPentagramSvg(cr.attrs, true)}
      <div class="wiz-attr-rules">
        <p>Todos os seus atributos começam em <strong>1</strong> e você recebe <strong>${maxPool} pontos</strong> para distribuir entre eles como quiser.</p>
        <p>Você também pode reduzir um atributo para <strong>0</strong> para receber <strong>1 ponto adicional</strong>. O valor máximo inicial que você pode ter em cada atributo é <strong>3</strong>.</p>
      </div>
      <hr class="wiz-rule-dashed" />
    `;
    const attrGuide = [
      { n: 1, title: 'FORÇA (FOR)', icon: '✊', desc: 'Determina sua potência muscular e habilidade atlética.' },
      { n: 2, title: 'AGILIDADE (AGI)', icon: '⚡', desc: 'Define sua coordenação motora, velocidade de reação e destreza manual.' },
      { n: 3, title: 'INTELECTO (INT)', icon: '🧠', desc: 'Mede seu raciocínio, memória, educação geral e perícias extras.' },
      { n: 4, title: 'VIGOR (VIG)', icon: '❤', desc: 'Determina sua saúde, Pontos de Vida e resistência física.' },
      { n: 5, title: 'PRESENÇA (PRE)', icon: '👁', desc: 'Define seus sentidos, força de vontade, habilidades sociais e concede Pontos de Esforço (PE) adicionais.' }
    ];
    rightPageHtml = `
      ${docHeader('Guia de Avaliação')}
      <div class="wiz-section-head"><span>Sobre ATRIBUTOS</span></div>
      <hr class="wiz-rule-dashed" />
      <div class="wiz-attr-guide-list">
        ${attrGuide.map((a) => `
          <div class="wiz-attr-guide-item">
            <div class="wiz-attr-guide-icon" aria-hidden="true">${a.icon}</div>
            <div>
              <span class="wiz-black-bar">${a.n}. ${a.title}</span>
              <p>${a.desc}</p>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  } else if (cr.step === 3) {
    // PASSO 3: ORIGEM
    const selectedOrig = sb.origem || D.ORIGENS[0];
    const q = (cr.origemQuery || '').trim().toLowerCase();
    const getOrigBook = (idx) => (idx < 26 ? 'base' : idx < 46 ? 'sah' : 'as');
    const filteredOrigs = D.ORIGENS.filter((o, idx) => {
      const bk = getOrigBook(idx);
      if (cr.origemBook !== 'all' && cr.origemBook !== bk) return false;
      if (q && !`${o.name} ${o.power} ${o.desc}`.toLowerCase().includes(q)) return false;
      return true;
    });

    leftPageHtml = `
      ${docHeader('Histórico Pregresso')}
      <div class="wiz-selected-line">
        ORIGEM SELECIONADA: <strong class="wiz-ink-red">${esc(selectedOrig.name)}</strong>
      </div>
      <hr class="wiz-rule-dashed" />
      <p class="wiz-body-p">O que você fazia antes de se envolver com o paranormal e ingressar na Ordem da Realidade? A origem representa como a vida pregressa influencia sua carreira de investigador.</p>
      <div class="wiz-black-box">Ao escolher uma origem, você recebe duas perícias treinadas e um poder da origem.</div>
      <p class="wiz-body-p">Cada origem apresentada a seguir é intencionalmente vaga, apenas uma ideia por onde começar. Você pode usá-la como está, para jogar rapidamente, ou colorir com quantos detalhes quiser, conforme o conceito de seu agente.</p>
      <div class="wiz-polaroids wiz-polaroids-3">
        <button type="button" class="wiz-polaroid pol-left ${cr.origemBook === 'base' ? 'active' : ''}" data-orig-book="base">
          <div class="wiz-pol-img pol-base"><span>ORDEM<br/>PARANORMAL</span><small>Livro Base v1.3</small></div>
          <div class="wiz-pol-cap">Ordem Paranormal</div>
        </button>
        <button type="button" class="wiz-polaroid pol-mid ${cr.origemBook === 'sah' ? 'active' : ''}" data-orig-book="sah">
          <div class="wiz-pol-img pol-sah"><span>SOBREVIVENDO<br/>AO HORROR</span><small>Suplemento</small></div>
          <div class="wiz-pol-cap">Sobrevivendo ao Horror</div>
        </button>
        <button type="button" class="wiz-polaroid pol-right ${cr.origemBook === 'as' ? 'active' : ''}" data-orig-book="as">
          <div class="wiz-pol-img pol-as"><span>ARQUIVOS<br/>SECRETOS</span><small>Dossiês AS#01–09</small></div>
          <div class="wiz-pol-cap">Arquivos Secretos</div>
        </button>
      </div>
    `;

    rightPageHtml = `
      <div class="wiz-origin-card-paper">
        <div class="wiz-origin-name">${esc(selectedOrig.name)}</div>
        <div class="wiz-origin-sublabel">Perícias Treinadas</div>
        <hr class="wiz-rule-dashed" />
        <div class="wiz-origin-skills-grid">
          ${(sb.origemSkills.length ? sb.origemSkills : ['Escolha livre na ficha']).map((sk) => `
            <div class="wiz-origin-skill-pill">${esc(skillName(sk) || sk)}</div>
          `).join('')}
        </div>
        <div class="wiz-origin-sublabel" style="margin-top:8px;">Poder de Origem</div>
        <hr class="wiz-rule-dashed" />
        <div class="wiz-origin-power-title">${esc(selectedOrig.power)}</div>
        <div class="wiz-origin-power-desc">${esc(selectedOrig.desc)}</div>
      </div>

      <div class="wiz-book-tabs wiz-book-tabs-4">
        <button type="button" class="wiz-book-tab ${cr.origemBook === 'base' ? 'active' : ''}" data-orig-book="base">Ordem Paranormal</button>
        <button type="button" class="wiz-book-tab ${cr.origemBook === 'sah' ? 'active' : ''}" data-orig-book="sah">Sobrevivendo ao Horror</button>
        <button type="button" class="wiz-book-tab ${cr.origemBook === 'as' ? 'active' : ''}" data-orig-book="as">Arquivos Secretos</button>
        <button type="button" class="wiz-book-tab ${cr.origemBook === 'all' ? 'active' : ''}" data-orig-book="all">Todas (${D.ORIGENS.length})</button>
      </div>

      <div class="wiz-kraft-folder">
        <div class="wiz-kraft-search-row">
          <input type="search" id="wiz-orig-search" placeholder="Filtrar origem por nome ou poder..." value="${esc(cr.origemQuery || '')}" />
        </div>
        <div class="wiz-kraft-list">
          ${filteredOrigs.map((o) => `
            <button type="button" class="wiz-kraft-item ${cr.origemId === o.id ? 'active' : ''}" data-pick-orig="${esc(o.id)}">
              <strong>${esc(o.name)}</strong>
              <span>${esc(o.power)}</span>
            </button>
          `).join('')}
        </div>
        <div class="wiz-confidential-stamp">CONFIDENCIAL</div>
      </div>
    `;
  } else if (cr.step === 4) {
    // PASSO 4: CLASSE
    const cls = D.CLASSES[cr.classId] || D.CLASSES.combatente;
    const classOrder = ['combatente', 'especialista', 'ocultista', 'sobrevivente', 'mundano'];
    const progRows = getProgressionRows(cr.classId);

    leftPageHtml = `
      ${docHeader('Designação Operacional')}
      <div class="wiz-selected-line">
        CLASSE SELECIONADA: <strong class="wiz-ink-red">${esc(cls.name)}</strong>
      </div>
      <hr class="wiz-rule-dashed" />
      <div class="wiz-black-box">Sua classe indica o treinamento que você deseja receber na Ordem para enfrentar os perigos do Outro Lado.</div>
      <p class="wiz-body-p">Essa será sua característica mais importante, pois define o que você faz e qual é o seu papel no grupo de investigadores. Perícias concedidas serão adicionadas automaticamente.</p>

      <div class="wiz-class-tabs">
        ${classOrder.map((cid) => `
          <button type="button" class="wiz-class-tab ${cr.classId === cid ? 'active' : ''}" data-pick-class="${cid}">
            ${esc(D.CLASSES[cid].name.toUpperCase())}
          </button>
        `).join('')}
      </div>

      <div class="wiz-class-dossier-box">
        <p class="wiz-class-desc">${esc(cls.desc || '')}</p>
        <div class="wiz-class-char-title">CARACTERÍSTICAS</div>
        <hr class="wiz-rule-dashed" />
        <div class="wiz-char-stats-grid">
          <div>
            <div class="wiz-stat-lbl">Pontos de Vida Iniciais</div>
            <div class="wiz-black-pill">${cls.pvBase} + VIGOR</div>
          </div>
          <div>
            <div class="wiz-stat-lbl">A cada novo nível de exposição</div>
            <div class="wiz-black-pill">${cls.pvPerNex} PV (+VIG)</div>
          </div>
          <div>
            <div class="wiz-stat-lbl">Pontos de Esforço Iniciais</div>
            <div class="wiz-black-pill">${cls.peBase} + PRESENÇA</div>
          </div>
          <div>
            <div class="wiz-stat-lbl">A cada novo nível de exposição</div>
            <div class="wiz-black-pill">${cls.pePerNex} PE (+PRE)</div>
          </div>
          <div>
            <div class="wiz-stat-lbl">Sanidade Inicial</div>
            <div class="wiz-black-pill">${cls.sanBase} SAN (+${cls.sanPerNex}/NEX)</div>
          </div>
          <div>
            <div class="wiz-stat-lbl">Proficiências</div>
            <div class="wiz-prof-text">${esc((cls.proficiencies || ['Armas simples']).join(', '))}</div>
          </div>
        </div>
      </div>
    `;

    const cTab = cr.classTab || 'progressao';
    let rightTabBody = '';
    if (cTab === 'progressao') {
      rightTabBody = `
        <div class="wiz-prog-head">
          <span>${cr.classId === 'sobrevivente' ? 'EST.' : 'NEX'}</span>
          <span>PROGRESSÃO: ${esc(cls.name.toUpperCase())}</span>
          <span>PE</span>
        </div>
        <div class="wiz-prog-table">
          ${progRows.map((r) => `
            <div class="wiz-prog-row">
              <span class="wiz-prog-box">${esc(r.nex)}</span>
              <span class="wiz-prog-txt">${esc(r.text)}</span>
              <span class="wiz-prog-box">${r.pe}</span>
            </div>
          `).join('')}
        </div>
      `;
    } else if (cTab === 'habilidades') {
      const pws = (cls.powers || []).slice(0, 24);
      rightTabBody = `
        <div class="wiz-prog-head"><span>HABILIDADES & PODERES DE ${esc(cls.name.toUpperCase())}</span></div>
        <div class="wiz-class-scroll-list">
          ${pws.length === 0
            ? `<p class="wiz-body-p">Esta classe utiliza poderes gerais e evolução narrativa.</p>`
            : pws.map((pw) => `
                <div class="wiz-mini-entry">
                  <strong>${esc(pw.name)}</strong>
                  <p>${esc(pw.desc || '')}</p>
                </div>
              `).join('')}
        </div>
      `;
    } else {
      const tracks = cls.tracks || [];
      rightTabBody = `
        <div class="wiz-prog-head"><span>TRILHAS DISPONÍVEIS (${tracks.length})</span></div>
        <div class="wiz-class-scroll-list">
          ${tracks.length === 0
            ? `<p class="wiz-body-p">Esta classe não possui trilhas iniciais.</p>`
            : tracks.map((tr) => `
                <button type="button" class="wiz-track-card ${cr.trackId === tr.id ? 'active' : ''}" data-pick-track="${esc(tr.id)}">
                  <div class="wiz-track-name">${esc(tr.name)} ${cr.trackId === tr.id ? '✓' : ''}</div>
                  <div class="wiz-track-desc">${esc(tr.abilities?.['10']?.name || tr.abilities?.['2']?.name || '')}: ${esc((tr.abilities?.['10']?.desc || tr.abilities?.['2']?.desc || '').slice(0, 115))}…</div>
                </button>
              `).join('')}
        </div>
      `;
    }

    rightPageHtml = `
      <div class="wiz-right-folder-tabs">
        <button type="button" class="wiz-rf-tab ${cTab === 'progressao' ? 'active' : ''}" data-cls-tab="progressao">PROGRESSÃO</button>
        <button type="button" class="wiz-rf-tab ${cTab === 'habilidades' ? 'active' : ''}" data-cls-tab="habilidades">HABILIDADES</button>
        <button type="button" class="wiz-rf-tab ${cTab === 'trilhas' ? 'active' : ''}" data-cls-tab="trilhas">TRILHAS</button>
      </div>
      <div class="wiz-right-tab-body">
        ${rightTabBody}
      </div>
    `;
  } else if (cr.step === 5) {
    // PASSO 5: PERÍCIAS (& RITUAIS INICIAIS PARA OCULTISTA)
    const cls = D.CLASSES[cr.classId] || D.CLASSES.combatente;
    const selSkills = cr.selectedSkills || [];
    const remainingSkills = Math.max(0, sb.freeLimit - selSkills.length);
    const grantedList = [...sb.grantedSet];

    leftPageHtml = `
      ${docHeader('Treinamento & Perícias')}
      <div class="wiz-section-head">
        <span>PERÍCIAS TREINADAS (+5)</span>
        <span class="wiz-pts-badge ${remainingSkills === 0 ? 'ok' : ''}">
          ${selSkills.length} / ${sb.freeLimit} livres
        </span>
      </div>
      <hr class="wiz-rule-dashed" />
      ${cr.classId === 'combatente' ? `
        <div class="wiz-fixed-row">
          <div class="wiz-fixed-group">
            <span class="wiz-fixed-lbl">Combate:</span>
            <button type="button" class="wiz-mini-toggle ${(cr.fixedChoices?.combat || 'luta') === 'luta' ? 'active' : ''}" data-wiz-fixed-combat="luta">Luta</button>
            <button type="button" class="wiz-mini-toggle ${cr.fixedChoices?.combat === 'pontaria' ? 'active' : ''}" data-wiz-fixed-combat="pontaria">Pontaria</button>
          </div>
          <div class="wiz-fixed-group">
            <span class="wiz-fixed-lbl">Resistência:</span>
            <button type="button" class="wiz-mini-toggle ${(cr.fixedChoices?.resist || 'fortitude') === 'fortitude' ? 'active' : ''}" data-wiz-fixed-resist="fortitude">Fortitude</button>
            <button type="button" class="wiz-mini-toggle ${cr.fixedChoices?.resist === 'reflexos' ? 'active' : ''}" data-wiz-fixed-resist="reflexos">Reflexos</button>
          </div>
        </div>
      ` : ''}
      <div class="wiz-granted-strip">
        <span class="wiz-granted-lbl">Concedidas (Origem/Classe):</span>
        ${grantedList.length
          ? grantedList.map((sid) => `<span class="wiz-granted-chip">✓ ${esc(skillName(sid) || sid)}</span>`).join('')
          : '<span class="wiz-granted-empty">Nenhuma fixa (escolhidas abaixo)</span>'}
        ${sb.duplicateBonus > 0 ? `<span class="wiz-granted-bonus">+${sb.duplicateBonus} livre por sobreposição</span>` : ''}
      </div>
      <div class="wiz-skills-grid">
        ${D.PERICIAS.map((p) => {
          const isGranted = sb.grantedSet.has(p.id);
          const isSel = selSkills.includes(p.id);
          return `
            <button type="button"
              class="wiz-skill-pill ${isGranted ? 'is-granted' : isSel ? 'is-selected' : ''}"
              data-wiz-skill="${esc(p.id)}"
              ${isGranted ? 'disabled' : ''}>
              <span class="wiz-sk-name">${isGranted || isSel ? '✓ ' : ''}${esc(p.name)}</span>
              <span class="wiz-sk-attr">${esc(p.attr)}</span>
            </button>
          `;
        }).join('')}
      </div>
    `;

    if (cr.classId === 'ocultista') {
      const selRits = cr.selectedRituals || [];
      const ritLimit = 3;
      const ritQ = (cr.ritualQuery || '').trim().toLowerCase();
      const ritEl = cr.ritualElementFilter || 'all';
      const firstCircle = D.RITUAIS.filter((r) => r.circle === 1).sort((a, b) => a.name.localeCompare(b.name));
      const filteredRits = firstCircle.filter((r) => {
        const mEl = ritEl === 'all' || r.element === ritEl;
        const mQ = !ritQ || r.name.toLowerCase().includes(ritQ) || (r.desc || '').toLowerCase().includes(ritQ);
        return mEl && mQ;
      });
      const hasAmaldicoar = selRits.includes('amaldiçoar_arma');

      rightPageHtml = `
        ${docHeader('Rituais Iniciais — 1º Círculo')}
        <div class="wiz-section-head">
          <span>ESCOLHIDO PELO OUTRO LADO</span>
          <span class="wiz-pts-badge ${selRits.length === ritLimit ? 'ok' : ''}">
            ${selRits.length} / ${ritLimit} rituais
          </span>
        </div>
        <hr class="wiz-rule-dashed" />
        <p class="wiz-body-p" style="margin-bottom:8px;">
          Como Ocultista, você começa conhecendo <strong>3 rituais de 1º círculo</strong> à sua escolha.
        </p>
        ${hasAmaldicoar ? `
          <div class="wiz-fixed-row" style="margin-bottom:8px;">
            <span class="wiz-fixed-lbl">Elemento de Amaldiçoar Arma:</span>
            <div style="display:flex;gap:4px;flex-wrap:wrap;">
              ${['sangue', 'morte', 'conhecimento', 'energia'].map((el) => `
                <button type="button" class="wiz-mini-toggle ${(cr.amaldicoarElement || 'sangue') === el ? 'active' : ''}" data-wiz-amald-el="${el}">
                  ${esc(D.ELEMENTS[el]?.name || el)}
                </button>
              `).join('')}
            </div>
          </div>
        ` : ''}
        <div style="display:flex;gap:6px;margin-bottom:6px;">
          <input type="text" id="wiz-rit-search" placeholder="Buscar ritual de 1º círculo..." value="${esc(cr.ritualQuery || '')}" style="flex:1;padding:5px 8px;font-size:12px;" />
        </div>
        <div class="wiz-rit-filters">
          ${['all', 'conhecimento', 'energia', 'morte', 'sangue', 'medo'].map((el) => `
            <button type="button" class="wiz-mini-toggle ${ritEl === el ? 'active' : ''}" data-wiz-rit-el="${el}">
              ${el === 'all' ? 'Todos' : esc(D.ELEMENTS[el]?.name || el)}
            </button>
          `).join('')}
        </div>
        <div class="wiz-rituals-list" id="wiz-rituals-list">
          ${filteredRits.map((r) => {
            const isSel = selRits.includes(r.id);
            const elObj = D.ELEMENTS[r.element] || { name: 'Variável', color: '#8b1e1e' };
            return `
              <button type="button" class="wiz-rit-card ${isSel ? 'is-selected' : ''}" data-wiz-rit="${esc(r.id)}">
                <div class="wiz-rit-head">
                  <strong>${isSel ? '✓ ' : '+ '}${esc(r.name)}</strong>
                  <span class="wiz-rit-el" style="color:${elObj.color};border-color:${elObj.color};">${esc(elObj.name)}</span>
                </div>
                <div class="wiz-rit-desc">${esc((r.desc || '').slice(0, 115))}${(r.desc || '').length > 115 ? '…' : ''}</div>
              </button>
            `;
          }).join('') || '<p class="wiz-body-p">Nenhum ritual encontrado com esse filtro.</p>'}
        </div>
      `;
    } else {
      const allTrainedIds = [...grantedList, ...selSkills];
      rightPageHtml = `
        ${docHeader('Resumo de Treinamento')}
        <div class="wiz-section-head">
          <span>PERÍCIAS DO AGENTE (${allTrainedIds.length})</span>
        </div>
        <hr class="wiz-rule-dashed" />
        <p class="wiz-body-p" style="margin-bottom:10px;">
          Sua classe <strong>${esc(cls.name)}</strong> concede <strong>${cls.baseSkillsCount || 1}</strong> perícia(s) livre(s) + seu Intelecto (<strong>${Math.max(0, cr.attrs.int)}</strong>)${sb.duplicateBonus ? ` + <strong>${sb.duplicateBonus}</strong> por sobreposição` : ''}.
        </p>
        <div class="wiz-trained-summary">
          ${allTrainedIds.map((sid) => {
            const p = D.PERICIAS.find((x) => x.id === sid);
            const isGranted = sb.grantedSet.has(sid);
            return `
              <div class="wiz-trained-row">
                <span><strong>${esc(p ? p.name : sid)}</strong> <small>(${esc(p ? p.attr : '')})</small></span>
                <span class="wiz-trained-src">${isGranted ? 'Origem/Classe' : 'Livre'} · <strong>+5</strong></span>
              </div>
            `;
          }).join('') || '<p class="wiz-body-p">Selecione suas perícias treinadas na página à esquerda.</p>'}
        </div>
        <hr class="wiz-rule-dashed" style="margin:14px 0 10px;" />
        <div class="wiz-section-head"><span>PROFICIÊNCIAS DE ${esc(cls.name.toUpperCase())}</span></div>
        <p class="wiz-body-p" style="margin-top:6px;">${esc((cls.proficiencies || ['Armas simples']).join(', '))}</p>
      `;
    }
  } else {
    // PASSO 6: AUTENTICAÇÃO
    const cls = D.CLASSES[cr.classId] || D.CLASSES.combatente;
    const orig = sb.origem || D.ORIGENS[0];
    const nexOptions = (cr.classId === 'sobrevivente' || cr.classId === 'mundano')
      ? [0]
      : D.NEX_STEPS.filter((n) => n >= 5);

    leftPageHtml = `
      ${docHeader('Autenticação & Registro')}
      <div class="wiz-section-head"><span>REGRAS OPCIONAIS</span></div>
      <hr class="wiz-rule-dashed" />
      <div class="wiz-opt-grid">
        <label class="wiz-check-row">
          <span>NEX &amp; EXPERIÊNCIA</span>
          <input type="checkbox" id="wiz-opt-sep" ${cr.separateLevelNex ? 'checked' : ''} />
        </label>
        <label class="wiz-check-row">
          <span>CONTAGEM DE MUNIÇÃO</span>
          <input type="checkbox" id="wiz-opt-ammo" ${cr.useAmmoCount ? 'checked' : ''} />
        </label>
        <label class="wiz-check-row">
          <span>JOGANDO SEM SANIDADE (PD)</span>
          <input type="checkbox" id="wiz-opt-pd" ${cr.usePD ? 'checked' : ''} />
        </label>

      </div>

      <div class="wiz-section-head" style="margin-top:14px;"><span>SOBRE O AGENTE</span></div>
      <hr class="wiz-rule-dashed" />
      <div class="wiz-bio-fields">
        <label class="wiz-bio-label">Aparência
          <textarea id="wiz-bio-app" rows="2" placeholder="Escreva aqui.">${esc(cr.appearance || '')}</textarea>
        </label>
        <label class="wiz-bio-label">Personalidade
          <textarea id="wiz-bio-pers" rows="2" placeholder="Escreva aqui.">${esc(cr.personality || '')}</textarea>
        </label>
        <label class="wiz-bio-label">Histórico
          <textarea id="wiz-bio-hist" rows="2" placeholder="Escreva aqui.">${esc(cr.history || '')}</textarea>
        </label>
        <label class="wiz-bio-label">Objetivo
          <textarea id="wiz-bio-obj" rows="2" placeholder="Escreva aqui.">${esc(cr.objective || '')}</textarea>
        </label>
      </div>
    `;

    rightPageHtml = `
      ${docHeader('Cartão de Identificação')}
      <div class="wiz-id-card-top">
        <label class="wiz-photo-box" title="Clique para anexar foto do agente">
          ${cr.avatar ? `<img src="${esc(cr.avatar)}" alt="Foto do agente" />` : `<span>Sua foto aqui</span>`}
          <input type="file" id="wiz-avatar-file" accept="image/*" class="hidden" />
        </label>
        <div class="wiz-id-fields">
          <div class="wiz-id-line">
            <span>NEX:</span>
            ${(cr.classId === 'sobrevivente')
              ? `<select id="wiz-stage-sel">${[1, 2, 3, 4, 5].map((s) => `<option value="${s}" ${cr.stage === s ? 'selected' : ''}>Estágio ${s} (0%)</option>`).join('')}</select>`
              : `<select id="wiz-nex-sel">${nexOptions.map((n) => `<option value="${n}" ${cr.nex === n ? 'selected' : ''}>${n}%</option>`).join('')}</select>`}
          </div>
          <div class="wiz-id-line">
            <span>Nome:</span>
            <input type="text" id="wiz-name-inp" placeholder="Seu nome aqui." value="${esc(cr.name || '')}" />
          </div>
          <div class="wiz-id-line">
            <span>Origem:</span>
            <strong>${esc(orig.name)}</strong>
          </div>
          <div class="wiz-id-line">
            <span>Classe:</span>
            <strong>${esc(cls.name)}</strong>
          </div>
        </div>
      </div>

      <div class="wiz-section-head" style="margin-top:12px;"><span>SEUS ATRIBUTOS</span></div>
      <hr class="wiz-rule-dashed" />
      ${renderPentagramSvg(cr.attrs, false)}

      ${cr.classId === 'ocultista' && (cr.selectedRituals || []).length < 3 ? `
        <div class="wiz-fixed-row" style="justify-content:space-between;margin-top:8px;border-color:#8b1e1e;background:rgba(139,30,30,0.09);">
          <span class="wiz-fixed-lbl" style="color:#8b1e1e;">Ocultista precisa escolher 3 rituais iniciais (${(cr.selectedRituals || []).length}/3).</span>
          <button type="button" class="wiz-mini-toggle active" data-go-step="5" data-go-sub="1">Escolher Rituais</button>
        </div>
      ` : ''}
      <div class="wiz-sign-wrap">
        <button type="button" class="wiz-sign-btn" id="cr-submit">
          <span>${esc(cr.name.trim() || 'Assinar Documento')}</span>
        </button>
        <div class="wiz-sign-caption">Assine aqui para finalizar</div>
      </div>
    `;
  }

  container.innerHTML = `
    <div class="wiz-desk-stage">
      <nav class="wiz-stepper" aria-label="Etapas de recrutamento">
        ${STEPS.map((st, idx) => `
          ${idx > 0 ? '<span class="wiz-step-line" aria-hidden="true"></span>' : ''}
          <button type="button" class="wiz-step-pill ${cr.step === st.num ? 'active' : cr.step > st.num ? 'done' : ''}" data-go-step="${st.num}">
            ${esc(st.label)}
          </button>
        `).join('')}
      </nav>

      <div class="wiz-spread-shell">
        <button type="button" class="wiz-nav-arrow wiz-prev" id="wiz-prev" aria-label="Página anterior" ${cr.step <= 1 ? 'disabled' : ''}>
          <svg viewBox="0 0 24 44" width="22" height="40"><path d="M18 4L4 22L18 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>

        <div class="wiz-spread" data-mob-page="${cr.mobileSubPage ? 1 : 0}" data-step="${cr.step}">
          <div class="wiz-page wiz-page-left ${((cr.step === 2 && cr.mobileSubPage === 1) || (cr.step !== 2 && !cr.mobileSubPage)) ? 'mob-active' : 'mob-hidden'}">${leftPageHtml}</div>
          <div class="wiz-page wiz-page-right ${((cr.step === 2 && !cr.mobileSubPage) || (cr.step !== 2 && cr.mobileSubPage === 1)) ? 'mob-active' : 'mob-hidden'}">${rightPageHtml}</div>
        </div>

        <button type="button" class="wiz-nav-arrow wiz-next" id="wiz-next" aria-label="Próxima página" ${cr.step >= 6 ? 'disabled' : ''}>
          <svg viewBox="0 0 24 44" width="22" height="40"><path d="M6 4L20 22L6 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </button>
      </div>

      <div class="wiz-mobile-nav">
        <button type="button" class="btn btn-sm wiz-mob-btn" id="wiz-mob-prev" ${(cr.step <= 1 && !cr.mobileSubPage) ? 'disabled' : ''}>← Anterior</button>
        <span class="wiz-mob-indicator">Folha ${(cr.step - 1) * 2 + (cr.mobileSubPage ? 2 : 1)} / 12</span>
        <button type="button" class="btn btn-primary btn-sm wiz-mob-btn" id="wiz-mob-next" ${(cr.step >= 6 && cr.mobileSubPage === 1) ? 'disabled' : ''}>Próxima →</button>
      </div>
    </div>
  `;

  // Navigation bindings
  container.querySelectorAll('[data-go-step]').forEach((b) => {
    b.onclick = () => {
      cr.step = Number(b.dataset.goStep) || 1;
      cr.mobileSubPage = b.dataset.goSub ? Number(b.dataset.goSub) : 0;
      renderCreator();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
  });
  const goPrevDesktop = () => {
    if (cr.step > 1) {
      cr.step -= 1;
      cr.mobileSubPage = 0;
      renderCreator();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const goNextDesktop = () => {
    if (cr.step < 6) {
      cr.step += 1;
      cr.mobileSubPage = 0;
      renderCreator();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };
  const goPrevMobile = () => {
    if (cr.mobileSubPage === 1) {
      cr.mobileSubPage = 0;
    } else if (cr.step > 1) {
      cr.step -= 1;
      cr.mobileSubPage = 1;
    } else {
      return;
    }
    renderCreator();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const goNextMobile = () => {
    if (!cr.mobileSubPage) {
      cr.mobileSubPage = 1;
    } else if (cr.step < 6) {
      cr.step += 1;
      cr.mobileSubPage = 0;
    } else {
      return;
    }
    renderCreator();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  const prevBtn = container.querySelector('#wiz-prev');
  const nextBtn = container.querySelector('#wiz-next');
  const mobPrev = container.querySelector('#wiz-mob-prev');
  const mobNext = container.querySelector('#wiz-mob-next');
  if (prevBtn) prevBtn.onclick = goPrevDesktop;
  if (nextBtn) nextBtn.onclick = goNextDesktop;
  if (mobPrev) mobPrev.onclick = goPrevMobile;
  if (mobNext) mobNext.onclick = goNextMobile;

  // Step 2: Pentagram attribute controls
  container.querySelectorAll('[data-attr-inc]').forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.attrInc;
      if (cr.attrs[k] >= 3) return toast('Máximo inicial de atributo é 3.');
      if (pointsLeft <= 0) return toast('Sem pontos restantes. Reduza outro atributo para 0 se desejar +1 ponto.');
      cr.attrs[k] += 1;
      renderCreator();
    };
  });
  container.querySelectorAll('[data-attr-dec]').forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.attrDec;
      if (cr.attrs[k] <= 0) return;
      cr.attrs[k] -= 1;
      renderCreator();
    };
  });

  // Step 3: Origin filter & selection
  container.querySelectorAll('[data-orig-book]').forEach((b) => {
    b.onclick = () => {
      cr.origemBook = b.dataset.origBook;
      renderCreator();
    };
  });
  const origSearch = container.querySelector('#wiz-orig-search');
  if (origSearch) {
    origSearch.oninput = () => {
      cr.origemQuery = origSearch.value;
      renderCreator();
      const el = container.querySelector('#wiz-orig-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    };
  }
  container.querySelectorAll('[data-pick-orig]').forEach((b) => {
    b.onclick = () => {
      cr.origemId = b.dataset.pickOrig;
      renderCreator();
    };
  });

  // Step 4: Class & right-panel tabs & track selection
  container.querySelectorAll('[data-pick-class]').forEach((b) => {
    b.onclick = () => {
      cr.classId = b.dataset.pickClass;
      cr.trackId = '';
      if (cr.classId === 'sobrevivente' || cr.classId === 'mundano') cr.nex = 0;
      else if (cr.nex === 0) cr.nex = 5;
      renderCreator();
    };
  });
  container.querySelectorAll('[data-cls-tab]').forEach((b) => {
    b.onclick = () => {
      cr.classTab = b.dataset.clsTab;
      renderCreator();
    };
  });
  container.querySelectorAll('[data-pick-track]').forEach((b) => {
    b.onclick = () => {
      cr.trackId = cr.trackId === b.dataset.pickTrack ? '' : b.dataset.pickTrack;
      renderCreator();
    };
  });

  // Step 5: Skills & Ocultista initial rituals
  container.querySelectorAll('[data-wiz-fixed-combat]').forEach((b) => {
    b.onclick = () => {
      cr.fixedChoices = { ...(cr.fixedChoices || {}), combat: b.dataset.wizFixedCombat };
      renderCreator();
    };
  });
  container.querySelectorAll('[data-wiz-fixed-resist]').forEach((b) => {
    b.onclick = () => {
      cr.fixedChoices = { ...(cr.fixedChoices || {}), resist: b.dataset.wizFixedResist };
      renderCreator();
    };
  });
  container.querySelectorAll('[data-wiz-skill]').forEach((b) => {
    b.onclick = () => {
      const sid = b.dataset.wizSkill;
      if (sb.grantedSet.has(sid)) return;
      if (!cr.selectedSkills) cr.selectedSkills = [];
      if (cr.selectedSkills.includes(sid)) {
        cr.selectedSkills = cr.selectedSkills.filter((x) => x !== sid);
      } else {
        if (cr.selectedSkills.length >= sb.freeLimit) {
          return toast(`Limite de ${sb.freeLimit} perícia(s) livre(s) atingido. Desmarque uma para trocar.`);
        }
        cr.selectedSkills.push(sid);
      }
      renderCreator();
    };
  });
  const ritSearch = container.querySelector('#wiz-rit-search');
  if (ritSearch) {
    ritSearch.oninput = (e) => {
      cr.ritualQuery = e.target.value;
      const q = cr.ritualQuery.trim().toLowerCase();
      const listEl = container.querySelector('#wiz-rituals-list');
      if (!listEl) return;
      listEl.querySelectorAll('[data-wiz-rit]').forEach((btn) => {
        const r = D.RITUAIS.find((x) => x.id === btn.dataset.wizRit);
        if (!r) return;
        const mEl = (cr.ritualElementFilter || 'all') === 'all' || r.element === cr.ritualElementFilter;
        const mQ = !q || r.name.toLowerCase().includes(q) || (r.desc || '').toLowerCase().includes(q);
        btn.style.display = (mEl && mQ) ? '' : 'none';
      });
    };
  }
  container.querySelectorAll('[data-wiz-rit-el]').forEach((b) => {
    b.onclick = () => {
      cr.ritualElementFilter = b.dataset.wizRitEl;
      renderCreator();
    };
  });
  container.querySelectorAll('[data-wiz-amald-el]').forEach((b) => {
    b.onclick = () => {
      cr.amaldicoarElement = b.dataset.wizAmaldEl;
      renderCreator();
    };
  });
  container.querySelectorAll('[data-wiz-rit]').forEach((b) => {
    b.onclick = () => {
      const rid = b.dataset.wizRit;
      if (!cr.selectedRituals) cr.selectedRituals = [];
      if (cr.selectedRituals.includes(rid)) {
        cr.selectedRituals = cr.selectedRituals.filter((x) => x !== rid);
      } else {
        if (cr.selectedRituals.length >= 3) {
          return toast('Ocultistas começam com 3 rituais de 1º círculo. Desmarque um para trocar.');
        }
        cr.selectedRituals.push(rid);
      }
      renderCreator();
    };
  });

  // Step 6: Optional rules, bio, portrait, NEX, name, finalize
  const bindChk = (sel, key) => {
    const el = container.querySelector(sel);
    if (el) el.onchange = () => { cr[key] = el.checked; };
  };
  bindChk('#wiz-opt-sep', 'separateLevelNex');
  bindChk('#wiz-opt-ammo', 'useAmmoCount');
  bindChk('#wiz-opt-pd', 'usePD');

  const bindTxt = (sel, key) => {
    const el = container.querySelector(sel);
    if (el) el.oninput = () => { cr[key] = el.value; };
  };
  bindTxt('#wiz-bio-app', 'appearance');
  bindTxt('#wiz-bio-pers', 'personality');
  bindTxt('#wiz-bio-hist', 'history');
  bindTxt('#wiz-bio-obj', 'objective');

  const nameInp = container.querySelector('#wiz-name-inp');
  if (nameInp) {
    nameInp.oninput = () => {
      cr.name = nameInp.value;
      const signSpan = container.querySelector('#cr-submit span');
      if (signSpan) signSpan.textContent = cr.name.trim() || 'Assinar Documento';
    };
  }
  const nexSel = container.querySelector('#wiz-nex-sel');
  if (nexSel) nexSel.onchange = () => { cr.nex = Number(nexSel.value) || 5; };
  const stageSel = container.querySelector('#wiz-stage-sel');
  if (stageSel) stageSel.onchange = () => { cr.stage = Number(stageSel.value) || 1; };

  const avFile = container.querySelector('#wiz-avatar-file');
  if (avFile) {
    avFile.onchange = (ev) => {
      const f = ev.target.files && ev.target.files[0];
      if (!f) return;
      const reader = new FileReader();
      reader.onload = () => { cr.avatar = String(reader.result || ''); renderCreator(); };
      reader.readAsDataURL(f);
    };
  }

  const submitBtn = container.querySelector('#cr-submit');
  if (submitBtn) {
    submitBtn.onclick = async () => {
      if (cr.classId === 'ocultista' && (cr.selectedRituals || []).length < 3) {
        toast(`Ocultistas precisam escolher 3 rituais iniciais (${(cr.selectedRituals || []).length}/3).`, 'error');
        cr.step = 5;
        renderCreator();
        return;
      }
      const finalName = (cr.name || '').trim() || 'Agente Sem Nome';
      const skills = makeEmptySkills();
      for (const s of sb.grantedSet) if (skills[s]) skills[s].tier = 5;
      for (const s of cr.selectedSkills || []) if (skills[s]) skills[s].tier = 5;

      const bioParts = [
        cr.appearance ? `Aparência: ${cr.appearance}` : '',
        cr.personality ? `Personalidade: ${cr.personality}` : '',
        cr.history ? `Histórico: ${cr.history}` : '',
        cr.objective ? `Objetivo: ${cr.objective}` : ''
      ].filter(Boolean);

      const newChar = {
        id: uid('agent'),
        name: finalName,
        player: (cr.player || '').trim() || 'Agente',
        age: cr.age || '',
        avatar: cr.avatar || '',
        classId: cr.classId,
        stage: cr.classId === 'sobrevivente' ? (cr.stage || 1) : 1,
        trackId: (cr.nex >= 10 || (cr.classId === 'sobrevivente' && cr.stage >= 2)) ? (cr.trackId || '') : '',
        origemId: cr.origemId,
        patenteId: cr.patenteId || 'recruta',
        pp: D.PATENTES.find((p) => p.id === (cr.patenteId || 'recruta'))?.minPP || 0,
        nex: cr.classId === 'mundano' || cr.classId === 'sobrevivente' ? 0 : (cr.nex || 5),
        level: cr.classId === 'mundano' || cr.classId === 'sobrevivente' ? 1 : Math.max(1, Math.floor((cr.nex || 5) / 5)),
        usePD: Boolean(cr.usePD),
        useAmmoCount: Boolean(cr.useAmmoCount),
        separateLevelNex: Boolean(cr.separateLevelNex),
        affinity: 'none',
        attrs: { ...cr.attrs },
        skills,
        classPowers: [],
        generalPowers: [],
        versatility: null,
        sacrificePowers: [],
        paranormalPowers: [],
        transcendedNex: [],
        rituals: cr.classId === 'ocultista' ? [...(cr.selectedRituals || [])] : [],
        ritualElements: (cr.classId === 'ocultista' && (cr.selectedRituals || []).includes('amaldiçoar_arma')) ? { 'amaldiçoar_arma': cr.amaldicoarElement || 'sangue' } : {},
        customChoices: { ...(cr.customChoices || {}) },
        conditions: [],
        customResistances: [],
        inventory: [],
        bio: bioParts.join('\n\n'),
        notes: ''
      };
      const d = computeDerived(newChar);
      newChar.pv = d.pvMax;
      newChar.pe = d.peMax;
      newChar.san = d.sanMax;
      newChar.pd = d.pdMax;

      state.characters.unshift(newChar);
      state.activeId = newChar.id;
      await FB.saveCharacter(newChar);
      toast(`Dossiê de "${newChar.name}" autenticado!`);
      state.sheetTab = 'overview';
      setView('sheet');
    };
  }
}
