/**
 * js/creatures.js — Módulo do C.R.I.S. // Ordem Paranormal RPG.
 */
import { rollDamageFormula, rollOrdemDice } from './dice.js';
import { D, FB, esc, state, uid } from './state.js';
import { toast } from './ui.js';

export function getAllCreatures() {
  return [...(state.customCreatures || []), ...(D.CREATURES || [])];
}


export function getCreatureElements(c) {
  if (Array.isArray(c.elements) && c.elements.length > 0) return c.elements;
  return [c.element || 'realidade'];
}


export function parseCreatureAttacks(attacksStr) {
  if (!attacksStr) return [];
  const parts = String(attacksStr).split(/[;,]/).map((s) => s.trim()).filter(Boolean);
  const out = [];
  for (const p of parts) {
    const m = p.match(/^(.+?)\s+([+-]\d+)\s*(?:\(([^)]+)\))?/);
    if (m) {
      const dmgMatch = (m[3] || '').match(/(\d+d\d+(?:[+-]\d+)?)/i);
      out.push({
        label: m[1].trim(),
        atkBonus: parseInt(m[2], 10),
        dmgFormula: dmgMatch ? dmgMatch[1] : ''
      });
    }
  }
  return out;
}


export function openCreatureSheetModal(c) {
  if (!c) return;
  const modal = document.getElementById('modal-confirm');
  const body = document.getElementById('modal-confirm-body');
  modal.querySelector('.modal-dialog').style.maxWidth = '640px';

  const cEls = getCreatureElements(c);
  const primaryEl = D.CREATURE_ELEMENTS[cEls[0]] || D.CREATURE_ELEMENTS.realidade;
  const srcName = D.CREATURE_SOURCES.find((s) => s.id === c.source)?.name || c.source;
  const attrs = c.attrs || { agi: 1, for: 1, int: 1, pre: 1, vig: 1 };
  const details = Array.isArray(c.abilityDetails) && c.abilityDetails.length > 0
    ? c.abilityDetails
    : (c.abilities ? [{ name: 'Habilidades', desc: c.abilities }] : []);

  body.innerHTML = `
    <div class="modal-header" style="border-bottom-color:${primaryEl.color};">
      <div>
        <h2 style="margin:0;font-size:20px;color:${primaryEl.color};">${esc(c.name)}</h2>
        <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px;">
          <span class="tag tag-accent">VD ${c.vd}</span>
          ${cEls.map((el) => {
            const eo = D.CREATURE_ELEMENTS[el] || D.CREATURE_ELEMENTS.realidade;
            return `<span class="tag" style="border-color:${eo.color};color:${eo.color};">${esc(eo.name)}</span>`;
          }).join('')}
          <span class="tag">${esc(srcName)}</span>
          <span class="tag">${esc(c.size || 'Médio')}</span>
        </div>
      </div>
      <button class="btn btn-sm" id="cs-close">✕</button>
    </div>

    <div class="telemetry-strip" style="margin-bottom:12px;">
      <div class="telemetry-box"><span>PV</span><strong>${c.pv}</strong></div>
      <div class="telemetry-box"><span>Defesa</span><strong>${c.def}</strong></div>
      <div class="telemetry-box"><span>Deslocamento</span><strong>${esc(c.move || '9m')}</strong></div>
      <div class="telemetry-box"><span>Presença</span><strong style="font-size:12px;">${esc(c.presenca || 'Padrão')}</strong></div>
    </div>

    <div class="pentagram-attrs" style="margin-bottom:12px;">
      ${['agi', 'for', 'int', 'pre', 'vig'].map((k) => `
        <div class="attr-card-sheet">
          <span class="code">${k.toUpperCase()}</span>
          <span class="val" style="font-size:18px;cursor:default;">${attrs[k] ?? 1}</span>
        </div>
      `).join('')}
    </div>

    ${c.resistances ? `<div class="ability-card" style="--el-color:${primaryEl.color};"><h4>Resistências & Imunidades</h4><p>${esc(c.resistances)}</p></div>` : ''}
    ${c.attacks ? (() => {
      const parsedAtks = parseCreatureAttacks(c.attacks);
      return `<div class="ability-card" style="--el-color:${primaryEl.color};">
        <h4>⚔ Ações & Ataques</h4>
        <p>${esc(c.attacks)}</p>
        ${parsedAtks.length ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;">
          ${parsedAtks.map((a) => `
            <button class="btn btn-xs btn-accent-outline" data-cr-atk="${a.atkBonus}" data-cr-name="${esc(c.name + ' — ' + a.label)}">🎲 ${esc(a.label)} (${a.atkBonus >= 0 ? '+' + a.atkBonus : a.atkBonus})</button>
            ${a.dmgFormula ? `<button class="btn btn-xs" data-cr-dmg="${esc(a.dmgFormula)}" data-cr-name="${esc(c.name + ' — ' + a.label)}">💥 ${esc(a.dmgFormula)}</button>` : ''}
          `).join('')}
        </div>` : ''}
      </div>`;
    })() : ''}

    <div style="margin-top:10px;">
      <h4 style="margin:0 0 8px;font-size:13px;text-transform:uppercase;color:var(--text-secondary);">Habilidades & Enigmas</h4>
      <div style="max-height:240px;overflow-y:auto;">
        ${details.length === 0
          ? `<p class="muted" style="font-size:12px;">Sem habilidades especiais registradas.</p>`
          : details.map((ab) => `
              <div class="ability-card" style="--el-color:${primaryEl.color};">
                <h4>${esc(ab.name)}</h4>
                <p>${esc(ab.desc)}</p>
              </div>
            `).join('')}
      </div>
    </div>

    ${c.desc ? `<div class="muted" style="font-size:12px;margin-top:10px;border-top:1px solid var(--border-subtle);padding-top:8px;">${esc(c.desc)}</div>` : ''}
  `;

  body.querySelector('#cs-close').onclick = () => {
    modal.classList.remove('open');
    modal.querySelector('.modal-dialog').style.maxWidth = '440px';
  };
  body.querySelectorAll('[data-cr-atk]').forEach((b) => {
    b.onclick = () => rollOrdemDice(1, Number(b.dataset.crAtk) || 0, b.dataset.crName, 'Rolagem de Ameaça');
  });
  body.querySelectorAll('[data-cr-dmg]').forEach((b) => {
    b.onclick = () => rollDamageFormula(b.dataset.crDmg, b.dataset.crName);
  });
  modal.classList.add('open');
}


export function openCustomCreatureModal(existing = null) {
  const modal = document.getElementById('modal-confirm');
  const body = document.getElementById('modal-confirm-body');
  modal.querySelector('.modal-dialog').style.maxWidth = '560px';

  body.innerHTML = `
    <div class="modal-header">
      <h2 style="margin:0;font-size:17px;">${existing ? '✏️ Editar Ameaça Customizada' : '👹 Nova Ameaça Customizada'}</h2>
      <button class="btn btn-sm" id="cc-close">✕</button>
    </div>
    <div style="display:grid;gap:10px;">
      <div style="display:grid;grid-template-columns:2fr 1fr;gap:8px;">
        <div>
          <label class="field-label">Nome da Ameaça *</label>
          <input type="text" id="cc-name" value="${esc(existing?.name || '')}" placeholder="Ex: Aberração do Subsolo" />
        </div>
        <div>
          <label class="field-label">VD</label>
          <input type="number" id="cc-vd" value="${existing?.vd ?? 40}" min="0" />
        </div>
      </div>
      <div>
        <label class="field-label">Elemento(s) (pode marcar mais de um)</label>
        <div style="display:flex;gap:8px;flex-wrap:wrap;padding:6px;background:var(--bg-card);border:1px solid var(--border-subtle);border-radius:var(--radius-sm);">
          ${Object.values(D.CREATURE_ELEMENTS).map((e) => {
            const checked = existing ? getCreatureElements(existing).includes(e.id) : e.id === 'sangue';
            return `<label style="display:flex;align-items:center;gap:4px;font-size:12px;cursor:pointer;">
              <input type="checkbox" data-cc-el="${e.id}" ${checked ? 'checked' : ''} style="width:auto;" />
              <span style="color:${e.color};font-weight:600;">${esc(e.name)}</span>
            </label>`;
          }).join('')}
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <div>
          <label class="field-label">PV Máx</label>
          <input type="number" id="cc-pv" value="${existing?.pv ?? 60}" min="1" />
        </div>
        <div>
          <label class="field-label">Defesa</label>
          <input type="number" id="cc-def" value="${existing?.def ?? 18}" min="1" />
        </div>
      </div>
      <div>
        <label class="field-label">Ataques</label>
        <input type="text" id="cc-atk" value="${esc(existing?.attacks || '')}" placeholder="Ex: Garras +10 (2d6+5 corte)" />
      </div>
      <div>
        <label class="field-label">Habilidades & Enigmas</label>
        <textarea id="cc-ab" rows="2">${esc(existing?.abilities || '')}</textarea>
      </div>
      <div>
        <label class="field-label">Descrição</label>
        <textarea id="cc-desc" rows="2">${esc(existing?.desc || '')}</textarea>
      </div>
    </div>
    <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px;">
      <button class="btn" id="cc-cancel">Cancelar</button>
      <button class="btn btn-primary" id="cc-save">Salvar Ameaça</button>
    </div>
  `;

  const closeCc = () => {
    modal.classList.remove('open');
    modal.querySelector('.modal-dialog').style.maxWidth = '440px';
  };
  body.querySelector('#cc-close').onclick = closeCc;
  body.querySelector('#cc-cancel').onclick = closeCc;
  body.querySelector('#cc-save').onclick = async () => {
    const name = body.querySelector('#cc-name').value.trim();
    if (!name) return toast('Informe o nome da ameaça.');
    const checkedEls = [...body.querySelectorAll('[data-cc-el]:checked')].map((x) => x.dataset.ccEl);
    const finalEls = checkedEls.length > 0 ? checkedEls : ['realidade'];
    const rec = {
      id: existing?.id || uid('creature'),
      name,
      vd: Number(body.querySelector('#cc-vd').value) || 0,
      element: finalEls[0],
      elements: finalEls,
      source: 'custom',
      size: existing?.size || 'Médio',
      pv: Math.max(1, Number(body.querySelector('#cc-pv').value) || 20),
      def: Math.max(1, Number(body.querySelector('#cc-def').value) || 15),
      attacks: body.querySelector('#cc-atk').value.trim(),
      abilities: body.querySelector('#cc-ab').value.trim(),
      desc: body.querySelector('#cc-desc').value.trim()
    };
    await FB.saveCustomCreature(rec);
    state.customCreatures = await FB.listCustomCreatures();
    closeCc();
    toast(`Ameaça "${rec.name}" salva!`);
    renderCreatures();
  };
  modal.classList.add('open');
}


export function openNpcGeneratorModal() {
  const modal = document.getElementById('modal-interlude');
  const body = document.getElementById('modal-interlude-body');
  const presets = [
    { id: 'civil', label: 'Civil / Testemunha (VD 5)', vd: 5, pv: 12, def: 12, attrs: { agi: 1, for: 1, int: 2, pre: 1, vig: 1 }, attacks: 'Empurrão +2 (1d3 impacto)', desc: 'Pessoa comum envolvida em um evento paranormal.' },
    { id: 'seguranca', label: 'Policial / Segurança (VD 20)', vd: 20, pv: 30, def: 16, attrs: { agi: 2, for: 2, int: 1, pre: 1, vig: 2 }, attacks: 'Pistola +7 (1d12+2 balístico); Bastão +5 (1d6+2 impacto)', desc: 'Agente de segurança armado e treinado em combate urbano.' },
    { id: 'agente', label: 'Agente da Ordo Realitas (VD 40)', vd: 40, pv: 55, def: 19, attrs: { agi: 3, for: 2, int: 2, pre: 2, vig: 2 }, attacks: 'Fuzil +10 (2d10+4 balístico); Faca Tática +8 (1d6+2 corte)', desc: 'Investigador experiente da Ordem pronto para missões.' },
    { id: 'ocultista', label: 'Ocultista Rival (VD 60)', vd: 60, pv: 48, def: 17, attrs: { agi: 2, for: 1, int: 4, pre: 3, vig: 2 }, attacks: 'Adaga Ritual +6 (1d4+1); Decadência +12 (3d8+3 Morte)', desc: 'Conjurador hostil com acesso a rituais de 1º e 2º círculo.' },
    { id: 'mercenario', label: 'Mercenário Veterano (VD 80)', vd: 80, pv: 95, def: 22, attrs: { agi: 3, for: 3, int: 2, pre: 2, vig: 3 }, attacks: 'Submetralhadora +13 (2d8+6 balístico); Lâmina +12 (1d10+5 corte)', desc: 'Combatente de elite equipado com armamento tático pesado.' }
  ];
  const firstNames = ['Lucas', 'Mariana', 'Rafael', 'Camila', 'Bruno', 'Helena', 'Thiago', 'Beatriz', 'Gustavo', 'Larissa'];
  const lastNames = ['Almeida', 'Costa', 'Oliveira', 'Nogueira', 'Ferreira', 'Mendes', 'Ribeiro', 'Teixeira', 'Cardoso', 'Duarte'];

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2 style="margin:0;font-size:17px;">⚡ Gerador Rápido de NPCs</h2>
        <p class="muted" style="font-size:12px;margin:4px 0 0;">Crie um NPC pronto e salve direto no Bestiário para usar em Combate.</p>
      </div>
      <button class="btn btn-sm" id="ng-close">✕</button>
    </div>
    <div style="display:grid;gap:10px;margin-top:10px;">
      <div>
        <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Arquétipo</label>
        <select id="ng-preset">${presets.map((p) => `<option value="${p.id}">${esc(p.label)}</option>`).join('')}</select>
      </div>
      <div>
        <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Nome do NPC</label>
        <div style="display:flex;gap:6px;">
          <input type="text" id="ng-name" value="${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}" style="flex:1;" />
          <button class="btn btn-xs" id="ng-rand">🎲</button>
        </div>
      </div>
      <div id="ng-preview" class="ability-card" style="margin:0;font-size:12px;"></div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn btn-sm" id="ng-cancel">Cancelar</button>
        <button class="btn btn-sm btn-primary" id="ng-save">+ Salvar NPC no Bestiário</button>
      </div>
    </div>
  `;

  const sel = body.querySelector('#ng-preset');
  const nameInp = body.querySelector('#ng-name');
  const prev = body.querySelector('#ng-preview');
  const renderPrev = () => {
    const p = presets.find((x) => x.id === sel.value) || presets[0];
    prev.innerHTML = `<strong>VD ${p.vd}</strong> · PV ${p.pv} · Def ${p.def}<br><span class="muted">${esc(p.attacks)}</span>`;
  };
  sel.onchange = renderPrev;
  renderPrev();

  body.querySelector('#ng-rand').onclick = () => {
    nameInp.value = `${firstNames[Math.floor(Math.random() * firstNames.length)]} ${lastNames[Math.floor(Math.random() * lastNames.length)]}`;
  };
  modal.classList.add('open');
  const closeNg = () => modal.classList.remove('open');
  body.querySelector('#ng-close').onclick = closeNg;
  body.querySelector('#ng-cancel').onclick = closeNg;
  body.querySelector('#ng-save').onclick = async () => {
    const p = presets.find((x) => x.id === sel.value) || presets[0];
    const npc = {
      id: 'custom_npc_' + Date.now().toString(36),
      name: (nameInp.value || '').trim() || p.label,
      vd: p.vd,
      element: 'realidade',
      elements: ['realidade'],
      source: 'custom',
      size: 'Médio',
      move: '9m',
      pv: p.pv,
      def: p.def,
      attrs: p.attrs,
      presenca: 'Nenhuma',
      resistances: '',
      attacks: p.attacks,
      desc: p.desc
    };
    await FB.saveCustomCreature(npc);
    state.customCreatures = await FB.listCustomCreatures();
    closeNg();
    toast(`NPC "${npc.name}" adicionado ao Bestiário!`);
    renderCreatures();
  };
}


