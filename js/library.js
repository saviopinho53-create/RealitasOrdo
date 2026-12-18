/**
 * js/library.js — Módulo do C.R.I.S. // Ordem Paranormal RPG.
 */
import { initCreatorState } from './creator.js';
import { computeDerived } from './rules.js';
import { D, FB, downloadJson, esc, makeEmptySkills, state, uid } from './state.js';
import { openConfirmModal, renderAvatarThumb, setView, toast } from './ui.js';

export function createSampleAgents() {
  const s1 = {
    id: 'agent_sample_arthur',
    name: 'Arthur Cervero',
    player: 'Exemplo Ordo',
    age: '29',
    classId: 'combatente',
    trackId: 'aniquilador',
    origemId: 'motociclista',
    patenteId: 'agente_especial',
    pp: 65,
    nex: 35,
    usePD: false,
    affinity: 'none',
    attrs: { agi: 3, for: 2, int: 2, pre: 1, vig: 2 },
    skills: makeEmptySkills(),
    classPowers: ['tiro_certeiro', 'reflexos_defensivos'],
    generalPowers: [],
    paranormalPowers: [],
    transcendedNex: [],
    rituals: [],
    ritualElements: {},
    inventory: [
      {
        uid: uid('inv'),
        catalogId: 'fuzil_assalto',
        name: 'Fuzil de Assalto',
        type: 'arma',
        subtype: 'arma_fogo',
        prof: 'tatica',
        cat: 2,
        spaces: 2,
        qty: 1,
        equipped: true,
        isFavorite: true,
        dmg: '2d10',
        crit: '19/3x',
        range: 'Médio',
        dmgType: 'Balístico',
        mods: ['calibre_grosso', 'mira_laser'],
        maldicoes: []
      },
      {
        uid: uid('inv'),
        catalogId: 'protecao_leve',
        name: 'Proteção Leve',
        type: 'protecao',
        subtype: 'protecao',
        cat: 1,
        spaces: 2,
        qty: 1,
        equipped: true,
        mods: ['reforcada'],
        maldicoes: []
      }
    ],
    notes: 'Agente veterano de operações de campo. Arma favorita configurada para Aniquilador.',
    pv: 74,
    pe: 18,
    san: 30,
    pd: 30
  };
  s1.skills.pontaria = { tier: 10, other: 0 };
  s1.skills.reflexos = { tier: 10, other: 0 };
  s1.skills.pilotagem = { tier: 5, other: 0 };
  s1.skills.percepcao = { tier: 5, other: 0 };
  s1.skills.iniciativa = { tier: 5, other: 0 };
  s1.skills.luta = { tier: 5, other: 0 };

  const s2 = {
    id: 'agent_sample_dante',
    name: 'Dante',
    player: 'Exemplo Ordo',
    age: '26',
    classId: 'ocultista',
    trackId: 'intuitivo',
    origemId: 'cultista_arrependido',
    patenteId: 'oficial_operacoes',
    pp: 110,
    nex: 50,
    usePD: false,
    affinity: 'morte',
    attrs: { agi: 1, for: 1, int: 3, pre: 4, vig: 2 },
    skills: makeEmptySkills(),
    classPowers: ['ritual_potente', 'camuflar_ocultismo'],
    generalPowers: [],
    paranormalPowers: [
      { id: 'potencial_aprimorado', element: 'morte', affinity: true },
      { id: 'encarar_a_morte', element: 'morte', affinity: false }
    ],
    transcendedNex: [30, 45],
    rituals: ['cicatrizacao', 'decadencia', 'velocidade_mortal', 'tentaculos_de_lodo', 'tela_de_ruido'],
    ritualElements: {},
    inventory: [
      {
        uid: uid('inv'),
        catalogId: 'componentes_ritualisticos',
        name: 'Componentes Ritualísticos (Morte)',
        type: 'operacional',
        subtype: 'operacional',
        cat: 0,
        spaces: 1,
        qty: 1,
        equipped: true,
        mods: [],
        maldicoes: []
      }
    ],
    notes: 'Ocultista com Afinidade em Morte. Transcendeu em NEX 30% e 45%.',
    pv: 48,
    pe: 86,
    san: 45,
    pd: 86
  };
  s2.skills.ocultismo = { tier: 10, other: 2 };
  s2.skills.vontade = { tier: 10, other: 0 };
  s2.skills.religiao = { tier: 5, other: 0 };
  s2.skills.percepcao = { tier: 5, other: 0 };
  s2.skills.investigacao = { tier: 5, other: 0 };
  s2.skills.intuicao = { tier: 5, other: 0 };

  return [s1, s2];
}