export function renderCreatures() {
  const container = document.getElementById('view-creatures');
  const crQ = state.filters.crQuery;
  const crSrc = state.filters.crSource;
  const crEl = state.filters.crElement;
  const crGrp = state.filters.crGroup;

  container.innerHTML = `
    <div class="panel" style="margin-bottom:16px;">
      <div class="panel-header">
        <h2 class="panel-title">👁 Bestiário & Ameaças (${getAllCreatures().length})</h2>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-accent-outline btn-sm" id="cr-gen-npc">⚡ Gerador de NPC</button>
          <button class="btn btn-primary btn-sm" id="cr-new-custom">+ Nova Ameaça Customizada</button>
        </div>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <input type="text" id="cr-search" placeholder="Buscar por nome ou VD (ex: 180, Zumbi)..." value="${esc(crQ)}" style="flex:1;min-width:200px;" />
        <select id="cr-source-filter" style="width:auto;">
          <option value="all" ${crSrc === 'all' ? 'selected' : ''}>Todos os Livros</option>
          ${D.CREATURE_SOURCES.map((s) => `<option value="${s.id}" ${crSrc === s.id ? 'selected' : ''}>${esc(s.name)}</option>`).join('')}
        </select>
        <select id="cr-el-filter" style="width:auto;">
          <option value="all" ${crEl === 'all' ? 'selected' : ''}>Todos Elementos</option>
          ${Object.values(D.CREATURE_ELEMENTS).map((e) => `<option value="${e.id}" ${crEl === e.id ? 'selected' : ''}>${esc(e.name)}</option>`).join('')}
        </select>
        <select id="cr-group-mode" style="width:auto;">
          <option value="element" ${crGrp === 'element' ? 'selected' : ''}>Agrupar por Elemento</option>
          <option value="source" ${crGrp === 'source' ? 'selected' : ''}>Agrupar por Material/Livro</option>
        </select>
      </div>
    </div>
    <div id="creatures-list-wrap"></div>
  `;

  function renderCreaturesList() {
    const wrap = container.querySelector('#creatures-list-wrap');
    if (!wrap) return;
    const q = state.filters.crQuery.trim().toLowerCase();
    const sF = state.filters.crSource;
    const eF = state.filters.crElement;
    const gMode = state.filters.crGroup;

    const list = getAllCreatures().filter((c) => {
      const cEls = getCreatureElements(c);
      const mS = sF === 'all' || c.source === sF;
      const mE = eF === 'all' || cEls.includes(eF);
      const mQ = !q || c.name.toLowerCase().includes(q) || String(c.vd).includes(q) || (`vd ${c.vd}`).includes(q);
      return mS && mE && mQ;
    });

    if (list.length === 0) {
      wrap.innerHTML = `<div class="panel" style="text-align:center;padding:30px;"><p class="muted">Nenhuma ameaça encontrada com estes filtros.</p></div>`;
      return;
    }

    const groups = [];
    if (gMode === 'element') {
      const targetEls = eF === 'all'
        ? Object.values(D.CREATURE_ELEMENTS)
        : [D.CREATURE_ELEMENTS[eF]].filter(Boolean);
      for (const elObj of targetEls) {
        const items = list.filter((c) => {
          const cEls = getCreatureElements(c);
          return eF === 'all' ? cEls[0] === elObj.id : cEls.includes(elObj.id);
        }).sort((a, b) => a.vd - b.vd);
        if (items.length > 0) groups.push({ title: `${elObj.name} (${items.length})`, elObj, items });
      }
    } else {
      for (const srcObj of D.CREATURE_SOURCES) {
        const items = list.filter((c) => c.source === srcObj.id).sort((a, b) => a.vd - b.vd);
        if (items.length > 0) groups.push({ title: `${srcObj.name} (${items.length})`, elObj: null, items });
      }
    }

    wrap.innerHTML = groups.map((g) => {
      const secStyle = g.elObj
        ? `--sec-color:${g.elObj.color};--sec-bg:${g.elObj.bg};--sec-border:${g.elObj.border};`
        : '';
      return `
        <section class="creature-section" style="${secStyle}">
          <div class="creature-section-head">
            <h3>${esc(g.title)}</h3>
          </div>
          <div class="creature-grid">
            ${g.items.map((c) => {
              const cEls = getCreatureElements(c);
              const cEl = g.elObj || D.CREATURE_ELEMENTS[cEls[0]] || D.CREATURE_ELEMENTS.realidade;
              const srcName = D.CREATURE_SOURCES.find((s) => s.id === c.source)?.name || c.source;
              return `
                <article class="creature-card" style="--sec-color:${cEl.color};">
                  <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:6px;">
                    <div>
                      <strong style="font-size:15px;">${esc(c.name)}</strong>
                      <div class="mono muted" style="font-size:11px;">${esc(srcName)} · ${esc(c.size || 'Médio')}</div>
                    </div>
                    <div style="display:flex;gap:4px;flex-wrap:wrap;justify-content:flex-end;">
                      <span class="tag tag-accent">VD ${c.vd}</span>
                      ${cEls.map((el) => {
                        const eo = D.CREATURE_ELEMENTS[el] || D.CREATURE_ELEMENTS.realidade;
                        return `<span class="tag" style="border-color:${eo.color};color:${eo.color};">${esc(eo.name)}</span>`;
                      }).join('')}
                    </div>
                  </div>
                  <div class="mono" style="font-size:12px;color:var(--text-primary);">
                    PV: <strong>${c.pv}</strong> · Defesa: <strong>${c.def}</strong>
                  </div>
                  ${c.desc ? `<div class="muted" style="font-size:11.5px;">${esc(c.desc)}</div>` : ''}
                  <div style="display:flex;gap:6px;margin-top:4px;flex-wrap:wrap;">
                    <button class="btn btn-xs btn-accent-outline" data-open-creature="${esc(c.id)}">📄 Abrir Ficha</button>
                    ${c.source === 'custom'
                      ? `<button class="btn btn-xs" data-edit-creature="${esc(c.id)}">✏️ Editar</button>
                         <button class="btn btn-xs btn-danger" data-del-creature="${esc(c.id)}">✕</button>`
                      : ''}
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        </section>
      `;
    }).join('');

    wrap.querySelectorAll('[data-open-creature]').forEach((b) => {
      b.onclick = () => {
        const found = getAllCreatures().find((x) => x.id === b.dataset.openCreature);
        if (found) openCreatureSheetModal(found);
      };
    });
    wrap.querySelectorAll('[data-edit-creature]').forEach((b) => {
      b.onclick = () => {
        const found = (state.customCreatures || []).find((x) => x.id === b.dataset.editCreature);
        if (found) openCustomCreatureModal(found);
      };
    });
    wrap.querySelectorAll('[data-del-creature]').forEach((b) => {
      b.onclick = async () => {
        await FB.deleteCustomCreature(b.dataset.delCreature);
        state.customCreatures = await FB.listCustomCreatures();
        toast('Ameaça customizada removida.');
        renderCreaturesList();
      };
    });
  }

  renderCreaturesList();

  container.querySelector('#cr-new-custom').onclick = () => openCustomCreatureModal(null);
  const genNpcBtn = container.querySelector('#cr-gen-npc');
  if (genNpcBtn) genNpcBtn.onclick = () => openNpcGeneratorModal();
  container.querySelector('#cr-search').oninput = (e) => {
    state.filters.crQuery = e.target.value;
    renderCreaturesList();
  };
  container.querySelector('#cr-source-filter').onchange = (e) => {
    state.filters.crSource = e.target.value;
    renderCreaturesList();
  };
  container.querySelector('#cr-el-filter').onchange = (e) => {
    state.filters.crElement = e.target.value;
    renderCreaturesList();
  };
  container.querySelector('#cr-group-mode').onchange = (e) => {
    state.filters.crGroup = e.target.value;
    renderCreaturesList();
  };
}

// =========================================================================
// VIEW 5: CAMPANHAS & GERENCIADOR DE COMBATE (MESTRE / JOGADORES)