export function renderLibrary() {
  const container = document.getElementById('view-library');
  const q = state.filters.libQuery.toLowerCase();
  const clsFilter = state.filters.libClass;

  const filtered = state.characters.filter((c) => {
    const matchQ = !q || (c.name || '').toLowerCase().includes(q) || (c.player || '').toLowerCase().includes(q);
    const matchCls = clsFilter === 'all' || c.classId === clsFilter;
    return matchQ && matchCls;
  });

  container.innerHTML = `
    <div class="library-toolbar">
      <div class="library-filters">
        <input type="text" id="lib-search" placeholder="Buscar agente ou jogador..." value="${esc(state.filters.libQuery)}" />
        <select id="lib-class-filter">
          <option value="all" ${clsFilter === 'all' ? 'selected' : ''}>Todas as Classes</option>
          <option value="sobrevivente" ${clsFilter === 'sobrevivente' ? 'selected' : ''}>Sobrevivente (SaH)</option>
          <option value="mundano" ${clsFilter === 'mundano' ? 'selected' : ''}>Mundano (NEX 0%)</option>
          <option value="combatente" ${clsFilter === 'combatente' ? 'selected' : ''}>Combatente</option>
          <option value="especialista" ${clsFilter === 'especialista' ? 'selected' : ''}>Especialista</option>
          <option value="ocultista" ${clsFilter === 'ocultista' ? 'selected' : ''}>Ocultista</option>
        </select>
      </div>
      <div class="library-actions">
        <button class="btn" id="lib-print-blank" title="Abrir e imprimir a ficha oficial em branco (PDF)">Imprimir Ficha em Branco</button>
        <button class="btn" id="lib-export-backup" title="Exportar todas as fichas, criaturas e campanhas em JSON">Backup</button>
        <label class="btn" style="cursor:pointer;" title="Restaurar um arquivo de backup completo (.json)">
          Restaurar
          <input type="file" id="lib-import-backup" accept=".json" style="display:none;" />
        </label>
        <label class="btn" style="cursor:pointer;">
          Importar Ficha
          <input type="file" id="lib-import-json" accept=".json" style="display:none;" />
        </label>
        <button class="btn btn-primary" id="lib-new-agent">+ Recrutar Novo Agente</button>
      </div>
    </div>

    <div id="lib-results-wrap"></div>
  `;

  function renderLibResults() {
    const q2 = state.filters.libQuery.trim().toLowerCase();
    const cf2 = state.filters.libClass;
    const list = state.characters.filter((c) => {
      const mQ = !q2 || c.name.toLowerCase().includes(q2) || (c.player || '').toLowerCase().includes(q2);
      const mC = cf2 === 'all' || c.classId === cf2;
      return mQ && mC;
    });
    const wrap = container.querySelector('#lib-results-wrap');
    if (!wrap) return;
    wrap.innerHTML = list.length === 0
      ? `<div class="panel" style="text-align:center;padding:42px 20px;">
           <h3 style="margin-top:0;">Nenhum agente encontrado nos arquivos da Ordo Realitas</h3>
           <p class="muted">Crie uma nova ficha pelo Guia Passo a Passo ou importe um arquivo JSON.</p>
           <button class="btn btn-primary" id="lib-empty-new">+ Criar Primeira Ficha</button>
         </div>`
      : `<div class="agents-grid">${list.map((c) => renderAgentCard(c)).join('')}</div>`;
    const eb = wrap.querySelector('#lib-empty-new');
    if (eb) eb.onclick = () => { initCreatorState(); setView('creator'); };
    bindLibraryCardEvents(wrap);
  }

  renderLibResults();

  container.querySelector('#lib-search').oninput = (e) => {
    state.filters.libQuery = e.target.value;
    renderLibResults();
  };
  container.querySelector('#lib-class-filter').onchange = (e) => {
    state.filters.libClass = e.target.value;
    renderLibrary();
  };
  container.querySelector('#lib-new-agent').onclick = () => {
    initCreatorState();
    setView('creator');
  };

  const printBlankBtn = container.querySelector('#lib-print-blank');
  if (printBlankBtn) {
    printBlankBtn.onclick = () => {
      const pdfUrl = './ficha-em-branco.pdf';
      const isMobile = window.matchMedia('(max-width: 919px)').matches || /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent);
      if (isMobile) {
        window.open(pdfUrl, '_blank', 'noopener');
        return;
      }
      try {
        let frame = document.getElementById('blank-sheet-print-frame');
        if (frame) frame.remove();
        frame = document.createElement('iframe');
        frame.id = 'blank-sheet-print-frame';
        frame.style.position = 'fixed';
        frame.style.right = '0';
        frame.style.bottom = '0';
        frame.style.width = '0';
        frame.style.height = '0';
        frame.style.border = '0';
        frame.src = pdfUrl;
        frame.onload = () => {
          try {
            frame.contentWindow.focus();
            frame.contentWindow.print();
          } catch (err) {
            window.open(pdfUrl, '_blank', 'noopener');
          }
        };
        document.body.appendChild(frame);
      } catch (err) {
        window.open(pdfUrl, '_blank', 'noopener');
      }
    };
  }


  const expBackupBtn = container.querySelector('#lib-export-backup');
  if (expBackupBtn) {
    expBackupBtn.onclick = () => {
      const payload = {
        app: 'OrdemFichas // Ordem Paranormal',
        version: 1,
        exportedAt: new Date().toISOString(),
        characters: state.characters || [],
        customCreatures: state.customCreatures || [],
        campaigns: state.campaigns || []
      };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cris-ordem-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast(`Backup completo exportado (${payload.characters.length} fichas).`);
    };
  }

  const impBackupInp = container.querySelector('#lib-import-backup');
  if (impBackupInp) {
    impBackupInp.onchange = (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async (ev) => {
        try {
          const parsed = JSON.parse(ev.target.result);
          let chCount = 0;
          let crCount = 0;
          let cpCount = 0;
          if (Array.isArray(parsed.characters) || Array.isArray(parsed.customCreatures) || Array.isArray(parsed.campaigns)) {
            for (const ag of (parsed.characters || [])) {
              if (!ag || !ag.name) continue;
              const rec = { ...ag, id: ag.id || uid('agent'), skills: ag.skills || makeEmptySkills(), generalPowers: ag.generalPowers || [], ritualElements: ag.ritualElements || {} };
              const idx = state.characters.findIndex((x) => x.id === rec.id);
              if (idx >= 0) state.characters[idx] = rec;
              else state.characters.unshift(rec);
              await FB.saveCharacter(rec);
              chCount++;
            }
            for (const cr of (parsed.customCreatures || [])) {
              if (!cr || !cr.name) continue;
              const rec = { ...cr, id: cr.id || uid('creature') };
              const idx = state.customCreatures.findIndex((x) => x.id === rec.id);
              if (idx >= 0) state.customCreatures[idx] = rec;
              else state.customCreatures.unshift(rec);
              await FB.saveCustomCreature(rec);
              crCount++;
            }
            for (const cp of (parsed.campaigns || [])) {
              if (!cp || !cp.name) continue;
              const existing = (state.campaigns || []).find((x) => x.id === cp.id);
              if (existing) {
                const updated = await FB.updateCampaign(existing.id, cp);
                if (updated) {
                  const idx = state.campaigns.findIndex((x) => x.id === existing.id);
                  if (idx >= 0) state.campaigns[idx] = updated;
                }
              } else {
                const created = await FB.createCampaign({ name: cp.name, desc: cp.desc || '' });
                if (created) {
                  const merged = await FB.updateCampaign(created.id, { ...cp, id: created.id });
                  state.campaigns.unshift(merged || created);
                }
              }
              cpCount++;
            }
            toast(`Backup restaurado: ${chCount} fichas, ${crCount} criaturas, ${cpCount} campanhas.`);
            renderLibrary();
          } else if (parsed && parsed.name) {
            const imported = { ...parsed, id: uid('agent'), name: parsed.name + ' (Importado)', skills: parsed.skills || makeEmptySkills(), generalPowers: parsed.generalPowers || [], ritualElements: parsed.ritualElements || {} };
            state.characters.unshift(imported);
            await FB.saveCharacter(imported);
            toast(`Agente "${imported.name}" importado com sucesso.`);
            renderLibrary();
          } else {
            toast('Arquivo de backup inválido.');
          }
        } catch (err) {
          toast('Erro ao ler arquivo de backup JSON.');
        }
      };
      reader.readAsText(file);
    };
  }

  container.querySelector('#lib-import-json').onchange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async (ev) => {
      try {
        const parsed = JSON.parse(ev.target.result);
        const imported = {
          ...parsed,
          id: uid('agent'),
          name: (parsed.name || 'Agente Importado') + ' (Importado)',
          skills: parsed.skills || makeEmptySkills(),
          generalPowers: parsed.generalPowers || [],
          ritualElements: parsed.ritualElements || {}
        };
        state.characters.unshift(imported);
        await FB.saveCharacter(imported);
        toast(`Agente "${imported.name}" importado com sucesso.`);
        renderLibrary();
      } catch (err) {
        toast('Erro ao ler arquivo JSON.');
      }
    };
    reader.readAsText(file);
  };

  function bindLibraryCardEvents(wrap) {
    wrap.querySelectorAll('[data-open-agent]').forEach((btn) => {
      btn.onclick = () => {
        state.activeId = btn.dataset.openAgent;
        state.sheetTab = 'overview';
        setView('sheet');
      };
    });

    wrap.querySelectorAll('[data-dup-agent]').forEach((btn) => {
      btn.onclick = async () => {
        const orig = state.characters.find((c) => c.id === btn.dataset.dupAgent);
        if (!orig) return;
        const copy = JSON.parse(JSON.stringify(orig));
        copy.id = uid('agent');
        copy.name = `${orig.name} (Cópia)`;
        state.characters.unshift(copy);
        await FB.saveCharacter(copy);
        toast(`Ficha duplicada: ${copy.name}`);
        renderLibrary();
      };
    });

    wrap.querySelectorAll('[data-exp-agent]').forEach((btn) => {
      btn.onclick = () => {
        const agent = state.characters.find((c) => c.id === btn.dataset.expAgent);
        if (!agent) return;
        downloadJson(agent, `${(agent.name || 'agente').toLowerCase().replace(/\s+/g, '_')}.json`);
      };
    });

    wrap.querySelectorAll('[data-del-agent]').forEach((btn) => {
      btn.onclick = () => {
        const agent = state.characters.find((c) => c.id === btn.dataset.delAgent);
        if (!agent) return;
        openConfirmModal(
          'Arquivar / Excluir Agente',
          `Tem certeza que deseja excluir permanentemente "${agent.name}"?`,
          async () => {
            await FB.deleteCharacter(agent.id);
            state.characters = state.characters.filter((c) => c.id !== agent.id);
            if (state.activeId === agent.id) state.activeId = null;
            toast(`Agente "${agent.name}" removido.`);
            renderLibrary();
          }
        );
      };
    });
  }
}


export function renderAgentCard(c) {
  const d = computeDerived(c);
  const elInfo = c.affinity && c.affinity !== 'none' ? D.ELEMENTS[c.affinity] : null;
  const cardColor = elInfo ? elInfo.color : 'var(--accent)';
  const pvCur = c.pv ?? d.pvMax;
  const peCur = c.pe ?? d.peMax;
  const sanCur = c.san ?? d.sanMax;
  const pdCur = c.pd ?? d.pdMax;

  return `
    <article class="agent-card" style="--card-accent:${cardColor}">
      <div class="agent-card-top">
        <div>
          <div style="display:flex;align-items:center;gap:8px;">${renderAvatarThumb(c, 36)}<h3 class="agent-name" style="margin:0;">${esc(c.name || 'Sem Nome')}</h3></div>
          <div class="agent-sub">
            ${esc(d.cls.name)}${d.track ? ` · ${esc(d.track.name)}` : ''}
          </div>
          <div class="agent-sub muted">
            ${d.origem ? esc(d.origem.name) : 'Sem Origem'} · ${esc(d.patente.name)}
          </div>
        </div>
        <span class="nex-pill">${d.isSurvivor ? `Estágio ${d.stage}` : `NEX ${d.nex}%`}</span>
      </div>

      <div class="badges-row">
        ${d.usePD ? `<span class="tag tag-warn">Modo PD</span>` : ''}
        ${elInfo ? `<span class="tag tag-accent" style="border-color:${elInfo.color};color:${elInfo.color}">✦ Afinidade: ${esc(elInfo.name)}</span>` : ''}
        <span class="tag">DT ${d.ritualDT}</span>
        <span class="tag">DEF ${d.defense}</span>
      </div>

      <div class="agent-mini-stats" style="${d.usePD ? 'grid-template-columns:repeat(2,1fr);' : ''}">
        <div class="mini-stat">
          <span>PV</span>
          <strong style="color:var(--pv-color)">${pvCur}/${d.pvMax}</strong>
        </div>
        ${
          d.usePD
            ? `<div class="mini-stat">
                 <span>PD (Determinação)</span>
                 <strong style="color:var(--pe-color)">${pdCur}/${d.pdMax}</strong>
               </div>`
            : `<div class="mini-stat">
                 <span>PE</span>
                 <strong style="color:var(--pe-color)">${peCur}/${d.peMax}</strong>
               </div>
               <div class="mini-stat">
                 <span>SAN</span>
                 <strong style="color:var(--san-color)">${sanCur}/${d.sanMax}</strong>
               </div>`
        }
      </div>

      <div class="agent-card-actions">
        <button class="btn btn-primary btn-sm" data-open-agent="${esc(c.id)}">Abrir Dossiê</button>
        <button class="btn btn-sm" data-dup-agent="${esc(c.id)}">Duplicar</button>
        <button class="btn btn-sm" data-exp-agent="${esc(c.id)}">JSON</button>
        <button class="btn btn-danger btn-sm" data-del-agent="${esc(c.id)}">Excluir</button>
      </div>
    </article>
  `;
}

