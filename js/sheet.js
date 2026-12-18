/**
 * js/sheet.js — Módulo do C.R.I.S. // Ordem Paranormal RPG.
 */
import { getWeaponCombatProfile, rollOrdemDice, rollTurnConditions } from './dice.js';
import { checkPowerRequirement, computeDerived, formatPowerReq, getEquipSkillBonus, getMatchingRdValue, getRitualElementsList, isRepeatablePower, syncMonstruosoAffinity } from './rules.js';
import { openCastRitualModal, openChooseElementForRitualModal, openLearnRitualModal, openMonstruosoElementModal, promptPowerChoice, renderBioTab, renderInventoryTab, renderOverviewTab, renderPowersTab, renderRitualsTab } from './sheet-tabs.js';
import { D, esc, state, uid } from './state.js';
import { getActiveChar, renderAvatarThumb, saveActiveChar, setView, toast, updateThemeForActive } from './ui.js';

export function renderSheet() {
  const ch = getActiveChar();
  const container = document.getElementById('view-sheet');
  if (!ch) {
    setView('library');
    return;
  }
  if (syncMonstruosoAffinity(ch)) saveActiveChar(true);
  updateThemeForActive();

  const d = computeDerived(ch);
  const pvCur = Math.max(0, ch.pv ?? d.pvMax);
  const peCur = Math.max(0, ch.pe ?? d.peMax);
  const sanCur = Math.max(0, ch.san ?? d.sanMax);
  const pdCur = Math.max(0, ch.pd ?? d.pdMax);

  const isMachucado = pvCur <= Math.floor(d.pvMax / 2) && pvCur > 0;
  const isMorrendo = pvCur === 0;
  const isPerturbado = d.usePD ? pdCur < Math.floor(d.pdMax / 2) && pdCur > 0 : sanCur <= Math.floor(d.sanMax / 2) && sanCur > 0;
  const isEnlouquecendo = d.usePD ? pdCur === 0 : sanCur === 0;
  const dyingRounds = Math.max(0, Math.min(3, Number(ch.dyingRounds) || 0));
  const insaneRounds = Math.max(0, Math.min(3, Number(ch.insaneRounds) || 0));

  const nextNexIdx = D.NEX_STEPS.indexOf(ch.nex) + 1;
  const nextNexVal = !d.isSurvivor && nextNexIdx > 0 && nextNexIdx < D.NEX_STEPS.length ? D.NEX_STEPS[nextNexIdx] : null;

  const deskAligned = (() => { try { return window.localStorage.getItem('ordem_sheet_aligned') === '1'; } catch (e) { return false; } })();
  const dossierCode = (ch.id || 'ORDO').slice(-6).toUpperCase();
  const sideTabs = [
    { id: 'overview', label: 'FICHA' },
    { id: 'powers', label: 'PODERES' },
    { id: 'inventory', label: 'ARSENAL' },
    { id: 'rituals', label: 'RITUAIS' },
    { id: 'bio', label: 'DOSSIÊ' }
  ];

  container.innerHTML = `
    <div class="desk-sheet-stage ${deskAligned ? 'is-aligned' : ''}">
      <nav class="desk-side-tabs" aria-label="Abas laterais da ficha">
        ${sideTabs.map((t) => `<button type="button" class="desk-side-tab ${state.sheetTab === t.id ? 'active' : ''}" data-tab="${t.id}">${t.label}</button>`).join('')}
      </nav>
      <div class="desk-blue-slip" aria-hidden="true">
        REG. #${esc(dossierCode)}<br/>ORDO REALITAS<br/>MEMBRANA: ESTÁVEL<br/>SIGILO NÍVEL IV
      </div>
      <div class="paper-underlay" aria-hidden="true"></div>
      <article class="paper-sheet" aria-label="Dossiê do agente ${esc(ch.name)}">
        <header class="paper-doc-masthead">
          <div>
            <div class="paper-doc-title font-display">${
              state.sheetTab === 'powers' ? 'PODERES &amp; HABILIDADES'
              : state.sheetTab === 'inventory' ? 'ARSENAL &amp; INVENTÁRIO'
              : state.sheetTab === 'rituals' ? 'GRIMÓRIO &amp; RITUAIS'
              : state.sheetTab === 'bio' ? 'DOSSIÊ PESSOAL'
              : 'ORDO REALITAS'
            }</div>
            <div class="paper-doc-sub">${
              state.sheetTab === 'powers' ? `Folha de Poderes · ${esc(ch.name)} · ${esc(d.cls.name)} · ${d.isSurvivor ? `Estágio ${d.stage}` : `NEX ${ch.nex}%`} · Doc.No: #${esc(dossierCode)}`
              : state.sheetTab === 'inventory' ? `Folha de Arsenal · ${esc(ch.name)} · Carga ${d.carryUsed}/${d.carryMax} · ${esc(d.patente.name)} · Doc.No: #${esc(dossierCode)}`
              : state.sheetTab === 'rituals' ? `Folha de Rituais · ${esc(ch.name)} · DT ${d.ritualDT} · Limite ${d.usePD ? 'PD' : 'PE'}/Turno: ${d.peLimit} · Doc.No: #${esc(dossierCode)}`
              : state.sheetTab === 'bio' ? `Folha de Registro Pessoal · ${esc(ch.name)} · Doc.No: #${esc(dossierCode)}`
              : `Documento oficial de campo · Registro de Agente · Doc.No: #${esc(dossierCode)}`
            }</div>
          </div>
          <svg class="ordo-crest-svg" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path d="M22 18L37 56L26 88L46 74L32 104L60 95L88 104L74 74L94 88L83 56L98 18L77 45L60 22L43 45L22 18Z" fill="currentColor"/>
  <circle cx="60" cy="56" r="19" fill="#ecd5ad" stroke="currentColor" stroke-width="4.5"/>
  <path d="M46 56C50 47 70 47 74 56C70 66 50 66 46 56Z" fill="currentColor"/>
  <circle cx="60" cy="56" r="5" fill="#ecd5ad"/>
</svg>
        </header>
      ${state.sheetTab === 'overview' ? `<section class="sheet-header">
      <div class="identity-block">
        <div class="identity-title-row">
          <div style="display:flex;align-items:center;gap:10px;">${renderAvatarThumb(ch, 46)}<h2 class="identity-name">${esc(ch.name)}</h2></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <div class="rules-popover-wrap">
              <button class="btn btn-sm" id="sh-more-btn" title="Mais ações da ficha">⋯</button>
              <div class="rules-popover hidden" id="sh-more-popover" style="width:190px;">
                <button class="more-pop-btn" id="sh-toggle-desk">${deskAligned ? 'Modo Mesa (Folha Torta)' : 'Alinhar Folha (Reto)'}</button>
                <button class="more-pop-btn" id="sh-export-json">Exportar JSON</button>
                <button class="more-pop-btn" id="sh-print-pdf">Imprimir / PDF</button>
              </div>
            </div>
            <button class="btn btn-sm btn-accent-outline" id="sh-save-btn">Salvar</button>
            <button class="btn btn-sm" id="sh-back-lib">${state.campaignPreviewAgent && state.activeId === ch.id ? '← Voltar à Campanha' : 'Biblioteca'}</button>
          </div>
        </div>

        <div class="badges-row">
          <span class="tag tag-accent">${esc(d.cls.name)}${d.track ? ` · ${esc(d.track.name)}` : ''}</span>
          <span class="tag">${d.origem ? esc(d.origem.name) : 'Sem Origem'}</span>
          <span class="tag">${esc(d.patente.name)}</span>
          ${ch.affinity && ch.affinity !== 'none' ? `<span class="tag tag-accent">✦ Afinidade: ${esc(D.ELEMENTS[ch.affinity]?.name || ch.affinity)}</span>` : ''}${d.isMonstruoso && d.monEl ? `<span class="tag" style="border-color:${D.ELEMENTS[d.monEl]?.color};color:${D.ELEMENTS[d.monEl]?.color};">☣ Monstruoso: ${esc(D.ELEMENTS[d.monEl]?.name)} (PE: ${d.peAttrKey.toUpperCase()})</span>` : ''}
          ${isMorrendo ? `<span class="tag tag-danger">⚠ MORRENDO (${dyingRounds}/3)</span>` : isMachucado ? `<span class="tag tag-warn">⚠ MACHUCADO</span>` : ''}
          ${isEnlouquecendo ? `<span class="tag tag-danger">⚠ ${d.usePD ? 'PD 0' : 'ENLOUQUECENDO'} (${insaneRounds}/3)</span>` : isPerturbado ? `<span class="tag tag-warn">⚠ PERTURBADO</span>` : ''}
          ${d.overMaxCarry ? `<span class="tag tag-danger">⚠ CARGA EXCEDIDA (>2x)</span>` : d.overburdened ? `<span class="tag tag-warn">⚠ SOBRECARGA (-5 DEF / -3m)</span>` : ''}
          ${(ch.conditions || []).map((cid) => {
            const cObj = (D.CONDICOES || []).find((x) => x.id === cid);
            return cObj ? `<span class="tag tag-danger" title="${esc(cObj.desc)}">⚠ ${esc(cObj.name)}</span>` : '';
          }).join('')}
          ${(ch.conditions || []).some((c) => ['sangrando', 'em_chamas', 'asfixiado'].includes(c))
            ? `<button class="btn btn-xs btn-danger" id="sh-roll-turn-conds" title="Rolar testes/dano de condições contínuas no início do turno">🩸 Condições de Turno</button>`
            : ''}
        </div>

        ${
          d.isSurvivor
            ? `<div class="nex-controls">
                 <div>
                   <label class="field-label" style="margin-bottom:2px;">Estágio (Sobrevivente)</label>
                   <select id="sh-stage-select">
                     ${[1, 2, 3, 4, 5].map((st) => `<option value="${st}" ${d.stage === st ? 'selected' : ''}>Estágio ${st} (NEX 0%)</option>`).join('')}
                   </select>
                 </div>
                 <div style="align-self:flex-end;display:flex;gap:6px;flex-wrap:wrap;">
                   ${d.stage < 5 ? `<button class="btn btn-primary btn-sm" id="sh-adv-stage">⚡ Estágio ${d.stage + 1}</button>` : ''}
                   <button class="btn btn-accent-outline btn-sm" id="sh-survivor-train">🌟 Treinamento Especial (Mudar Classe)</button>
                 </div>
               </div>`
            : d.separateLevelNex
              ? `<div class="nex-controls">
                   <div>
                     <label class="field-label" style="margin-bottom:2px;">Nível de Classe (Upgrades)</label>
                     <select id="sh-level-select">
                       ${Array.from({ length: 20 }, (_, i) => i + 1)
                         .map((lvl) => `<option value="${lvl}" ${d.level === lvl ? 'selected' : ''}>Nível ${lvl}</option>`)
                         .join('')}
                     </select>
                   </div>
                   <div>
                     <label class="field-label" style="margin-bottom:2px;">NEX Paranormal (0–99%)</label>
                     <div style="display:flex;gap:4px;align-items:center;">
                       <button class="btn btn-xs" data-nex-delta="-1">-1</button>
                       <input type="number" id="sh-nex-input" min="0" max="99" value="${ch.nex}" style="width:64px;text-align:center;padding:5px;" />
                       <button class="btn btn-xs" data-nex-delta="1">+1</button>
                       <button class="btn btn-xs" data-nex-delta="5">+5%</button>
                     </div>
                   </div>
                   <div style="align-self:flex-end;display:flex;gap:6px;flex-wrap:wrap;">
                     ${d.level < 20 ? `<button class="btn btn-primary btn-sm" id="sh-advance-level">Avançar Nível ${d.level + 1}</button>` : `<span class="tag tag-accent">NÍVEL MÁX (20)</span>`}
                   </div>
                 </div>`
              : `<div class="nex-controls">
                   <div>
                     <label class="field-label" style="margin-bottom:2px;">NEX Atual</label>
                     <select id="sh-nex-select">
                       ${D.NEX_STEPS.map((n) => `<option value="${n}" ${ch.nex === n ? 'selected' : ''}>NEX ${n}%</option>`).join('')}
                     </select>
                   </div>
                   <div style="align-self:flex-end;display:flex;gap:6px;flex-wrap:wrap;">
                     ${nextNexVal !== null ? `<button class="btn btn-primary btn-sm" id="sh-advance-nex">Avançar para ${nextNexVal}%</button>` : `<span class="tag tag-accent">NEX MÁXIMO (99%)</span>`}
                   </div>
                 </div>`
        }
        <div class="sheet-sub-actions">
          <button class="btn btn-sm" id="sh-interlude" title="Ações de Interlúdio (Dormir, Relaxar, Alimentar-se)">Interlúdio</button>
          <div class="rules-popover-wrap">
            <button class="btn btn-sm ${(d.usePD || d.useAmmoCount || d.separateLevelNex) ? 'btn-accent-outline' : ''}" id="sh-rules-btn" title="Configurar Regras Opcionais">
              Regras Opcionais${(() => { const n = (d.usePD ? 1 : 0) + (d.useAmmoCount ? 1 : 0) + (d.separateLevelNex ? 1 : 0); return n ? ` (${n})` : ''; })()} ▾
            </button>
            <div class="rules-popover rules-popover-left hidden" id="sh-rules-popover">
              <div class="rules-popover-title">Regras Opcionais</div>
              <label class="rules-pop-item">
                <div>
                  <strong>Pontos de Determinação (PD)</strong>
                  <small>Substitui PE e Sanidade (SAH)</small>
                </div>
                <input type="checkbox" id="sh-pop-pd" ${d.usePD ? 'checked' : ''} />
              </label>
              <label class="rules-pop-item">
                <div>
                  <strong>Contagem de Munição</strong>
                  <small>Controla disparos por pente (OPRPG p. 62)</small>
                </div>
                <input type="checkbox" id="sh-pop-ammo" ${d.useAmmoCount ? 'checked' : ''} />
              </label>
              ${
                !d.isSurvivor
                  ? `<label class="rules-pop-item">
                       <div>
                         <strong>Nível & NEX Separados</strong>
                         <small>Progressão desacoplada (SAH p. 98)</small>
                       </div>
                       <input type="checkbox" id="sh-pop-sep-nex" ${d.separateLevelNex ? 'checked' : ''} />
                     </label>`
                  : ''
              }
            </div>
          </div>
        </div>
      </div>

      <div class="vitals-block">
        ${renderVitalRow('pv', 'PONTOS DE VIDA (PV)', pvCur, d.pvMax, 'var(--pv-color)', isMorrendo ? 'is-danger' : isMachucado ? 'is-warn' : '')}
        ${
          isMorrendo
            ? `<div class="vital-row" style="padding:8px 10px;border:1px solid rgba(239,68,68,0.45);border-radius:8px;background:rgba(239,68,68,0.08);margin-bottom:8px;">
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                   <div>
                     <strong style="color:#8f1818;font-size:12.5px;">💀 MORRENDO (0 PV) — Rodadas: ${dyingRounds}/3</strong>
                     ${dyingRounds >= 3 ? `<div style="color:#8f1818;font-size:11px;font-weight:700;">☠ Limite de 3 rodadas atingido!</div>` : ''}
                   </div>
                   <div style="display:flex;gap:4px;align-items:center;">
                     ${[1, 2, 3].map((n) => `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid #8f1818;background:${dyingRounds >= n ? '#8f1818' : 'transparent'};"></span>`).join('')}
                     <button class="btn btn-xs" data-round-counter="dyingRounds" data-delta="-1" style="margin-left:6px;">-1</button>
                     <button class="btn btn-xs btn-danger" data-round-counter="dyingRounds" data-delta="1">+1 Rodada</button>
                     <button class="btn btn-xs" data-round-counter="dyingRounds" data-delta="0" title="Zerar contador">↺</button>
                   </div>
                 </div>
               </div>`
            : ''
        }
        ${
          d.usePD
            ? renderVitalRow('pd', 'PONTOS DE DETERMINAÇÃO (PD)', pdCur, d.pdMax, 'var(--pd-color)', isEnlouquecendo ? 'is-danger' : isPerturbado ? 'is-warn' : '')
            : `${renderVitalRow('pe', 'PONTOS DE ESFORÇO (PE)', peCur, d.peMax, 'var(--pe-color)')}
               ${renderVitalRow('san', 'SANIDADE (SAN)', sanCur, d.sanMax, 'var(--san-color)', isEnlouquecendo ? 'is-danger' : isPerturbado ? 'is-warn' : '')}`
        }
        ${
          isEnlouquecendo
            ? `<div class="vital-row" style="padding:8px 10px;border:1px solid rgba(168,85,247,0.5);border-radius:8px;background:rgba(168,85,247,0.1);margin-bottom:8px;">
                 <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                   <div>
                     <strong style="color:#5b2182;font-size:12.5px;">🧠 ${d.usePD ? '0 PD' : 'ENLOUQUECENDO (0 SAN)'} — Rodadas: ${insaneRounds}/3</strong>
                     ${insaneRounds >= 3 ? `<div style="color:#5b2182;font-size:11px;font-weight:700;">🌀 Limite de 3 rodadas atingido!</div>` : ''}
                   </div>
                   <div style="display:flex;gap:4px;align-items:center;">
                     ${[1, 2, 3].map((n) => `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid #5b2182;background:${insaneRounds >= n ? '#5b2182' : 'transparent'};"></span>`).join('')}
                     <button class="btn btn-xs" data-round-counter="insaneRounds" data-delta="-1" style="margin-left:6px;">-1</button>
                     <button class="btn btn-xs btn-accent-outline" data-round-counter="insaneRounds" data-delta="1">+1 Rodada</button>
                     <button class="btn btn-xs" data-round-counter="insaneRounds" data-delta="0" title="Zerar contador">↺</button>
                   </div>
                 </div>
               </div>`
            : ''
        }
        ${(d.extraResources || [])
          .map((er) => {
            const cur = ch.extraResources && ch.extraResources[er.id] !== undefined ? ch.extraResources[er.id] : er.max;
            return renderVitalRow(`er_${er.id}`, er.name, cur, er.max, er.color);
          })
          .join('')}
        ${(() => {
          const cb = ch.customBar;
          if (!cb || !cb.enabled) {
            return `<div style="display:flex;justify-content:flex-end;margin:4px 0 8px;">
              <button class="btn btn-xs" id="sh-add-custom-bar" title="Adicionar barra extra personalizável abaixo de PV/PE/SAN">+ Barra Extra</button>
            </div>`;
          }
          const cCur = Number(cb.cur ?? 0);
          const cMax = Math.max(1, Number(cb.max ?? 10));
          const cPct = Math.min(100, Math.max(0, Math.round((cCur / cMax) * 100)));
          return `
            <div class="vital-row custom-vital-row">
              <div class="vital-top">
                <input type="text" id="custom-bar-name" class="custom-bar-name-inp" value="${esc(cb.name || 'Recurso Extra')}" placeholder="Nome da barra..." />
                <div class="vital-btns">
                  <button class="btn btn-xs" data-cbar-delta="-5">-5</button>
                  <button class="btn btn-xs" data-cbar-delta="-1">-1</button>
                  <div class="vital-numbers">
                    <input type="number" id="custom-bar-cur" value="${cCur}" min="0" title="Valor atual" />
                    <span class="muted">/</span>
                    <input type="number" id="custom-bar-max" value="${cMax}" min="1" title="Valor máximo" />
                  </div>
                  <button class="btn btn-xs" data-cbar-delta="1">+1</button>
                  <button class="btn btn-xs" data-cbar-delta="5">+5</button>
                  <button class="btn btn-xs btn-danger" id="sh-rem-custom-bar" title="Remover barra extra">✕</button>
                </div>
              </div>
              <div class="vital-bar-track" id="vital-track-custom">
                <div class="vital-bar-fill" style="width:${cPct}%;background:var(--accent);"></div>
              </div>
            </div>
          `;
        })()}

        <div class="telemetry-strip">
          <div class="telemetry-box"><span>Defesa</span><strong>${d.defense}</strong></div>
          <div class="telemetry-box"><span>Limite ${d.usePD ? 'PD' : 'PE'}/Turno</span><strong>${d.peLimit}</strong></div>
          <div class="telemetry-box"><span>DT Rituais</span><strong>${d.ritualDT}</strong></div>
          <div class="telemetry-box"><span>Deslocamento</span><strong>${d.move}m</strong></div>
          <div class="telemetry-box"><span>Carga</span><strong>${d.carryUsed} / ${d.carryMax}</strong></div>
        </div>

        <div class="resistances-box">
          <div class="resistances-head">
            <span class="field-label" style="margin:0;">RESISTÊNCIAS A DANO (RD)</span>
            <div style="display:flex;gap:5px;">
              <button class="btn btn-xs btn-danger" id="sh-apply-dmg" title="Aplicar dano descontando RD automaticamente">Sofrer Dano</button>
              <button class="btn btn-xs" id="sh-edit-rd" title="Adicionar ou remover resistências manuais">Editar</button>
            </div>
          </div>
          <div class="badges-row" style="margin-top:6px;">
            ${
              (d.resistances || []).length === 0
                ? `<span class="muted" style="font-size:11.5px;">Nenhuma resistência ativa por habilidades, itens ou condições.</span>`
                : d.resistances
                    .map((r) => `<span class="rd-tag" title="Fonte: ${esc(r.source)}">🛡 ${esc(r.type)} <strong>${r.value}</strong> <span class="muted" style="font-size:10px;">(${esc(r.source)})</span></span>`)
                    .join('')
            }
          </div>
        </div>
        <div class="badges-row" style="margin-top:8px;">
          <span class="muted" style="font-size:11px;">Proficiências:</span>
          ${(d.proficiencies || []).map((pr) => `<span class="tag" style="font-size:10.5px;">${esc(pr)}</span>`).join('')}
        </div>
      </div>
    </section>

    <div class="quick-macro-bar" id="quick-macro-bar">
      <span class="quick-macro-title">TURNO RÁPIDO</span>
      ${(ch.quickMacros || []).map((m, idx) => `
        <button type="button" class="quick-macro-chip" data-run-macro="${idx}" title="Executar ${esc(m.label)}">
          <span>${m.type === 'weapon' ? '⚔' : m.type === 'ritual' ? '✦' : '🎯'} ${esc(m.label)}</span>
        </button>
      `).join('')}
      ${(ch.quickMacros || []).length === 0 ? `<span class="muted" style="font-size:11.5px;">Fixe armas, perícias ou rituais para rolar com 1 clique</span>` : ''}
      <button type="button" class="btn btn-xs btn-accent-outline" id="sh-edit-macros" style="margin-left:auto;">Fixar Atalhos (${(ch.quickMacros || []).length}/6)</button>
    </div>

    ${(ch.activeRituals || []).length > 0 ? `
      <div class="active-rituals-bar" id="active-rituals-bar">
        <span class="quick-macro-title" style="color:#5b2182;">✦ Rituais Ativos (${ch.activeRituals.length})</span>
        ${ch.activeRituals.map((ar, idx) => {
          const elColor = D.ELEMENTS[ar.element]?.color || '#5b2182';
          const resLbl = d.usePD ? 'PD' : 'PE';
          return `
            <div class="active-ritual-chip" style="border-color:${elColor};">
              <strong style="color:${elColor};">${esc(ar.name)}</strong>
              <span class="muted">(${esc(ar.form || 'Normal')} · ${esc(ar.duration || 'Cena')})</span>
              ${ar.isSustained ? `<button type="button" class="btn btn-xs btn-accent-outline" data-sustain-ritual="${idx}" title="Pagar manutenção de 1 ${resLbl}/rodada">⚡ -1 ${resLbl}</button>` : ''}
              <button type="button" class="btn btn-xs" data-end-ritual="${idx}" title="Encerrar ritual" style="padding:1px 5px;">✕</button>
            </div>
          `;
        }).join('')}
        <button type="button" class="btn btn-xs" id="sh-clear-active-rituals" style="margin-left:auto;">Encerrar Cena</button>
      </div>
    ` : ''}

      ` : `
      <div class="paper-subpage-bar">
        <div class="paper-subpage-meta">
          <strong>${esc(ch.name)}</strong> · ${esc(d.cls.name)}${d.track ? ` (${esc(d.track.name)})` : ''} · ${d.isSurvivor ? `Estágio ${d.stage}` : `NEX ${ch.nex}%`}
        </div>
        <div class="paper-subpage-actions">
          <div class="rules-popover-wrap">
            <button class="btn btn-sm" id="sh-more-btn" title="Mais ações da ficha">⋯</button>
            <div class="rules-popover hidden" id="sh-more-popover" style="width:190px;">
              <button class="more-pop-btn" id="sh-toggle-desk">${deskAligned ? 'Modo Mesa (Folha Torta)' : 'Alinhar Folha (Reto)'}</button>
              <button class="more-pop-btn" id="sh-export-json">Exportar JSON</button>
              <button class="more-pop-btn" id="sh-print-pdf">Imprimir / PDF</button>
            </div>
          </div>
          <button class="btn btn-sm btn-accent-outline" id="sh-save-btn">Salvar</button>
          <button class="btn btn-sm" id="sh-back-lib">${state.campaignPreviewAgent && state.activeId === ch.id ? '← Voltar à Campanha' : 'Biblioteca'}</button>
        </div>
      </div>
      `}
    <div class="sheet-tabs">
      <button class="sheet-tab ${state.sheetTab === 'overview' ? 'active' : ''}" data-tab="overview">Atributos, Perícias & Combate</button>
      <button class="sheet-tab ${state.sheetTab === 'powers' ? 'active' : ''}" data-tab="powers">Habilidades, Poderes Gerais & Transcender</button>
      <button class="sheet-tab ${state.sheetTab === 'inventory' ? 'active' : ''}" data-tab="inventory">Inventário, Catálogo & Oficina</button>
      <button class="sheet-tab ${state.sheetTab === 'rituals' ? 'active' : ''}" data-tab="rituals">Rituais & Grimório</button>
      <button class="sheet-tab ${state.sheetTab === 'bio' ? 'active' : ''}" data-tab="bio">Dossiê & Notas</button>
    </div>

    <div id="sheet-tab-content"></div>
      </article>
    </div>
  `;

  container.querySelector('#sh-back-lib').onclick = () => setView(state.campaignPreviewAgent && state.activeId === ch.id ? 'campaigns' : 'library');
  container.querySelectorAll('[data-open-perm-mods]').forEach((b) => {
    b.onclick = () => openPermanentModsModal();
  });
  const interBtn = container.querySelector('#sh-interlude');
  if (interBtn) interBtn.onclick = () => openInterludeModal();
  const moreBtn = container.querySelector('#sh-more-btn');
  const morePop = container.querySelector('#sh-more-popover');
  if (moreBtn && morePop) {
    moreBtn.onclick = (e) => {
      e.stopPropagation();
      document.querySelectorAll('.rules-popover').forEach((p) => { if (p !== morePop) p.classList.add('hidden'); });
      morePop.classList.toggle('hidden');
    };
    morePop.onclick = (e) => e.stopPropagation();
  }
  const shDeskBtn = container.querySelector('#sh-toggle-desk');
  if (shDeskBtn) {
    shDeskBtn.onclick = () => {
      try {
        const next = window.localStorage.getItem('ordem_sheet_aligned') === '1' ? '0' : '1';
        window.localStorage.setItem('ordem_sheet_aligned', next);
      } catch (e) {}
      renderSheet();
    };
  }
  const shPrintBtn = container.querySelector('#sh-print-pdf');
  if (shPrintBtn) shPrintBtn.onclick = () => window.print();
  const shExpBtn = container.querySelector('#sh-export-json');
  if (shExpBtn) {
    shExpBtn.onclick = () => {
      const blob = new Blob([JSON.stringify(ch, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(ch.name || 'agente').toLowerCase().replace(/[^a-z0-9]+/g, '_')}.json`;
      a.click();
      URL.revokeObjectURL(url);
      toast('Ficha exportada em JSON!');
    };
  }
  const rdBtn = container.querySelector('#sh-edit-rd');
  if (rdBtn) rdBtn.onclick = () => openCustomResistancesModal();
  const dmgBtn = container.querySelector('#sh-apply-dmg');
  if (dmgBtn) dmgBtn.onclick = () => openApplyDamageModal();
  container.querySelector('#sh-save-btn').onclick = () => saveActiveChar(false);
  const rulesBtn = container.querySelector('#sh-rules-btn');
  const rulesPop = container.querySelector('#sh-rules-popover');
  if (rulesBtn && rulesPop) {
    rulesBtn.onclick = (e) => {
      e.stopPropagation();
      rulesPop.classList.toggle('hidden');
    };
    rulesPop.onclick = (e) => e.stopPropagation();
    if (!window._rulesPopDocBound) {
      window._rulesPopDocBound = true;
      document.addEventListener('click', () => {
        document.querySelectorAll('.rules-popover').forEach((p) => p.classList.add('hidden'));
      });
    }
  }

  const popPd = container.querySelector('#sh-pop-pd');
  if (popPd) {
    popPd.onchange = async () => {
      ch.usePD = popPd.checked;
      const newD = computeDerived(ch);
      if (ch.usePD && ch.pd === undefined) ch.pd = newD.pdMax;
      await saveActiveChar(true);
      toast(ch.usePD ? 'Regra "Jogando sem Sanidade (PD)" ativada!' : 'Regra Padrão (PE + SAN) restaurada.');
      renderSheet();
    };
  }

  const popAmmo = container.querySelector('#sh-pop-ammo');
  if (popAmmo) {
    popAmmo.onchange = async () => {
      ch.useAmmoCount = popAmmo.checked;
      if (ch.useAmmoCount) {
        const hasChuva = (ch.classPowers || []).includes('chuva_de_balas');
        for (const it of ch.inventory || []) {
          if (it.type === 'municao' && !it.ammoMax) {
            const baseM = D.AMMO_DEFAULTS?.[it.catalogId]?.max || 20;
            const bonus = hasChuva && (it.catalogId === 'balas_curtas' || it.catalogId === 'balas_longas') ? 10 : 0;
            it.ammoMax = baseM + bonus;
            it.ammoCurrent = it.ammoMax;
          }
        }
      }
      await saveActiveChar(true);
      toast(ch.useAmmoCount ? 'Contagem de Munição (OPRPG p. 62) ativada!' : 'Munição por Cena restaurada.');
      renderSheet();
    };
  }

  const popSepNex = container.querySelector('#sh-pop-sep-nex');
  if (popSepNex) {
    popSepNex.onchange = async () => {
      ch.separateLevelNex = popSepNex.checked;
      if (ch.separateLevelNex && !ch.level) {
        ch.level = ch.nex >= 99 ? 20 : Math.max(1, Math.floor((ch.nex || 5) / 5));
      }
      const newD = computeDerived(ch);
      ch.pv = Math.min(ch.pv ?? newD.pvMax, newD.pvMax);
      ch.pe = Math.min(ch.pe ?? newD.peMax, newD.peMax);
      ch.san = Math.min(ch.san ?? newD.sanMax, newD.sanMax);
      ch.pd = Math.min(ch.pd ?? newD.pdMax, newD.pdMax);
      await saveActiveChar(true);
      toast(ch.separateLevelNex ? 'Regra "Separar Nível e NEX" (SAH) ativada!' : 'NEX Unificado restaurado.');
      renderSheet();
    };
  }

  const addCustomBarBtn = container.querySelector('#sh-add-custom-bar');
  if (addCustomBarBtn) {
    addCustomBarBtn.onclick = async () => {
      ch.customBar = { enabled: true, name: 'Recurso Extra', cur: 5, max: 5 };
      await saveActiveChar(true);
      renderSheet();
    };
  }
  const remCustomBarBtn = container.querySelector('#sh-rem-custom-bar');
  if (remCustomBarBtn) {
    remCustomBarBtn.onclick = async () => {
      if (ch.customBar) ch.customBar.enabled = false;
      await saveActiveChar(true);
      renderSheet();
    };
  }
  const cBarName = container.querySelector('#custom-bar-name');
  if (cBarName) {
    cBarName.onchange = async () => {
      if (!ch.customBar) ch.customBar = { enabled: true, name: 'Recurso Extra', cur: 5, max: 5 };
      ch.customBar.name = cBarName.value.trim() || 'Recurso Extra';
      await saveActiveChar(true);
    };
  }
  const cBarCur = container.querySelector('#custom-bar-cur');
  if (cBarCur) {
    cBarCur.onchange = async () => {
      if (!ch.customBar) return;
      ch.customBar.cur = Math.max(0, Number(cBarCur.value) || 0);
      await saveActiveChar(true);
      renderSheet();
    };
  }
  const cBarMax = container.querySelector('#custom-bar-max');
  if (cBarMax) {
    cBarMax.onchange = async () => {
      if (!ch.customBar) return;
      ch.customBar.max = Math.max(1, Number(cBarMax.value) || 1);
      await saveActiveChar(true);
      renderSheet();
    };
  }
  container.querySelectorAll('[data-cbar-delta]').forEach((b) => {
    b.onclick = async () => {
      if (!ch.customBar) return;
      ch.customBar.cur = Math.max(0, Number(ch.customBar.cur ?? 0) + Number(b.dataset.cbarDelta));
      await saveActiveChar(true);
      renderSheet();
    };
  });

  const lvlSel = container.querySelector('#sh-level-select');
  if (lvlSel) {
    lvlSel.onchange = async (e) => {
      const oldLvl = d.level;
      const newLvl = Number(e.target.value);
      if (newLvl > oldLvl) {
        startNexUpgradeSession(ch, { nextLevel: newLvl });
        return;
      }
      ch.level = newLvl;
      await saveActiveChar(true);
      renderSheet();
    };
  }

  const advLvlBtn = container.querySelector('#sh-advance-level');
  if (advLvlBtn) {
    advLvlBtn.onclick = () => {
      startNexUpgradeSession(ch, { nextLevel: Math.min(20, d.level + 1) });
    };
  }

  const stSel = container.querySelector('#sh-stage-select');
  if (stSel) {
    stSel.onchange = async (e) => {
      const nextSt = Number(e.target.value);
      ch.stage = nextSt;
      const newD = computeDerived(ch);
      ch.pv = newD.pvMax;
      ch.pe = newD.peMax;
      ch.san = newD.sanMax;
      ch.pd = newD.pdMax;
      await saveActiveChar(true);
      renderSheet();
      openSurvivorStageModal(nextSt);
    };
  }

  const advStageBtn = container.querySelector('#sh-adv-stage');
  if (advStageBtn) {
    advStageBtn.onclick = async () => {
      ch.stage = Math.min(5, d.stage + 1);
      const newD = computeDerived(ch);
      ch.pv = newD.pvMax;
      ch.pe = newD.peMax;
      ch.san = newD.sanMax;
      ch.pd = newD.pdMax;
      await saveActiveChar(true);
      renderSheet();
      openSurvivorStageModal(ch.stage);
    };
  }

  const trainBtn = container.querySelector('#sh-survivor-train');
  if (trainBtn) {
    trainBtn.onclick = () => openSurvivorTransitionModal();
  }

  const nexSel = container.querySelector('#sh-nex-select');
  if (nexSel) {
    nexSel.onchange = async (e) => {
      const newNex = Number(e.target.value);
      const oldNex = ch.nex;
      if (newNex > oldNex) {
        startNexUpgradeSession(ch, { nextNex: newNex });
        return;
      }
      ch.nex = newNex;
      if (newNex === 0) ch.classId = 'mundano';
      if (syncMonstruosoAffinity(ch)) toast(`Afinidade automática de Monstruoso ativada (${D.ELEMENTS[ch.affinity]?.name})!`);
      await saveActiveChar(true);
      renderSheet();
    };
  }

  const advBtn = container.querySelector('#sh-advance-nex');
  if (advBtn) {
    advBtn.onclick = () => {
      startNexUpgradeSession(ch, { nextNex: nextNexVal });
    };
  }

  const nexInp = container.querySelector('#sh-nex-input');
  if (nexInp) {
    nexInp.onchange = async () => {
      ch.nex = Math.max(0, Math.min(99, Number(nexInp.value) || 0));
      if (syncMonstruosoAffinity(ch)) toast(`Afinidade automática de Monstruoso ativada (${D.ELEMENTS[ch.affinity]?.name})!`);
      await saveActiveChar(true);
      updateThemeForActive();
      renderSheet();
    };
  }
  container.querySelectorAll('[data-nex-delta]').forEach((b) => {
    b.onclick = async () => {
      ch.nex = Math.max(0, Math.min(99, (Number(ch.nex) || 0) + Number(b.dataset.nexDelta)));
      if (syncMonstruosoAffinity(ch)) toast(`Afinidade automática de Monstruoso ativada (${D.ELEMENTS[ch.affinity]?.name})!`);
      await saveActiveChar(true);
      updateThemeForActive();
      renderSheet();
    };
  });

  ['pv', 'pe', 'san', 'pd'].forEach((key) => {
    const inp = container.querySelector(`#vital-input-${key}`);
    if (inp) {
      inp.onchange = async () => {
        ch[key] = Math.max(0, Number(inp.value) || 0);
        if (key === 'pv' && ch.pv > 0) ch.dyingRounds = 0;
        if ((key === 'san' || key === 'pd') && ch[key] > 0) ch.insaneRounds = 0;
        await saveActiveChar(true);
        renderSheet();
      };
    }
    container.querySelectorAll(`[data-vital-delta="${key}"]`).forEach((b) => {
      b.onclick = async () => {
        const delta = Number(b.dataset.delta);
        const maxVal = key === 'pv' ? d.pvMax : key === 'pe' ? d.peMax : key === 'pd' ? d.pdMax : d.sanMax;
        ch[key] = Math.max(0, (ch[key] ?? maxVal) + delta);
        if (key === 'pv' && ch.pv > 0) ch.dyingRounds = 0;
        if ((key === 'san' || key === 'pd') && ch[key] > 0) ch.insaneRounds = 0;
        await saveActiveChar(true);
        renderSheet();
        const trk = document.getElementById(`vital-track-${key}`);
        if (trk) {
          trk.classList.add(delta < 0 ? 'flash-hit' : 'flash-spend');
          setTimeout(() => trk.classList.remove('flash-hit', 'flash-spend'), 400);
        }
      };
    });
  });

  container.querySelectorAll('[data-round-counter]').forEach((b) => {
    b.onclick = async () => {
      const field = b.dataset.roundCounter;
      const delta = Number(b.dataset.delta);
      if (delta === 0) ch[field] = 0;
      else ch[field] = Math.max(0, Math.min(3, (Number(ch[field]) || 0) + delta));
      await saveActiveChar(true);
      renderSheet();
    };
  });

  (d.extraResources || []).forEach((er) => {
    const key = `er_${er.id}`;
    const inp = container.querySelector(`#vital-input-${key}`);
    if (inp) {
      inp.onchange = async () => {
        if (!ch.extraResources) ch.extraResources = {};
        ch.extraResources[er.id] = Math.max(0, Number(inp.value) || 0);
        await saveActiveChar(true);
        renderSheet();
      };
    }
    container.querySelectorAll(`[data-vital-delta="${key}"]`).forEach((b) => {
      b.onclick = async () => {
        if (!ch.extraResources) ch.extraResources = {};
        const cur = ch.extraResources[er.id] ?? er.max;
        ch.extraResources[er.id] = Math.max(0, cur + Number(b.dataset.delta));
        await saveActiveChar(true);
        renderSheet();
      };
    });
  });

  const turnCondBtn = container.querySelector('#sh-roll-turn-conds');
  if (turnCondBtn) turnCondBtn.onclick = () => rollTurnConditions(ch);
  const editMacrosBtn = container.querySelector('#sh-edit-macros');
  if (editMacrosBtn) editMacrosBtn.onclick = () => openQuickMacroPickerModal(ch);
  container.querySelectorAll('[data-run-macro]').forEach((mb) => {
    mb.onclick = () => {
      const m = (ch.quickMacros || [])[Number(mb.dataset.runMacro)];
      if (m) executeQuickMacro(ch, m);
    };
  });

  container.querySelectorAll('[data-sustain-ritual]').forEach((b) => {
    b.onclick = async () => {
      const ar = (ch.activeRituals || [])[Number(b.dataset.sustainRitual)];
      if (!ar) return;
      const poolKey = d.usePD ? 'pd' : 'pe';
      const maxV = d.usePD ? d.pdMax : d.peMax;
      const curV = ch[poolKey] ?? maxV;
      if (curV < 1) {
        toast(`${poolKey.toUpperCase()} insuficiente para manter "${ar.name}".`);
        return;
      }
      ch[poolKey] = curV - 1;
      await saveActiveChar(true);
      renderSheet();
      const trk = document.getElementById(`vital-track-${poolKey}`);
      if (trk) {
        trk.classList.add('flash-spend');
        setTimeout(() => trk.classList.remove('flash-spend'), 400);
      }
      toast(`Mantido "${ar.name}" (-1 ${poolKey.toUpperCase()}).`);
    };
  });
  container.querySelectorAll('[data-end-ritual]').forEach((b) => {
    b.onclick = async () => {
      const idx = Number(b.dataset.endRitual);
      if (!Array.isArray(ch.activeRituals)) return;
      const removed = ch.activeRituals.splice(idx, 1)[0];
      await saveActiveChar(true);
      renderSheet();
      if (removed) toast(`Ritual "${removed.name}" encerrado.`);
    };
  });
  const clearArBtn = container.querySelector('#sh-clear-active-rituals');
  if (clearArBtn) {
    clearArBtn.onclick = async () => {
      ch.activeRituals = [];
      await saveActiveChar(true);
      renderSheet();
      toast('Todos os rituais ativos da cena foram encerrados.');
    };
  }

  container.querySelectorAll('[data-tab]').forEach((t) => {
    t.onclick = () => {
      state.sheetTab = t.dataset.tab;
      renderSheet();
    };
  });

  const tabContent = container.querySelector('#sheet-tab-content');
  if (state.sheetTab === 'overview') renderOverviewTab(tabContent, ch, d);
  else if (state.sheetTab === 'powers') renderPowersTab(tabContent, ch, d);
  else if (state.sheetTab === 'inventory') renderInventoryTab(tabContent, ch, d);
  else if (state.sheetTab === 'rituals') renderRitualsTab(tabContent, ch, d);
  else if (state.sheetTab === 'bio') renderBioTab(tabContent, ch);
}


export function executeQuickMacro(ch, macro) {
  if (!ch || !macro) return;
  const d = computeDerived(ch);
  if (macro.type === 'skill') {
    const p = D.PERICIAS.find((x) => x.id === macro.id);
    if (!p) return;
    const st = ch.skills[p.id] || { tier: 0, other: 0 };
    const loadPen = p.carga && (d.overburdened || d.overMaxCarry) ? -5 : 0;
    const equipBonus = getEquipSkillBonus(ch, p.id);
    const bonus = Number(st.tier || 0) + Number(st.other || 0) + equipBonus + loadPen;
    rollOrdemDice(ch.attrs[p.attr.toLowerCase()], bonus, p.name, p.onlyTrained && st.tier === 0 ? 'Aviso: perícia exige treinamento' : '', 20, { attrKey: p.attr.toLowerCase(), skillId: p.id, isAttack: false, rollType: 'pericia' });
    return;
  }
  if (macro.type === 'ritual') {
    openCastRitualModal(macro.id, macro.extra || '');
    return;
  }
  if (macro.type === 'weapon') {
    const w = (ch.inventory || []).find((x) => x.uid === macro.id);
    if (!w) {
      toast('Arma não encontrada no inventário.');
      return;
    }
    const prof = getWeaponCombatProfile(w, ch);
    const skillId = prof.isRanged ? 'pontaria' : 'luta';
    const attrKey = prof.isRanged ? 'agi' : 'for';
    const st = ch.skills[skillId] || { tier: 0, other: 0 };
    const modAtk = (w.mods || []).includes('certeira') ? 2 : 0;
    const maldAtk = (w.maldicoes || []).includes('energetica') ? 5 : 0;
    const bonus = Number(st.tier || 0) + Number(st.other || 0) + getEquipSkillBonus(ch, skillId) + modAtk + maldAtk;
    const attrVal = ch.attrs[attrKey] ?? 1;
    rollOrdemDice(attrVal + (prof.attackDiceDelta || 0), bonus, `Ataque: ${w.name}`, `Margem de Crítico: ${prof.critMin}+`, prof.critMin, { attrKey, skillId, isAttack: true, isMeleeAttack: attrKey === 'for', rollType: 'ataque' });
  }
}


export function openQuickMacroPickerModal(ch) {
  const modal = document.getElementById('modal-picker');
  const body = document.getElementById('modal-picker-body');
  if (!modal || !body || !ch) return;
  if (!Array.isArray(ch.quickMacros)) ch.quickMacros = [];

  const weapons = (ch.inventory || []).filter((i) => i.type === 'arma');
  const learnedRituals = (ch.rituals || []).map((id) => D.RITUAIS.find((r) => r.id === id)).filter(Boolean);

  const isPinned = (type, id, extra = '') => ch.quickMacros.some((m) => m.type === type && m.id === id && (m.extra || '') === (extra || ''));
  const togglePin = async (type, id, label, extra = '') => {
    const idx = ch.quickMacros.findIndex((m) => m.type === type && m.id === id && (m.extra || '') === (extra || ''));
    if (idx >= 0) {
      ch.quickMacros.splice(idx, 1);
    } else {
      if (ch.quickMacros.length >= 6) {
        toast('Limite de 6 atalhos no Turno Rápido atingido.');
        return;
      }
      ch.quickMacros.push({ type, id, label, extra });
    }
    await saveActiveChar(true);
    renderSheet();
    openQuickMacroPickerModal(ch);
  };

  const ritualItems = [];
  learnedRituals.forEach((r) => {
    if (r.element === 'variavel') {
      const els = getRitualElementsList(r, ch);
      if (els.length) {
        els.forEach((el) => ritualItems.push({ id: r.id, extra: el, label: `${r.name} (${D.ELEMENTS[el]?.name || el})` }));
      } else {
        ritualItems.push({ id: r.id, extra: '', label: r.name });
      }
    } else {
      ritualItems.push({ id: r.id, extra: '', label: r.name });
    }
  });

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2>★ Turno Rápido — Fixar Atalhos (${ch.quickMacros.length}/6)</h2>
        <div class="muted" style="font-size:12px;">Escolha até 6 ataques, perícias ou rituais para rolar com 1 clique no topo da ficha.</div>
      </div>
      <button class="btn btn-sm" id="qm-close">✕</button>
    </div>
    <div style="display:grid;gap:14px;max-height:62vh;overflow-y:auto;padding-right:4px;">
      <div>
        <h4 style="margin:0 0 8px;font-size:12px;text-transform:uppercase;color:var(--accent);">⚔ Armas do Inventário</h4>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${weapons.length ? weapons.map((w) => {
            const p = isPinned('weapon', w.uid);
            return `<button type="button" class="btn btn-xs ${p ? 'btn-primary' : ''}" data-qm-type="weapon" data-qm-id="${esc(w.uid)}" data-qm-label="${esc(w.name)}">${p ? '★' : '☆'} ${esc(w.name)}</button>`;
          }).join('') : `<span class="muted" style="font-size:12px;">Nenhuma arma no inventário.</span>`}
        </div>
      </div>
      <div>
        <h4 style="margin:0 0 8px;font-size:12px;text-transform:uppercase;color:var(--accent);">✦ Rituais Aprendidos</h4>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${ritualItems.length ? ritualItems.map((ri) => {
            const p = isPinned('ritual', ri.id, ri.extra);
            return `<button type="button" class="btn btn-xs ${p ? 'btn-primary' : ''}" data-qm-type="ritual" data-qm-id="${esc(ri.id)}" data-qm-extra="${esc(ri.extra)}" data-qm-label="${esc(ri.label)}">${p ? '★' : '☆'} ${esc(ri.label)}</button>`;
          }).join('') : `<span class="muted" style="font-size:12px;">Nenhum ritual aprendido.</span>`}
        </div>
      </div>
      <div>
        <h4 style="margin:0 0 8px;font-size:12px;text-transform:uppercase;color:var(--accent);">🎯 Perícias</h4>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${D.PERICIAS.map((sk) => {
            const p = isPinned('skill', sk.id);
            const trained = (ch.skills?.[sk.id]?.tier || 0) > 0;
            return `<button type="button" class="btn btn-xs ${p ? 'btn-primary' : trained ? 'btn-accent-outline' : ''}" data-qm-type="skill" data-qm-id="${esc(sk.id)}" data-qm-label="${esc(sk.name)}">${p ? '★' : '☆'} ${esc(sk.name)}</button>`;
          }).join('')}
        </div>
      </div>
    </div>
  `;

  modal.classList.add('open');
  body.querySelector('#qm-close').onclick = () => modal.classList.remove('open');
  body.querySelectorAll('[data-qm-type]').forEach((b) => {
    b.onclick = () => togglePin(b.dataset.qmType, b.dataset.qmId, b.dataset.qmLabel, b.dataset.qmExtra || '');
  });
}


export function renderVitalRow(key, label, cur, max, color, statusClass = '') {
  const pct = Math.min(100, Math.max(0, Math.round((cur / Math.max(1, max)) * 100)));
  return `
    <div class="vital-row ${statusClass}">
      <div class="vital-top">
        <span class="vital-label" style="color:${color}">
          ${label}
          ${['pv', 'pe', 'san', 'pd'].includes(key) ? `<button class="vital-gear-btn" data-open-perm-mods="1" title="Ajustar máximo permanente">⚙</button>` : ''}
        </span>
        <div class="vital-btns">
          <button class="btn btn-xs" data-vital-delta="${key}" data-delta="-5">-5</button>
          <button class="btn btn-xs" data-vital-delta="${key}" data-delta="-1">-1</button>
          <div class="vital-numbers">
            <input type="number" id="vital-input-${key}" value="${cur}" min="0" />
            <span class="muted">/ ${max}</span>
          </div>
          <button class="btn btn-xs" data-vital-delta="${key}" data-delta="1">+1</button>
          <button class="btn btn-xs" data-vital-delta="${key}" data-delta="5">+5</button>
        </div>
      </div>
      <div class="vital-bar-track" id="vital-track-${key}">
        <div class="vital-bar-fill" style="width:${pct}%;background:${color};"></div>
      </div>
    </div>
  `;
}


export function openSurvivorStageModal(stage) {
  const ch = getActiveChar();
  if (!ch) return;
  const d = computeDerived(ch);
  const modal = document.getElementById('modal-nex-upgrade');
  const body = document.getElementById('modal-nex-upgrade-body');
  if (modal.querySelector('.modal-dialog')) modal.querySelector('.modal-dialog').style.maxWidth = '880px';

  const tracks = D.CLASSES.sobrevivente.tracks;

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2>⚡ Sobrevivente — Estágio ${stage}</h2>
        <div class="mono muted" style="font-size:12px;">PV Máx: ${d.pvMax} · ${d.usePD ? `PD Máx: ${d.pdMax}` : `PE Máx: ${d.peMax} · SAN Máx: ${d.sanMax}`}</div>
      </div>
      <button class="btn btn-sm" id="sv-close">✕</button>
    </div>

    ${
      stage === 2
        ? `<div style="margin-bottom:14px;">
             <h3 style="margin:0 0 6px;font-size:14px;">Escolha sua Trilha de Sobrevivente (Estágio 2)</h3>
             <div class="upgrade-cards-grid">
               ${tracks
                 .map(
                   (t) => `
                 <div class="upgrade-choice-card ${ch.trackId === t.id ? 'selected' : ''}" data-sv-track="${t.id}">
                   <strong>${esc(t.name)}</strong>
                   <span class="muted" style="font-size:12px;">${esc(t.abilities['2']?.desc || '')}</span>
                 </div>
               `
                 )
                 .join('')}
             </div>
           </div>`
        : ''
    }

    ${
      stage === 3
        ? `<div style="margin-bottom:14px;">
             <h3 style="margin:0 0 8px;font-size:14px;">📈 Aumento de Atributo (+1 até máx. 3)</h3>
             <div class="attr-upgrade-grid">
               ${[
                 { k: 'agi', name: 'Agilidade', hint: 'Esquiva, Pontaria, Iniciativa' },
                 { k: 'for', name: 'Força', hint: 'Luta, Carga, Dano CaC' },
                 { k: 'int', name: 'Intelecto', hint: 'Perícias, Investigação' },
                 { k: 'pre', name: 'Presença', hint: 'Vontade, PE/PD' },
                 { k: 'vig', name: 'Vigor', hint: 'PV Máx, Fortitude' }
               ]
                 .map(
                   (a) => `
                 <button class="attr-upgrade-card" data-sv-attr="${a.k}" ${ch.attrs[a.k] >= 3 ? 'disabled' : ''}>
                   <div class="attr-up-head">
                     <span class="attr-up-name">${a.name}</span>
                     <span class="tag">${a.k.toUpperCase()}</span>
                   </div>
                   <div class="attr-up-val">
                     <span>${ch.attrs[a.k]}</span>
                     <span class="muted">→</span>
                     <strong style="color:var(--accent);">${Math.min(3, ch.attrs[a.k] + 1)}</strong>
                     ${ch.attrs[a.k] < 3 ? `<span class="tag tag-accent" style="margin-left:auto;">+1</span>` : `<span class="tag" style="margin-left:auto;">Máx</span>`}
                   </div>
                   <div class="muted" style="font-size:11px;">${a.hint}</div>
                 </button>
               `
                 )
                 .join('')}
             </div>
           </div>`
        : ''
    }

    ${
      stage === 4 && d.track
        ? `<div class="ability-card" style="--el-color:var(--accent);">
             <h4>${esc(d.track.abilities['4']?.name || 'Habilidade Estágio 4')}</h4>
             <p>${esc(d.track.abilities['4']?.desc || '')}</p>
           </div>`
        : ''
    }

    ${
      stage === 5
        ? `<div class="ability-card" style="--el-color:var(--accent);">
             <h4>Cicatrizado (Estágio 5)</h4>
             <p>Você sobreviveu a horrores. 1x/sessão sacrifique 1 PV permanente para ignorar dano mental/PE ou 1 PE permanente para reduzir dano físico à metade.</p>
           </div>`
        : ''
    }

    <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;gap:8px;flex-wrap:wrap;">
      <button class="btn btn-accent-outline" id="sv-open-transition">🌟 Mudar para Combatente / Especialista / Ocultista</button>
      <button class="btn btn-primary" id="sv-done">Concluir</button>
    </div>
  `;
  modal.classList.add('open');
  const close = () => {
    modal.classList.remove('open');
    renderSheet();
  };
  body.querySelector('#sv-close').onclick = close;
  body.querySelector('#sv-done').onclick = close;
  body.querySelector('#sv-open-transition').onclick = () => openSurvivorTransitionModal();

  body.querySelectorAll('[data-sv-track]').forEach((card) => {
    card.onclick = async () => {
      ch.trackId = card.dataset.svTrack;
      const newD = computeDerived(ch);
      ch.pv = newD.pvMax;
      await saveActiveChar(true);
      openSurvivorStageModal(stage);
    };
  });

  body.querySelectorAll('[data-sv-attr]').forEach((btn) => {
    btn.onclick = async () => {
      const k = btn.dataset.svAttr;
      if (ch.attrs[k] < 3) {
        ch.attrs[k] += 1;
        const newD = computeDerived(ch);
        ch.pv = newD.pvMax;
        ch.pe = newD.peMax;
        ch.pd = newD.pdMax;
        await saveActiveChar(true);
        openSurvivorStageModal(stage);
      }
    };
  });
}


export function openSurvivorTransitionModal() {
  const ch = getActiveChar();
  if (!ch) return;
  const modal = document.getElementById('modal-nex-upgrade');
  const body = document.getElementById('modal-nex-upgrade-body');
  if (modal.querySelector('.modal-dialog')) modal.querySelector('.modal-dialog').style.maxWidth = '880px';

  body.innerHTML = `
    <div class="modal-header">
      <h2>🌟 Treinamento Especial — Evoluir Sobrevivente para Classe</h2>
      <button class="btn btn-sm" id="tr-close">✕</button>
    </div>
    <p class="muted" style="font-size:13px;">
      Conforme a regra de <strong>Treinamento Especial</strong> (<em>Sobrevivendo ao Horror</em>, p. 33), você mantém todas as habilidades já recebidas como Sobrevivente e passa a evoluir como um agente de <strong>NEX 5%</strong> na classe escolhida:
    </p>
    <div class="upgrade-cards-grid">
      <div class="upgrade-choice-card" data-tr-class="combatente">
        <strong>Combatente (NEX 5%)</strong>
        <span class="muted" style="font-size:12px;">+8 PV, perícias Luta/Pontaria + Fortitude/Reflexos, Armas Táticas, Proteções Leves e <strong>Ataque Especial</strong>.</span>
        <button class="btn btn-xs btn-primary" style="margin-top:auto;">Tornar-se Combatente</button>
      </div>
      <div class="upgrade-choice-card" data-tr-class="especialista">
        <strong>Especialista (NEX 5%)</strong>
        <span class="muted" style="font-size:12px;">+4 PV, +1 PE/PD, +4 SAN, +6 perícias à escolha, Proteções Leves e <strong>Eclético & Perito</strong>.</span>
        <button class="btn btn-xs btn-primary" style="margin-top:auto;">Tornar-se Especialista</button>
      </div>
      <div class="upgrade-choice-card" data-tr-class="ocultista">
        <strong>Ocultista (NEX 5%)</strong>
        <span class="muted" style="font-size:12px;">+2 PE/PD, +8 SAN, Ocultismo + Vontade + 2 perícias e <strong>Escolhido pelo Outro Lado</strong> (3 rituais + 1 se Esotérico 4).</span>
        <button class="btn btn-xs btn-primary" style="margin-top:auto;">Tornar-se Ocultista</button>
      </div>
    </div>
  `;
  modal.classList.add('open');
  body.querySelector('#tr-close').onclick = () => modal.classList.remove('open');

  body.querySelectorAll('[data-tr-class]').forEach((card) => {
    card.onclick = async () => {
      const targetCls = card.dataset.trClass;
      const fromStage = ch.stage || 1;
      const fromTrack = ch.trackId || '';

      if (targetCls === 'ocultista') {
        const ritCount = (fromTrack === 'esoterico' && fromStage >= 4) ? 4 : 3;
        startNexUpgradeSession(ch, {
          nextNex: 5,
          ritualGainCount: ritCount,
          mutateDraft: (draft) => {
            draft.survivorHistory = { fromStage, fromTrack };
            draft.classId = 'ocultista';
            draft.trackId = '';
            draft.nex = 5;
            draft.survivorTransition = { pvBonus: 0, peBonus: 2, sanBonus: 8 };
            if (!draft.skills) draft.skills = {};
            if (!draft.skills.ocultismo) draft.skills.ocultismo = { tier: 0, other: 0 };
            if (!draft.skills.vontade) draft.skills.vontade = { tier: 0, other: 0 };
            draft.skills.ocultismo.tier = Math.max(5, draft.skills.ocultismo.tier || 0);
            draft.skills.vontade.tier = Math.max(5, draft.skills.vontade.tier || 0);
          }
        });
        return;
      }

      ch.survivorHistory = { fromStage, fromTrack };
      ch.classId = targetCls;
      ch.trackId = '';
      ch.nex = 5;

      if (targetCls === 'combatente') {
        ch.survivorTransition = { pvBonus: 8, peBonus: 0, sanBonus: 0 };
        ch.skills.luta.tier = Math.max(5, ch.skills.luta.tier || 0);
        ch.skills.fortitude.tier = Math.max(5, ch.skills.fortitude.tier || 0);
      } else if (targetCls === 'especialista') {
        ch.survivorTransition = { pvBonus: 4, peBonus: 1, sanBonus: 4 };
      }

      const newD = computeDerived(ch);
      ch.pv = newD.pvMax;
      ch.pe = newD.peMax;
      ch.san = newD.sanMax;
      ch.pd = newD.pdMax;
      await saveActiveChar(true);
      modal.classList.remove('open');
      toast(`${ch.name} agora é ${D.CLASSES[targetCls].name} (NEX 5%)!`);
      renderSheet();
    };
  });
}


export function openApplyDamageModal() {
  const ch = getActiveChar();
  if (!ch) return;
  const d = computeDerived(ch);
  const modal = document.getElementById('modal-interlude');
  const body = document.getElementById('modal-interlude-body');
  const dmgTypes = ['Balístico', 'Corte', 'Impacto', 'Perfuração', 'Fogo', 'Frio', 'Eletricidade', 'Químico', 'Sangue', 'Morte', 'Conhecimento', 'Energia', 'Medo', 'Mental'];

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2 style="margin:0;font-size:17px;">🩸 Aplicar Dano (com RD Automática)</h2>
        <p class="muted" style="font-size:12px;margin:4px 0 0;">Informe o dano bruto e o tipo; sua RD ativa será subtraída automaticamente.</p>
      </div>
      <button class="btn btn-sm" id="ad-close">✕</button>
    </div>
    <div style="display:grid;gap:10px;margin-top:10px;">
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
        <div>
          <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Dano Bruto</label>
          <input type="number" id="ad-amount" min="0" value="10" />
        </div>
        <div>
          <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Tipo de Dano</label>
          <select id="ad-type">${dmgTypes.map((t) => `<option value="${t}">${t}</option>`).join('')}</select>
        </div>
      </div>
      <div>
        <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Aplicar em</label>
        <select id="ad-target">
          <option value="pv">Pontos de Vida (PV)</option>
          <option value="${d.usePD ? 'pd' : 'san'}">${d.usePD ? 'Pontos de Determinação (PD)' : 'Sanidade (SAN)'}</option>
        </select>
      </div>
      <div id="ad-preview" class="ability-card" style="margin:0;font-size:12.5px;"></div>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn btn-sm" id="ad-cancel">Cancelar</button>
        <button class="btn btn-sm btn-danger" id="ad-apply">Aplicar Dano</button>
      </div>
    </div>
  `;

  const amtInp = body.querySelector('#ad-amount');
  const typeSel = body.querySelector('#ad-type');
  const tgtSel = body.querySelector('#ad-target');
  const prevEl = body.querySelector('#ad-preview');

  const massiveThreshold = Math.max(1, Math.floor(d.pvMax / 2));

  const updatePrev = () => {
    const raw = Math.max(0, Number(amtInp.value) || 0);
    const rd = getMatchingRdValue(d.resistances, typeSel.value);
    const fin = Math.max(0, raw - rd);
    const curPv = ch.pv ?? d.pvMax;
    const isMassive = tgtSel.value === 'pv' && fin >= massiveThreshold && (curPv - fin) > 0;
    prevEl.innerHTML = `Dano bruto: <strong>${raw}</strong> · RD (${esc(typeSel.value)}): <strong>${rd}</strong> → <strong style="color:#8f1818;">Dano Final: ${fin}</strong>` +
      (isMassive ? `<div style="margin-top:6px;color:#8f1818;font-size:12px;font-weight:600;">⚠ DANO MASSIVO (≥ ${massiveThreshold} PV)! Exige Fortitude DT 15 ou cai a 0 PV (Morrendo).</div>` : '');
    return fin;
  };
  typeSel.onchange = () => {
    if (typeSel.value === 'Mental') tgtSel.value = d.usePD ? 'pd' : 'san';
    else tgtSel.value = 'pv';
    updatePrev();
  };
  tgtSel.onchange = updatePrev;
  amtInp.oninput = updatePrev;
  updatePrev();

  modal.classList.add('open');
  const closeAd = () => modal.classList.remove('open');
  body.querySelector('#ad-close').onclick = closeAd;
  body.querySelector('#ad-cancel').onclick = closeAd;
  body.querySelector('#ad-apply').onclick = async () => {
    const fin = updatePrev();
    const tgt = tgtSel.value;
    const maxV = tgt === 'pv' ? d.pvMax : tgt === 'pd' ? d.pdMax : d.sanMax;
    const curV = ch[tgt] ?? maxV;
    ch[tgt] = Math.max(0, curV - fin);
    await saveActiveChar(true);

    const triggeredMassive = tgt === 'pv' && fin >= massiveThreshold && ch.pv > 0;
    if (!triggeredMassive) {
      closeAd();
      toast(`Sofreu ${fin} de dano (${typeSel.value}) em ${tgt.toUpperCase()}.`);
      renderSheet();
      return;
    }

    // Etapa de Teste de Dano Massivo (Fortitude DT 15)
    const fortSt = ch.skills?.fortitude || { tier: 0, other: 0 };
    const fortBonus = Number(fortSt.tier || 0) + Number(fortSt.other || 0) + getEquipSkillBonus(ch, 'fortitude');
    const vigVal = ch.attrs?.vig ?? 1;
    body.innerHTML = `
      <div class="modal-header">
        <div>
          <h2 style="margin:0;font-size:17px;color:#8f1818;">⚠ Dano Massivo (${fin} PV ≥ ${massiveThreshold})</h2>
          <p class="muted" style="font-size:12px;margin:4px 0 0;">Regra OPRPG: faça um teste de <strong>Fortitude DT 15</strong>. Se falhar, cai inconsciente e Morrendo (0 PV).</p>
        </div>
        <button class="btn btn-sm" id="dm-close">✕</button>
      </div>
      <div style="display:grid;gap:10px;margin-top:12px;">
        <div id="dm-roll-res" class="ability-card" style="margin:0;font-size:12.5px;">
          Vigor: <strong>${vigVal}</strong> · Bônus de Fortitude: <strong>+${fortBonus}</strong> · <strong>DT 15</strong>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end;">
          <button class="btn btn-sm btn-accent-outline" id="dm-roll">🎲 Rolar Fortitude (+${fortBonus})</button>
          <button class="btn btn-sm" id="dm-pass">✓ Passou (Manter ${ch.pv} PV)</button>
          <button class="btn btn-sm btn-danger" id="dm-fail">💀 Falhou (0 PV + Morrendo)</button>
        </div>
      </div>
    `;
    body.querySelector('#dm-close').onclick = () => { closeAd(); renderSheet(); };
    body.querySelector('#dm-pass').onclick = () => {
      closeAd();
      toast(`Resistiu ao Dano Massivo! PV atual: ${ch.pv}/${d.pvMax}.`);
      renderSheet();
    };
    body.querySelector('#dm-fail').onclick = async () => {
      ch.pv = 0;
      if (!ch.conditions) ch.conditions = [];
      if (!ch.conditions.includes('inconsciente')) ch.conditions.push('inconsciente');
      await saveActiveChar(true);
      closeAd();
      toast(`${ch.name} falhou no Dano Massivo e caiu Morrendo (0 PV)!`);
      renderSheet();
    };
    body.querySelector('#dm-roll').onclick = () => {
      rollOrdemDice(vigVal, fortBonus, 'Fortitude (Dano Massivo)', 'DT 15 — Falha cai a 0 PV');
      const last = state.rollLog[0];
      if (last) {
        const ok = last.total >= 15;
        body.querySelector('#dm-roll-res').innerHTML = `Resultado: <strong>${last.total}</strong> (${esc(last.formula)} → [${last.rolls.join(', ')}]) · <strong style="color:${ok ? 'var(--success)' : '#8f1818'};">${ok ? 'PASSOU (DT 15)!' : 'FALHOU (DT 15)! Clique em "Falhou" para cair a 0 PV.'}</strong>`;
      }
    };
  };
}


export function openInterludeModal() {
  const ch = getActiveChar();
  if (!ch) return;
  const d = computeDerived(ch);
  const modal = document.getElementById('modal-interlude');
  const body = document.getElementById('modal-interlude-body');
  const baseRec = d.isSurvivor ? (d.stage || 1) : Math.max(1, Math.floor((d.effNex || 5) / 5));

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2 style="margin:0;font-size:17px;">🌙 Ações de Interlúdio</h2>
        <p class="muted" style="font-size:12px;margin:4px 0 0;">Recuperação base do agente: <strong>${baseRec}</strong> (${d.isSurvivor ? `Estágio ${d.stage}` : `NEX ${d.effNex}% / 5`}).</p>
      </div>
      <button class="btn btn-sm" id="int-close">✕</button>
    </div>

    <div style="display:grid;gap:10px;margin-top:10px;">
      <div class="ability-card">
        <div class="ability-card-head">
          <h4>🛏 Dormir (Recupera PV e ${d.usePD ? 'PD' : 'PE'})</h4>
        </div>
        <p class="muted" style="font-size:12px;margin:4px 0 8px;">Escolha a condição do descanso:</p>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          <button class="btn btn-xs" data-int-sleep="0.5">Precária (0.5× → +${Math.max(1, Math.floor(baseRec * 0.5))})</button>
          <button class="btn btn-xs btn-accent-outline" data-int-sleep="1">Normal (1× → +${baseRec})</button>
          <button class="btn btn-xs btn-accent-outline" data-int-sleep="2">Confortável (2× → +${baseRec * 2})</button>
          <button class="btn btn-xs btn-primary" data-int-sleep="3">Luxuosa (3× → +${baseRec * 3})</button>
        </div>
      </div>

      <div class="ability-card">
        <div class="ability-card-head">
          <h4>☕ Relaxar (Recupera ${d.usePD ? 'PD' : 'Sanidade'})</h4>
          <button class="btn btn-xs btn-accent-outline" id="int-relax">Recuperar +${baseRec} ${d.usePD ? 'PD' : 'SAN'}</button>
        </div>
        <p class="muted" style="font-size:12px;margin:0;">Descanso mental em interlúdio; reduz estresse e recupera ${d.usePD ? 'Determinação' : 'Sanidade'}.</p>
      </div>

      <div class="ability-card">
        <div class="ability-card-head">
          <h4>🍲 Alimentar-se</h4>
          <div style="display:flex;gap:6px;">
            <button class="btn btn-xs" id="int-eat-pv">+1d6 PV</button>
            <button class="btn btn-xs" id="int-eat-pe">+1d6 ${d.usePD ? 'PD' : 'PE'}</button>
          </div>
        </div>
        <p class="muted" style="font-size:12px;margin:0;">Refeição nutritiva durante a cena de interlúdio.</p>
      </div>
    </div>
  `;

  modal.classList.add('open');
  const closeInt = () => modal.classList.remove('open');
  body.querySelector('#int-close').onclick = closeInt;

  body.querySelectorAll('[data-int-sleep]').forEach((b) => {
    b.onclick = async () => {
      const mult = Number(b.dataset.intSleep) || 1;
      const rec = Math.max(1, Math.floor(baseRec * mult));
      ch.pv = Math.min(d.pvMax, (ch.pv ?? d.pvMax) + rec);
      if (ch.pv > 0) ch.dyingRounds = 0;
      if (d.usePD) {
        ch.pd = Math.min(d.pdMax, (ch.pd ?? d.pdMax) + rec);
        if (ch.pd > 0) ch.insaneRounds = 0;
      } else {
        ch.pe = Math.min(d.peMax, (ch.pe ?? d.peMax) + rec);
      }
      await saveActiveChar(true);
      closeInt();
      toast(`Dormiu: +${rec} PV e +${rec} ${d.usePD ? 'PD' : 'PE'}!`);
      renderSheet();
    };
  });

  body.querySelector('#int-relax').onclick = async () => {
    if (d.usePD) {
      ch.pd = Math.min(d.pdMax, (ch.pd ?? d.pdMax) + baseRec);
      if (ch.pd > 0) ch.insaneRounds = 0;
    } else {
      ch.san = Math.min(d.sanMax, (ch.san ?? d.sanMax) + baseRec);
      if (ch.san > 0) ch.insaneRounds = 0;
    }
    await saveActiveChar(true);
    closeInt();
    toast(`Relaxou: +${baseRec} ${d.usePD ? 'PD' : 'SAN'}!`);
    renderSheet();
  };

  const eatRoll = async (targetKey, label) => {
    const r = Math.floor(Math.random() * 6) + 1;
    const maxV = targetKey === 'pv' ? d.pvMax : targetKey === 'pd' ? d.pdMax : d.peMax;
    ch[targetKey] = Math.min(maxV, (ch[targetKey] ?? maxV) + r);
    if (targetKey === 'pv' && ch.pv > 0) ch.dyingRounds = 0;
    if (targetKey === 'pd' && ch.pd > 0) ch.insaneRounds = 0;
    await saveActiveChar(true);
    closeInt();
    toast(`Alimentou-se: +${r} ${label} (1d6)!`);
    renderSheet();
  };
  body.querySelector('#int-eat-pv').onclick = () => eatRoll('pv', 'PV');
  body.querySelector('#int-eat-pe').onclick = () => eatRoll(d.usePD ? 'pd' : 'pe', d.usePD ? 'PD' : 'PE');
}

// =========================================================================
// ABA 1: ATRIBUTOS, PERÍCIAS & COMBATE


export function openCustomResistancesModal() {
  const ch = getActiveChar();
  if (!ch) return;
  if (!ch.customResistances) ch.customResistances = [];
  const modal = document.getElementById('modal-confirm');
  const body = document.getElementById('modal-confirm-body');
  modal.querySelector('.modal-dialog').style.maxWidth = '520px';

  function renderModal() {
    const d = computeDerived(ch);
    body.innerHTML = `
      <div class="modal-header">
        <h2>RESISTÊNCIAS A DANO (RD)</h2>
        <button class="btn btn-sm" id="rd-close">✕</button>
      </div>
      <p class="muted" style="font-size:12.5px;margin-top:0;">Resistências de origens, poderes, proteções equipadas e condições são detectadas automaticamente. Abaixo você pode gerenciar resistências extras ou temporárias (ex: rituais, efeitos de cena).</p>
      <div style="display:grid;grid-template-columns:1fr 90px 1fr auto;gap:6px;margin-bottom:12px;">
        <input type="text" id="rd-type" placeholder="Tipo (ex: Fogo, Sangue, Físico)" />
        <input type="number" id="rd-val" placeholder="RD" min="1" value="5" />
        <input type="text" id="rd-src" placeholder="Fonte (ex: Tela de Ruído)" />
        <button class="btn btn-primary btn-sm" id="rd-add">+ Add</button>
      </div>
      <div style="max-height:220px;overflow-y:auto;display:flex;flex-direction:column;gap:6px;">
        ${ch.customResistances.length === 0
          ? `<div class="muted" style="font-size:12px;">Nenhuma resistência manual adicionada.</div>`
          : ch.customResistances.map((r, idx) => `
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 10px;border:1px solid var(--border-subtle);border-radius:6px;background:var(--bg-card);">
              <span><strong>${esc(r.type)} ${r.value}</strong> <span class="muted" style="font-size:11.5px;">(${esc(r.source || 'Manual')})</span></span>
              <button class="btn btn-xs btn-danger" data-del-rd="${idx}">✕</button>
            </div>`).join('')}
      </div>
      ${(d.resistances || []).length > 0 ? `<div style="margin-top:12px;font-size:12px;"><strong class="muted">Total Ativo:</strong> ${d.resistances.map((r) => `${esc(r.type)} ${r.value}`).join(' · ')}</div>` : ''}
    `;
    body.querySelector('#rd-close').onclick = () => modal.classList.remove('open');
    body.querySelector('#rd-add').onclick = async () => {
      const type = body.querySelector('#rd-type').value.trim();
      const value = Number(body.querySelector('#rd-val').value) || 0;
      const source = body.querySelector('#rd-src').value.trim() || 'Manual';
      if (!type || value <= 0) {
        toast('Informe o tipo de dano e um valor de RD maior que 0.');
        return;
      }
      ch.customResistances.push({ type, value, source });
      await saveActiveChar(true);
      renderModal();
      renderSheet();
    };
    body.querySelectorAll('[data-del-rd]').forEach((b) => {
      b.onclick = async () => {
        ch.customResistances.splice(Number(b.dataset.delRd), 1);
        await saveActiveChar(true);
        renderModal();
        renderSheet();
      };
    });
  }
  renderModal();
  modal.classList.add('open');
}


export function openPermanentModsModal() {
  const ch = getActiveChar();
  if (!ch) return;
  const modal = document.getElementById('modal-confirm');
  const body = document.getElementById('modal-confirm-body');
  modal.querySelector('.modal-dialog').style.maxWidth = '540px';

  const fields = [
    { key: 'bonusPvMax', label: 'PV Máximo (Permanente)', getMax: (d) => d.pvMax },
    { key: 'bonusPeMax', label: 'PE Máximo (Permanente)', getMax: (d) => d.peMax },
    { key: 'bonusSanMax', label: 'Sanidade Máxima (Permanente)', getMax: (d) => d.sanMax },
    { key: 'bonusPdMax', label: 'PD Máximo (Permanente)', getMax: (d) => d.pdMax },
    { key: 'bonusDef', label: 'Defesa (Permanente)', getMax: (d) => d.defense },
    { key: 'bonusPeLimit', label: 'Limite PE/PD por Turno', getMax: (d) => d.peLimit }
  ];

  function draw() {
    const d = computeDerived(ch);
    body.innerHTML = `
      <div class="modal-header">
        <div>
          <h2 style="margin:0;font-size:17px;">⚙ Modificadores Permanentes (PV / PE / SAN / PD)</h2>
          <div class="muted" style="font-size:12px;margin-top:4px;">Use valores positivos (+) ou negativos (−) para efeitos permanentes de habilidades, maldições ou traumas.</div>
        </div>
        <button class="btn btn-sm" id="pm-close">✕</button>
      </div>
      <div style="display:grid;gap:8px;margin-bottom:14px;">
        ${fields.map((f) => {
          const val = Number(ch[f.key] || 0);
          return `
            <div class="vital-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
              <div>
                <div class="vital-label">${esc(f.label)}</div>
                <div class="mono muted" style="font-size:11px;">Total atual na ficha: <strong>${f.getMax(d)}</strong></div>
              </div>
              <div style="display:flex;align-items:center;gap:4px;">
                <button class="btn btn-xs" data-pm-delta="${f.key}" data-d="-5">-5</button>
                <button class="btn btn-xs" data-pm-delta="${f.key}" data-d="-1">-1</button>
                <input type="number" data-pm-inp="${f.key}" value="${val}" style="width:62px;text-align:center;padding:4px;" />
                <button class="btn btn-xs" data-pm-delta="${f.key}" data-d="1">+1</button>
                <button class="btn btn-xs" data-pm-delta="${f.key}" data-d="5">+5</button>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      <div style="display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" id="pm-done">Concluir</button>
      </div>
    `;

    const closePm = async () => {
      modal.classList.remove('open');
      modal.querySelector('.modal-dialog').style.maxWidth = '440px';
      await saveActiveChar(true);
      renderSheet();
    };
    body.querySelector('#pm-close').onclick = closePm;
    body.querySelector('#pm-done').onclick = closePm;
    body.querySelectorAll('[data-pm-delta]').forEach((b) => {
      b.onclick = () => {
        const k = b.dataset.pmDelta;
        ch[k] = Number(ch[k] || 0) + Number(b.dataset.d);
        draw();
      };
    });
    body.querySelectorAll('[data-pm-inp]').forEach((inp) => {
      inp.onchange = () => {
        ch[inp.dataset.pmInp] = Number(inp.value) || 0;
        draw();
      };
    });
  }

  draw();
  modal.classList.add('open');
}


export function startNexUpgradeSession(ch, { nextNex = null, nextLevel = null, ritualGainCount = null, mutateDraft = null } = {}) {
  if (!ch) return;
  const draft = JSON.parse(JSON.stringify(ch));
  const origClassId = ch.classId;
  const origAffinity = ch.affinity;
  const origTrackId = ch.trackId;
  const origVersatility = ch.versatility ? JSON.parse(JSON.stringify(ch.versatility)) : null;

  if (typeof mutateDraft === 'function') mutateDraft(draft);
  if (nextLevel !== null) draft.level = nextLevel;
  if (nextNex !== null) draft.nex = nextNex;
  const monActivated = syncMonstruosoAffinity(draft);
  const newD = computeDerived(draft);
  draft.pv = newD.pvMax;
  draft.pe = newD.peMax;
  draft.san = newD.sanMax;
  draft.pd = newD.pdMax;

  const targetNex = nextNex !== null ? nextNex : newD.effNex;
  state._nexUpgradeDraft = {
    draft,
    targetNex,
    origClassId: typeof mutateDraft === 'function' ? draft.classId : origClassId,
    origAffinity,
    origTrackId,
    origVersatility,
    monActivated,
    ritualGainCount,
    picks: {
      attr: null,
      power: null,        // { kind: 'cp'|'gp'|'pp', id, ritualAddedId? }
      rituals: [],        // ritualIds added via Ocultista gain (3 on NEX 5%, 1 on later NEX)
      versPowerId: null   // classPower id added via Versatilidade
    }
  };
  openNexUpgradeModal(targetNex);
}

export function openNexUpgradeModal(targetNex) {
  const liveCh = getActiveChar();
  if (!liveCh) return;

  // Ensure a staged draft exists even if invoked directly (e.g., Sobrevivente -> Ocultista 5%)
  if (!state._nexUpgradeDraft) {
    startNexUpgradeSession(liveCh, { nextNex: targetNex });
    return;
  }

  const sess = state._nexUpgradeDraft;
  const ch = sess.draft;
  const picks = sess.picks;
  const d = computeDerived(ch);
  const modal = document.getElementById('modal-nex-upgrade');
  const body = document.getElementById('modal-nex-upgrade-body');
  if (modal.querySelector('.modal-dialog')) modal.querySelector('.modal-dialog').style.maxWidth = '880px';

  const cls = d.cls;
  const needsClassAwakening = targetNex >= 5 && (sess.origClassId === 'mundano' || sess.origClassId === 'sobrevivente');
  const classAwakened = !needsClassAwakening || (ch.classId !== 'mundano' && ch.classId !== 'sobrevivente');
  const isTrackPick = targetNex === 10 && cls.tracks && cls.tracks.length > 0;
  const trackAbility = d.track && d.track.abilities[String(targetNex)] ? d.track.abilities[String(targetNex)] : null;
  const isPowerOrTranscend = [15, 30, 45, 60, 75, 90].includes(targetNex) && ch.classId !== 'mundano';
  const isAttrIncrease = [20, 50, 80, 95].includes(targetNex);
  const isTrainingGrade = [35, 70].includes(targetNex);
  const isAffinityUnlock = targetNex >= 50 && sess.origAffinity === 'none';
  const isNewCircle = ch.classId === 'ocultista' && [25, 55, 85].includes(targetNex);
  const isOcultistaRitualGain = ch.classId === 'ocultista' && targetNex >= 5;
  const isVersatility = targetNex === 50 && ch.classId !== 'mundano';

  const alreadyTranscended = (ch.transcendedNex || []).includes(targetNex);
  const learnableMaxCircle = targetNex >= 75 ? 3 : targetNex >= 45 ? 2 : 1;
  const eligibleOcultistaRituals = D.RITUAIS.filter(
    (r) => r.circle <= d.maxRitualCircle && (!(liveCh.rituals || []).includes(r.id) || r.id === 'amaldiçoar_arma')
  );

  // Grau de Treinamento calculations
  const targetTier = targetNex === 35 ? 10 : 15;
  const targetLabel = targetNex === 35 ? 'Veterano (+10)' : 'Expert (+15)';
  const maxGrau = cls.grauTreinamentoBase + Math.max(0, ch.attrs.int);
  const eligibleSkills = D.PERICIAS.filter((p) => (ch.skills?.[p.id]?.tier || 0) >= 5);
  const upgradedCount = eligibleSkills.filter((p) => (ch.skills?.[p.id]?.tier || 0) >= targetTier).length;
  const requiredGrau = Math.min(maxGrau, eligibleSkills.length);

  // Compute pending required choices before batch commit
  const pendingItems = [];
  if (needsClassAwakening && !classAwakened) pendingItems.push('Escolher Classe');
  if (isTrackPick && !ch.trackId) pendingItems.push('Escolher Trilha');
  const canIncreaseAnyAttr = Object.values(ch.attrs || {}).some((v) => v < 5);
  if (isAttrIncrease && !picks.attr && canIncreaseAnyAttr) pendingItems.push('+1 Atributo');
  if (isPowerOrTranscend && !picks.power) pendingItems.push('Poder ou Transcender');
  if (isAffinityUnlock && (!ch.affinity || ch.affinity === 'none')) pendingItems.push('Afinidade Elemental');
  if (isTrainingGrade && upgradedCount < requiredGrau) pendingItems.push(`Grau de Treinamento (${upgradedCount}/${requiredGrau})`);
  if (isVersatility && !ch.versatility) pendingItems.push('Versatilidade');
  const isInitialOcultista = targetNex === 5 && ch.classId === 'ocultista';
  const ritualGainLimit = sess.ritualGainCount || (isInitialOcultista ? ((ch.survivorHistory?.fromTrack === 'esoterico' && (ch.survivorHistory?.fromStage || 1) >= 4) ? 4 : 3) : 1);
  const requiredRituals = Math.min(ritualGainLimit, eligibleOcultistaRituals.length);
  const pickedRituals = picks.rituals || [];
  if (isOcultistaRitualGain && pickedRituals.length < requiredRituals) {
    pendingItems.push(requiredRituals > 1 ? `Rituais Iniciais (${pickedRituals.length}/${requiredRituals})` : 'Ritual de Ocultista');
  }

  const allReady = pendingItems.length === 0;

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2>Progressão ${d.separateLevelNex ? `Nível ${d.level} (${targetNex}% equiv.)` : `NEX ${targetNex}%`} — Escolhas de Evolução</h2>
        <div class="mono muted" style="font-size:12px;">
          Prévia: PV Máx ${d.pvMax} · ${d.usePD ? `PD Máx ${d.pdMax}` : `PE Máx ${d.peMax} · SAN Máx ${d.sanMax}`} · Limite/Turno ${d.peLimit}
        </div>
      </div>
      <button class="btn btn-sm" id="nex-up-close" title="Cancelar evolução">✕</button>
    </div>
    <div class="upgrade-checklist">
      <span class="muted" style="font-size:11.5px;font-weight:600;">Escolhas deste Marco:</span>
      ${needsClassAwakening ? `<span class="tag ${classAwakened ? 'tag-accent' : 'tag-warn'}">${classAwakened ? '✓ Classe' : 'Escolher Classe'}</span>` : ''}
      ${isTrackPick ? `<span class="tag ${ch.trackId ? 'tag-accent' : 'tag-warn'}">${ch.trackId ? '✓ Trilha' : 'Escolher Trilha'}</span>` : ''}
      ${isAttrIncrease ? `<span class="tag ${picks.attr || !canIncreaseAnyAttr ? 'tag-accent' : 'tag-warn'}">${picks.attr ? `✓ +1 ${picks.attr.toUpperCase()}` : '+1 Atributo'}</span>` : ''}
      ${isPowerOrTranscend ? `<span class="tag ${picks.power ? 'tag-accent' : 'tag-warn'}">${picks.power ? (alreadyTranscended ? '✓ Transcendeu' : '✓ Poder') : 'Poder / Transcender'}</span>` : ''}
      ${isTrainingGrade ? `<span class="tag ${upgradedCount >= requiredGrau ? 'tag-accent' : 'tag-warn'}">${upgradedCount >= requiredGrau ? '✓ ' : ''}Grau (${upgradedCount}/${requiredGrau})</span>` : ''}
      ${isAffinityUnlock ? `<span class="tag ${ch.affinity && ch.affinity !== 'none' ? 'tag-accent' : 'tag-warn'}">${ch.affinity && ch.affinity !== 'none' ? `✓ ${D.ELEMENTS[ch.affinity]?.name}` : 'Afinidade Elemental'}</span>` : ''}
      ${isVersatility ? `<span class="tag ${ch.versatility ? 'tag-accent' : 'tag-warn'}">${ch.versatility ? '✓ Versatilidade' : 'Versatilidade'}</span>` : ''}
      ${isOcultistaRitualGain ? `<span class="tag ${pickedRituals.length >= requiredRituals ? 'tag-accent' : 'tag-warn'}">${pickedRituals.length >= requiredRituals ? '✓ ' : ''}Rituais (${pickedRituals.length}/${requiredRituals})</span>` : ''}
      ${isNewCircle ? `<span class="tag tag-accent">${d.maxRitualCircle}º Círculo</span>` : ''}
    </div>

    ${
      needsClassAwakening
        ? `<div style="margin-bottom:16px;">
             <h3 style="margin:0 0 6px;font-size:14px;">Despertar Paranormal (NEX 5%): Escolha sua Classe</h3>
             <div class="upgrade-cards-grid">
               ${['combatente', 'especialista', 'ocultista']
                 .map((cid) => {
                   const cObj = D.CLASSES[cid];
                   const isSel = ch.classId === cid;
                   return `
                     <button class="upgrade-choice-card ${isSel ? 'selected' : ''}" data-awaken-class="${cid}">
                       <strong>${isSel ? '✓ ' : ''}${esc(cObj.name)}</strong>
                       <span class="mono muted" style="font-size:11px;">PV ${cObj.pvBase}+VIG · PE ${cObj.peBase}+PRE · SAN ${cObj.sanBase}</span>
                       <span class="muted" style="font-size:12px;">${esc(cObj.baseAbility.name)}</span>
                     </button>
                   `;
                 })
                 .join('')}
             </div>
           </div>`
        : ''
    }

    ${
      isNewCircle
        ? `<div class="ability-card" style="--el-color:var(--accent);">
             <div class="ability-card-head">
               <h4>Novo Círculo de Rituais Desbloqueado!</h4>
               <span class="tag tag-accent">${d.maxRitualCircle}º Círculo</span>
             </div>
             <p>Como Ocultista em NEX ${targetNex}%, você agora pode conjurar e aprender rituais de ${d.maxRitualCircle}º círculo.</p>
           </div>`
        : ''
    }

    ${
      isOcultistaRitualGain
        ? `<div class="ability-card" style="--el-color:var(--accent);margin-bottom:14px;">
             <div class="ability-card-head">
               <h4>Escolhido pelo Outro Lado — ${requiredRituals > 1 ? `Escolha ${requiredRituals} Rituais Iniciais` : 'Aprender Ritual'} (NEX ${targetNex}%)</h4>
               <span class="tag ${pickedRituals.length >= requiredRituals ? 'tag-accent' : 'tag-warn'}">${pickedRituals.length} / ${requiredRituals} selecionado(s) (até ${d.maxRitualCircle}º Círculo)</span>
             </div>
             <div style="display:flex;gap:6px;flex-wrap:wrap;margin:8px 0;align-items:center;">
               <input type="text" id="up-oc-rit-search" placeholder="Buscar ritual por nome ou efeito..." value="${esc(state._upRitQuery || '')}" style="flex:1;min-width:160px;padding:6px 10px;font-size:12.5px;" />
               <div style="display:flex;gap:4px;flex-wrap:wrap;">
                 ${['all', ...[1, 2, 3, 4].filter((c) => c <= d.maxRitualCircle)].map((c) => `<button type="button" class="filter-pill ${(state._upRitCircle || 'all') == c ? 'active' : ''}" data-up-rit-c="${c}">${c === 'all' ? 'Todos' : `${c}º`}</button>`).join('')}
               </div>
             </div>
             <div class="ritual-picker-grid" id="up-oc-rit-grid" style="max-height:220px;">
               ${eligibleOcultistaRituals
                 .filter((r) => {
                   const mC = (state._upRitCircle || 'all') === 'all' || String(r.circle) === String(state._upRitCircle);
                   const q = (state._upRitQuery || '').trim().toLowerCase();
                   const mQ = !q || r.name.toLowerCase().includes(q) || (r.desc || '').toLowerCase().includes(q);
                   return mC && mQ;
                 })
                 .map((r) => {
                   const elObj = D.ELEMENTS[r.element] || { name: 'Variável', color: 'var(--accent)' };
                   const isPicked = pickedRituals.includes(r.id);
                   return `
                     <button type="button" class="ritual-pick-card ${isPicked ? 'selected' : ''}" style="--el-color:${elObj.color};" data-up-learn-rit="${esc(r.id)}">
                       <div class="ritual-pick-head">
                         <strong>${isPicked ? '✓ ' : '+ '}${esc(r.name)}</strong>
                         <span class="tag" style="color:${elObj.color};border-color:${elObj.color};font-size:10px;">${r.circle}º · ${esc(elObj.name)}</span>
                       </div>
                       <div class="muted" style="font-size:11.5px;text-align:left;">${esc((r.desc || '').slice(0, 95))}${(r.desc || '').length > 95 ? '…' : ''}</div>
                     </button>
                   `;
                 })
                 .join('')}
             </div>
           </div>`
        : ''
    }

    ${
      isTrackPick
        ? `<div style="margin-bottom:16px;">
             <h3 style="margin:0 0 6px;font-size:14px;">Escolha sua Trilha de ${esc(cls.name)} (NEX 10%)</h3>
             <div class="upgrade-cards-grid">
               ${cls.tracks
                 .map(
                   (t) => `
                 <div class="upgrade-choice-card ${ch.trackId === t.id ? 'selected' : ''}" data-pick-track="${t.id}">
                   <strong>${ch.trackId === t.id ? '✓ ' : ''}${esc(t.name)}</strong>
                   <span class="muted" style="font-size:12px;"><strong>10%:</strong> ${esc(t.abilities['10']?.name || '')} — ${esc(t.abilities['10']?.desc || '')}</span>
                 </div>
               `
                 )
                 .join('')}
             </div>
           </div>`
        : ''
    }

    ${
      trackAbility && targetNex !== 10
        ? `<div class="ability-card" style="--el-color:var(--accent);">
             <div class="ability-card-head">
               <h4>Habilidade de Trilha (${esc(d.track.name)} ${targetNex}%)</h4>
               <span class="tag tag-accent">${esc(trackAbility.name)}</span>
             </div>
             <p>${esc(trackAbility.desc)}</p>
           </div>`
        : ''
    }

    ${
      isAttrIncrease
        ? `<div style="margin-bottom:16px;">
             <h3 style="margin:0 0 8px;font-size:14px;">Aumento de Atributo (+1 até máx. 5)</h3>
             <div class="attr-upgrade-grid">
               ${[
                 { k: 'agi', name: 'Agilidade', hint: 'Esquiva, Pontaria, Iniciativa' },
                 { k: 'for', name: 'Força', hint: 'Luta, Carga, Dano CaC' },
                 { k: 'int', name: 'Intelecto', hint: 'Perícias, Ocultismo, DT' },
                 { k: 'pre', name: 'Presença', hint: 'Vontade, PE/PD, Rituais' },
                 { k: 'vig', name: 'Vigor', hint: 'PV Máx, Fortitude' }
               ]
                 .map((a) => {
                   const baseVal = liveCh.attrs[a.k];
                   const isSel = picks.attr === a.k;
                   const disabled = baseVal >= 5 && !isSel;
                   return `
                 <button class="attr-upgrade-card ${isSel ? 'selected' : ''}" data-up-attr="${a.k}" ${disabled ? 'disabled' : ''}>
                   <div class="attr-up-head">
                     <span class="attr-up-name">${isSel ? '✓ ' : ''}${a.name}</span>
                     <span class="tag">${a.k.toUpperCase()}</span>
                   </div>
                   <div class="attr-up-val">
                     <span>${baseVal}</span>
                     <span class="muted">→</span>
                     <strong style="color:var(--accent);">${Math.min(5, baseVal + 1)}</strong>
                     ${isSel ? `<span class="tag tag-accent" style="margin-left:auto;">Escolhido</span>` : baseVal < 5 ? `<span class="tag" style="margin-left:auto;">+1</span>` : `<span class="tag" style="margin-left:auto;">Máx</span>`}
                   </div>
                   <div class="muted" style="font-size:11px;">${a.hint}</div>
                 </button>
               `;
                 })
                 .join('')}
             </div>
           </div>`
        : ''
    }

    ${
      isPowerOrTranscend
        ? `<div style="margin-bottom:16px;" class="panel">
             <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
               <h3 style="margin:0;font-size:14px;">Escolha de Marco (NEX ${targetNex}%): Poder ou Transcender</h3>
               <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                 <button class="filter-pill ${(state._upPwTab || 'cp') === 'cp' ? 'active' : ''}" data-up-pw-tab="cp">Classe (${(cls.powers || []).length})</button>
                 <button class="filter-pill ${state._upPwTab === 'gp' ? 'active' : ''}" data-up-pw-tab="gp">Gerais (${(D.GENERAL_POWERS || []).length})</button>
                 <button class="filter-pill ${state._upPwTab === 'pp' ? 'active' : ''}" data-up-pw-tab="pp">✦ Transcender (${D.PARANORMAL_POWERS.length})</button>
               </div>
             </div>
             <input type="text" id="up-pw-search" placeholder="Buscar poder por nome ou efeito..." value="${esc(state._upPwQuery || '')}" style="margin-bottom:8px;padding:6px 10px;font-size:12.5px;" />
             <div class="quick-pick-list" id="up-pw-list" style="max-height:280px;"></div>
           </div>`
        : ''
    }

    ${
      isAffinityUnlock
        ? `<div style="margin-bottom:16px;">
             <h3 style="margin:0 0 6px;font-size:14px;">Despertar Afinidade Elemental (NEX 50%+)</h3>
             <div class="upgrade-cards-grid" style="grid-template-columns:repeat(4,1fr);">
               ${['conhecimento', 'energia', 'morte', 'sangue']
                 .map((el) => {
                   const elObj = D.ELEMENTS[el];
                   const isSel = ch.affinity === el;
                   return `
                     <button class="upgrade-choice-card ${isSel ? 'selected' : ''}" style="border-color:${elObj.color};" data-up-affinity="${el}">
                       <strong style="color:${elObj.color}">${isSel ? '✓ ' : ''}${esc(elObj.name)}</strong>
                       <span class="muted" style="font-size:11px;">${esc(elObj.motto)}</span>
                     </button>
                   `;
                 })
                 .join('')}
             </div>
           </div>`
        : ''
    }

    ${
      isTrainingGrade
        ? `<div class="ability-card" style="margin-bottom:16px;">
             <div class="ability-card-head">
               <h4>Grau de Treinamento (NEX ${targetNex}%) — ${targetLabel}</h4>
               <span class="tag ${upgradedCount >= requiredGrau ? 'tag-accent' : 'tag-warn'}">${upgradedCount} / ${requiredGrau}</span>
             </div>
             <p style="margin-bottom:8px;">Clique nas perícias treinadas abaixo para promovê-las para <strong>${targetLabel}</strong>:</p>
             <div style="display:flex;gap:6px;flex-wrap:wrap;">
               ${eligibleSkills.map((p) => {
                 const curT = ch.skills?.[p.id]?.tier || 0;
                 const isUp = curT >= targetTier;
                 return `<button class="filter-pill ${isUp ? 'active' : ''}" data-up-grau-skill="${p.id}" data-target-tier="${targetTier}">${isUp ? '✓ ' : ''}${esc(p.name)} (+${curT})</button>`;
               }).join('')}
             </div>
           </div>`
        : ''
    }

    ${
      isVersatility
        ? (() => {
            const otherTracks = (cls.tracks || []).filter((t) => t.id !== ch.trackId && t.abilities && t.abilities['10']);
            if (!state._upVersTab) state._upVersTab = 'cp';
            const vq = (state._upVersQuery || '').toLowerCase();
            return `
              <div class="ability-card" style="border-left:3px solid var(--accent);margin-bottom:16px;">
                <div class="ability-card-head">
                  <h4>Versatilidade (NEX 50%)</h4>
                  <span class="tag ${ch.versatility ? 'tag-accent' : 'tag-warn'}">${ch.versatility ? `✓ ${esc(ch.versatility.abilityName || ch.versatility.label)}` : 'Escolha Obrigatória'}</span>
                </div>
                <div style="display:flex;gap:6px;margin-bottom:8px;flex-wrap:wrap;align-items:center;">
                  <button class="filter-pill ${state._upVersTab === 'cp' ? 'active' : ''}" data-up-vers-tab="cp">Poder de ${esc(cls.name)}</button>
                  <button class="filter-pill ${state._upVersTab === 'tr' ? 'active' : ''}" data-up-vers-tab="tr">Outra Trilha (10%)</button>
                  <button class="filter-pill ${state._upVersTab === 'pp' ? 'active' : ''}" data-up-vers-tab="pp">✦ Transcender</button>
                  ${state._upVersTab === 'pp' ? `<input type="text" id="up-vers-pp-search" placeholder="Filtrar poder paranormal..." value="${esc(state._upVersQuery || '')}" style="flex:1;min-width:150px;" />` : ''}
                </div>
                <div class="quick-pick-list" style="max-height:240px;" id="up-vers-list">
                  ${
                    state._upVersTab === 'cp'
                      ? (cls.powers || []).filter((pw) => !pw.isTranscend).map((pw) => {
                          const isSel = ch.versatility?.type === 'class_power' && ch.versatility?.id === pw.id;
                          return `
                            <button class="quick-pick-card ${isSel ? 'selected' : ''}" data-up-vers-cp="${pw.id}">
                              <div class="quick-pick-head">
                                <strong>${esc(pw.name)}</strong>
                                <span class="tag ${isSel ? 'tag-accent' : ''}">${isSel ? '✓ Escolhido' : '+ Escolher'}</span>
                              </div>
                              <span class="muted" style="font-size:11.5px;">${esc(pw.desc)}</span>
                            </button>
                          `;
                        }).join('')
                      : state._upVersTab === 'tr'
                        ? otherTracks.map((tr) => {
                            const isSel = ch.versatility?.type === 'track_power' && ch.versatility?.trackId === tr.id;
                            return `
                              <button class="quick-pick-card ${isSel ? 'selected' : ''}" data-up-vers-tr="${tr.id}">
                                <div class="quick-pick-head">
                                  <strong>${esc(tr.name)} — ${esc(tr.abilities['10'].name)}</strong>
                                  <span class="tag ${isSel ? 'tag-accent' : ''}">${isSel ? '✓ Escolhido' : '+ Escolher'}</span>
                                </div>
                                <span class="muted" style="font-size:11.5px;">${esc(tr.abilities['10'].desc)}</span>
                              </button>
                            `;
                          }).join('')
                        : D.PARANORMAL_POWERS
                            .filter((p) => !vq || p.name.toLowerCase().includes(vq) || (p.desc || '').toLowerCase().includes(vq) || (p.element || '').toLowerCase().includes(vq))
                            .map((p) => {
                              const isSel = ch.versatility?.type === 'transcend' && ch.versatility?.id === p.id;
                              const livePp = (liveCh.paranormalPowers || []).find((x) => x.id === p.id);
                              const canAff = Boolean(livePp && !livePp.affinity && !p.repeatable && ch.nex >= 50 && ch.affinity && ch.affinity !== 'none' && p.element === ch.affinity && p.affinity);
                              const alreadyMaxed = Boolean(livePp && !p.repeatable && !canAff);
                              const reqMet = checkPowerRequirement(ch, p.req);
                              const reqTxt = formatPowerReq(p.req);
                              const badgeTxt = isSel ? '✓ Escolhido' : canAff ? '✦ Aprimorar (Afinidade)' : alreadyMaxed ? (livePp?.affinity ? '✦ Com Afinidade' : 'Já possui') : '✦ Transcender';
                              return `
                                <button class="quick-pick-card ${isSel || alreadyMaxed ? 'selected' : ''}" data-up-vers-pp="${p.id}" ${alreadyMaxed && !isSel ? 'disabled style="opacity:0.65;cursor:not-allowed;"' : ''}>
                                  <div class="quick-pick-head">
                                    <strong>${isSel ? '✓ ' : ''}${esc(p.name)}${p.element ? ` <span class="muted" style="font-size:11px;">(${esc(p.element)})</span>` : ''}</strong>
                                    <div style="display:flex;gap:4px;align-items:center;">
                                      ${reqTxt ? `<span class="tag ${reqMet ? '' : 'tag-danger'}" style="${reqMet ? 'border-color:var(--success);color:var(--success);' : ''}">${reqMet ? '✓' : '⚠'} ${esc(reqTxt)}</span>` : ''}
                                      <span class="tag tag-accent">${badgeTxt}</span>
                                    </div>
                                  </div>
                                  <span class="muted" style="font-size:11.5px;">${esc(p.desc)}</span>
                                  ${canAff ? `<span style="display:block;font-size:11px;color:var(--accent);margin-top:3px;"><strong>Afinidade:</strong> ${esc(p.affinity)}</span>` : ''}
                                </button>
                              `;
                            }).join('')
                  }
                </div>
              </div>
            `;
          })()
        : ''
    }

    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px;padding-top:12px;border-top:1px dashed var(--border-subtle);">
      <div class="tiny muted">
        ${allReady ? 'Todas as escolhas prontas. A ficha será atualizada de uma vez ao confirmar.' : `Pendente: ${esc(pendingItems.join(' · '))}`}
      </div>
      <div style="display:flex;gap:8px;align-items:center;">
        <button class="btn btn-sm" id="nex-up-cancel">Cancelar</button>
        <button class="btn btn-primary" id="nex-up-done" ${allReady ? '' : 'disabled'}>Confirmar e Atualizar Ficha</button>
      </div>
    </div>
  `;

  modal.classList.add('open');

  const cancelUpgrade = () => {
    state._nexUpgradeDraft = null;
    modal.classList.remove('open');
    renderSheet();
  };

  const commitUpgrade = async () => {
    if (!allReady) return;
    const finalD = computeDerived(ch);
    ch.pv = finalD.pvMax;
    ch.pe = finalD.peMax;
    ch.san = Math.min(ch.san ?? finalD.sanMax, finalD.sanMax);
    ch.pd = finalD.pdMax;
    Object.keys(liveCh).forEach((k) => { delete liveCh[k]; });
    Object.assign(liveCh, ch);
    state._nexUpgradeDraft = null;
    modal.classList.remove('open');
    await saveActiveChar(true);
    updateThemeForActive();
    renderSheet();
    toast(d.separateLevelNex ? `Ficha atualizada para o Nível ${liveCh.level}!` : `Ficha atualizada para NEX ${liveCh.nex}%!`);
  };

  body.querySelector('#nex-up-close').onclick = cancelUpgrade;
  body.querySelector('#nex-up-cancel').onclick = cancelUpgrade;
  body.querySelector('#nex-up-done').onclick = commitUpgrade;

  body.querySelectorAll('[data-awaken-class]').forEach((btn) => {
    btn.onclick = () => {
      ch.classId = btn.dataset.awakenClass;
      const newD = computeDerived(ch);
      ch.pv = newD.pvMax;
      ch.pe = newD.peMax;
      ch.san = newD.sanMax;
      ch.pd = newD.pdMax;
      openNexUpgradeModal(targetNex);
    };
  });

  const upRitSearch = body.querySelector('#up-oc-rit-search');
  if (upRitSearch) {
    upRitSearch.oninput = (e) => {
      state._upRitQuery = e.target.value;
      const q = (state._upRitQuery || '').trim().toLowerCase();
      const grid = body.querySelector('#up-oc-rit-grid');
      if (!grid) return;
      grid.querySelectorAll('[data-up-learn-rit]').forEach((btn) => {
        const r = D.RITUAIS.find((x) => x.id === btn.dataset.upLearnRit);
        if (!r) return;
        const mC = (state._upRitCircle || 'all') === 'all' || String(r.circle) === String(state._upRitCircle);
        const mQ = !q || r.name.toLowerCase().includes(q) || (r.desc || '').toLowerCase().includes(q);
        btn.style.display = (mC && mQ) ? '' : 'none';
      });
    };
  }
  body.querySelectorAll('[data-up-rit-c]').forEach((b) => {
    b.onclick = () => { state._upRitCircle = b.dataset.upRitC; openNexUpgradeModal(targetNex); };
  });
  body.querySelectorAll('[data-up-learn-rit]').forEach((btn) => {
    btn.onclick = () => {
      const rid = btn.dataset.upLearnRit;
      if (!picks.rituals) picks.rituals = [];
      // Toggle off if already selected in this session
      if (picks.rituals.includes(rid)) {
        picks.rituals = picks.rituals.filter((x) => x !== rid);
        if (!(liveCh.rituals || []).includes(rid)) {
          ch.rituals = (ch.rituals || []).filter((x) => x !== rid);
        }
        openNexUpgradeModal(targetNex);
        return;
      }
      // If limit is 1, replace previous staged pick; if >1, enforce limit
      if (picks.rituals.length >= requiredRituals) {
        if (requiredRituals === 1) {
          const prevRid = picks.rituals[0];
          picks.rituals = [];
          if (prevRid && !(liveCh.rituals || []).includes(prevRid)) {
            ch.rituals = (ch.rituals || []).filter((x) => x !== prevRid);
          }
        } else {
          toast(`Você já escolheu ${requiredRituals} rituais. Clique em um selecionado para trocar.`);
          return;
        }
      }
      if (rid === 'amaldiçoar_arma') {
        openChooseElementForRitualModal(rid, () => {
          if (!picks.rituals.includes(rid)) picks.rituals.push(rid);
          openNexUpgradeModal(targetNex);
        }, ch);
        return;
      }
      if (!ch.rituals) ch.rituals = [];
      if (!ch.rituals.includes(rid)) ch.rituals.push(rid);
      picks.rituals.push(rid);
      openNexUpgradeModal(targetNex);
    };
  });

  body.querySelectorAll('[data-pick-track]').forEach((card) => {
    card.onclick = () => {
      ch.trackId = card.dataset.pickTrack;
      openNexUpgradeModal(targetNex);
    };
  });

  body.querySelectorAll('[data-up-attr]').forEach((btn) => {
    btn.onclick = () => {
      const k = btn.dataset.upAttr;
      if (liveCh.attrs[k] >= 5) return;
      // Revert previous staged attribute pick
      if (picks.attr) {
        ch.attrs[picks.attr] = liveCh.attrs[picks.attr];
      }
      picks.attr = k;
      ch.attrs[k] = Math.min(5, liveCh.attrs[k] + 1);
      const newD = computeDerived(ch);
      ch.pv = newD.pvMax;
      ch.pe = newD.peMax;
      ch.pd = newD.pdMax;
      openNexUpgradeModal(targetNex);
    };
  });

  // Helper to revert a previously staged power/transcend pick when user switches selection
  const revertStagedPower = () => {
    if (!picks.power) return;
    const prev = picks.power;
    if (prev.kind === 'cp') {
      ch.classPowers = JSON.parse(JSON.stringify(liveCh.classPowers || []));
      if (picks.versPowerId && !ch.classPowers.includes(picks.versPowerId)) ch.classPowers.push(picks.versPowerId);
    } else if (prev.kind === 'gp') {
      ch.generalPowers = JSON.parse(JSON.stringify(liveCh.generalPowers || []));
    } else if (prev.kind === 'pp') {
      ch.paranormalPowers = JSON.parse(JSON.stringify(liveCh.paranormalPowers || []));
      ch.transcendedNex = JSON.parse(JSON.stringify(liveCh.transcendedNex || []));
      if (prev.ritualAddedId && !(picks.rituals || []).includes(prev.ritualAddedId) && !(liveCh.rituals || []).includes(prev.ritualAddedId)) {
        ch.rituals = (ch.rituals || []).filter((x) => x !== prev.ritualAddedId);
      }
    }
    picks.power = null;
  };

  const renderUpPowerList = () => {
    const listEl = body.querySelector('#up-pw-list');
    if (!listEl) return;
    const tab = state._upPwTab || 'cp';
    const q = (state._upPwQuery || '').toLowerCase();
    const pool = tab === 'cp'
      ? (cls.powers || []).map((p) => ({ ...p, _kind: 'cp' }))
      : tab === 'gp'
        ? (D.GENERAL_POWERS || []).map((p) => ({ ...p, _kind: 'gp' }))
        : D.PARANORMAL_POWERS.map((p) => ({ ...p, _kind: 'pp' }));
    const filtered = pool.filter((p) => !q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q));
    listEl.innerHTML = filtered.map((p) => {
      const reqMet = checkPowerRequirement(ch, p.req);
      const reqTxt = formatPowerReq(p.req);
      const isStagedPick = picks.power && picks.power.kind === p._kind && picks.power.id === p.id;
      const livePp = tab === 'pp' ? (liveCh.paranormalPowers || []).find((x) => x.id === p.id) : null;
      const canAffinityUpgrade = Boolean(
        tab === 'pp' && livePp && !livePp.affinity && !p.repeatable &&
        ch.nex >= 50 && ch.affinity && ch.affinity !== 'none' &&
        p.element === ch.affinity && p.affinity
      );
      const alreadyHas = tab === 'cp'
        ? (liveCh.classPowers || []).includes(p.id)
        : tab === 'gp'
          ? (liveCh.generalPowers || []).includes(p.id)
          : Boolean(livePp && !p.repeatable && !canAffinityUpgrade);
      const badgeTxt = isStagedPick
        ? '✓ Escolhido'
        : canAffinityUpgrade
          ? '✦ Aprimorar (Afinidade)'
          : alreadyHas && !isRepeatablePower(p)
            ? (livePp?.affinity ? '✦ Com Afinidade' : 'Já possui')
            : tab === 'pp'
              ? '✦ Transcender'
              : '+ Escolher';
      return `
        <button class="quick-pick-card ${isStagedPick || (alreadyHas && !isRepeatablePower(p)) ? 'selected' : ''}" data-up-pick-pw="${p._kind}:${p.id}" ${alreadyHas && !isRepeatablePower(p) && !isStagedPick ? 'disabled style="opacity:0.65;cursor:not-allowed;"' : ''}>
          <div class="quick-pick-head">
            <strong>${isStagedPick ? '✓ ' : ''}${esc(p.name)}${p.element ? ` <span class="muted" style="font-size:11px;">(${esc(p.element)})</span>` : ''}</strong>
            <div style="display:flex;gap:4px;align-items:center;">
              ${reqTxt ? `<span class="tag ${reqMet ? '' : 'tag-danger'}" style="${reqMet ? 'border-color:var(--success);color:var(--success);' : ''}" title="${reqMet ? 'Pré-requisito atendido' : 'Pré-requisito não atendido'}">${reqMet ? '✓' : '⚠'} ${esc(reqTxt)}</span>` : ''}
              <span class="tag tag-accent">${badgeTxt}</span>
            </div>
          </div>
          <span class="muted" style="font-size:11.5px;">${esc(p.desc)}</span>
          ${canAffinityUpgrade ? `<span style="display:block;font-size:11px;color:var(--accent);margin-top:3px;"><strong>Afinidade:</strong> ${esc(p.affinity)}</span>` : ''}
        </button>
      `;
    }).join('') || `<p class="muted" style="font-size:12px;margin:6px;">Nenhum poder encontrado.</p>`;

    listEl.querySelectorAll('[data-up-pick-pw]').forEach((btn) => {
      btn.onclick = () => {
        const [kind, pid] = btn.dataset.upPickPw.split(':');
        if (kind === 'cp') {
          const pwObj = (cls.powers || []).find((x) => x.id === pid);
          if (pwObj?.isTranscend) {
            state._upPwTab = 'pp';
            openNexUpgradeModal(targetNex);
            return;
          }
          revertStagedPower();
          if (!ch.classPowers) ch.classPowers = [];
          if (!ch.classPowers.includes(pid) || isRepeatablePower(pwObj)) ch.classPowers.push(pid);
          if (ch.transcendedNex) ch.transcendedNex = ch.transcendedNex.filter((n) => n !== targetNex);
          picks.power = { kind: 'cp', id: pid };
          if (['treinamento_militarizado', 'treinamento_pericia', 'mochila_utilidades', 'acostumado_maldicao', 'flashback', 'especialista_elemento', 'ritual_predileto'].includes(pid)) {
            promptPowerChoice(ch, pid, () => openNexUpgradeModal(targetNex), true);
          } else {
            openNexUpgradeModal(targetNex);
          }
        } else if (kind === 'gp') {
          revertStagedPower();
          if (!ch.generalPowers) ch.generalPowers = [];
          const gpObj = (D.GENERAL_POWERS || []).find((x) => x.id === pid);
          if (!ch.generalPowers.includes(pid) || isRepeatablePower(gpObj)) ch.generalPowers.push(pid);
          if (ch.transcendedNex) ch.transcendedNex = ch.transcendedNex.filter((n) => n !== targetNex);
          picks.power = { kind: 'gp', id: pid };
          if (['treinamento_militarizado', 'flashback', 'foco_em_pericia', 'parceiro', 'habilidade_aprimorada'].includes(pid)) {
            promptPowerChoice(ch, pid, () => openNexUpgradeModal(targetNex), true);
          } else {
            openNexUpgradeModal(targetNex);
          }
        } else {
          const pp = D.PARANORMAL_POWERS.find((x) => x.id === pid);
          if (!pp) return;
          if (pid === 'aprender_ritual') {
            openLearnRitualModal({
              maxCircle: learnableMaxCircle,
              title: `✦ Transcender — Aprender Ritual (NEX ${targetNex}%)`,
              subtitle: `Escolha um ritual de até ${learnableMaxCircle}º círculo:`,
              onSelect: (r, chosenEl) => {
                revertStagedPower();
                if (!ch.transcendedNex) ch.transcendedNex = [];
                if (!ch.transcendedNex.includes(targetNex)) ch.transcendedNex.push(targetNex);
                if (!ch.paranormalPowers) ch.paranormalPowers = [];
                ch.paranormalPowers.push({ id: 'aprender_ritual', element: chosenEl || r.element, ritualId: r.id, affinity: false });
                if (!ch.rituals) ch.rituals = [];
                if (!ch.rituals.includes(r.id)) ch.rituals.push(r.id);
                if (r.id === 'amaldiçoar_arma') {
                  if (!ch.ritualElements) ch.ritualElements = {};
                  ch.ritualElements[r.id] = chosenEl;
                }
                const newD = computeDerived(ch);
                ch.san = Math.min(ch.san ?? newD.sanMax, newD.sanMax);
                picks.power = { kind: 'pp', id: 'aprender_ritual', ritualAddedId: r.id };
                openNexUpgradeModal(targetNex);
              }
            });
            return;
          }
          revertStagedPower();
          if (!ch.transcendedNex) ch.transcendedNex = [];
          if (!ch.transcendedNex.includes(targetNex)) ch.transcendedNex.push(targetNex);
          if (!ch.paranormalPowers) ch.paranormalPowers = [];
          const existingPp = !pp.repeatable ? ch.paranormalPowers.find((x) => x.id === pid) : null;
          let upgradedAff = false;
          if (existingPp) {
            if (ch.nex >= 50 && ch.affinity && ch.affinity !== 'none' && pp.element === ch.affinity && !existingPp.affinity) {
              existingPp.affinity = true;
              upgradedAff = true;
            } else {
              toast(`Você já possui "${pp.name}".`);
              openNexUpgradeModal(targetNex);
              return;
            }
          } else {
            ch.paranormalPowers.push({ id: pid, element: pp.element, ritualId: null, affinity: false });
          }
          const newD = computeDerived(ch);
          ch.san = Math.min(ch.san ?? newD.sanMax, newD.sanMax);
          picks.power = { kind: 'pp', id: pid };
          if ((!upgradedAff && ['expansao_conhecimento', 'resistir_elemento'].includes(pid)) || (upgradedAff && pid === 'expansao_conhecimento')) {
            promptPowerChoice(ch, pid, () => openNexUpgradeModal(targetNex), true);
          } else {
            openNexUpgradeModal(targetNex);
          }
        }
      };
    });
  };
  renderUpPowerList();

  body.querySelectorAll('[data-up-pw-tab]').forEach((b) => {
    b.onclick = () => { state._upPwTab = b.dataset.upPwTab; openNexUpgradeModal(targetNex); };
  });
  const upPwSearch = body.querySelector('#up-pw-search');
  if (upPwSearch) {
    upPwSearch.oninput = () => { state._upPwQuery = upPwSearch.value; renderUpPowerList(); };
  }

  body.querySelectorAll('[data-up-grau-skill]').forEach((b) => {
    b.onclick = () => {
      const sid = b.dataset.upGrauSkill;
      const tTier = Number(b.dataset.targetTier) || 10;
      if (!ch.skills[sid]) ch.skills[sid] = { tier: 5, other: 0 };
      const curT = ch.skills[sid].tier || 0;
      if (curT < tTier && upgradedCount >= maxGrau) {
        toast(`Limite de ${maxGrau} perícias atingido. Desmarque uma para trocar.`);
        return;
      }
      ch.skills[sid].tier = curT >= tTier ? (tTier === 15 ? 10 : 5) : tTier;
      openNexUpgradeModal(targetNex);
    };
  });

  const revertStagedVersatility = () => {
    if (picks.versPowerId && !(liveCh.classPowers || []).includes(picks.versPowerId)) {
      ch.classPowers = (ch.classPowers || []).filter((x) => x !== picks.versPowerId);
    }
    picks.versPowerId = null;
    if (picks.versPp) {
      ch.paranormalPowers = JSON.parse(JSON.stringify(liveCh.paranormalPowers || []));
      ch.transcendedNex = JSON.parse(JSON.stringify(liveCh.transcendedNex || []));
      if (picks.versPp.ritualAddedId && !(picks.rituals || []).includes(picks.versPp.ritualAddedId) && !(liveCh.rituals || []).includes(picks.versPp.ritualAddedId)) {
        ch.rituals = (ch.rituals || []).filter((x) => x !== picks.versPp.ritualAddedId);
      }
      const newD = computeDerived(ch);
      ch.san = Math.min(ch.san ?? newD.sanMax, newD.sanMax);
    }
    picks.versPp = null;
  };

  body.querySelectorAll('[data-up-vers-tab]').forEach((b) => {
    b.onclick = () => { state._upVersTab = b.dataset.upVersTab; openNexUpgradeModal(targetNex); };
  });
  const versSearch = body.querySelector('#up-vers-pp-search');
  if (versSearch) {
    versSearch.oninput = (e) => {
      state._upVersQuery = e.target.value;
      const q = (state._upVersQuery || '').trim().toLowerCase();
      const list = body.querySelector('#up-vers-list');
      if (!list) return;
      list.querySelectorAll('[data-up-vers-pp]').forEach((btn) => {
        const p = D.PARANORMAL_POWERS.find((x) => x.id === btn.dataset.upVersPp);
        if (!p) return;
        const ok = !q || p.name.toLowerCase().includes(q) || (p.desc || '').toLowerCase().includes(q) || (p.element || '').toLowerCase().includes(q);
        btn.style.display = ok ? '' : 'none';
      });
    };
  }
  body.querySelectorAll('[data-up-vers-cp]').forEach((b) => {
    b.onclick = () => {
      const pid = b.dataset.upVersCp;
      const pw = (cls.powers || []).find((x) => x.id === pid);
      if (!pw) return;
      revertStagedVersatility();
      if (!ch.classPowers) ch.classPowers = [];
      if (!ch.classPowers.includes(pid) || isRepeatablePower(pw)) ch.classPowers.push(pid);
      picks.versPowerId = pid;
      ch.versatility = { type: 'class_power', id: pid, abilityName: pw.name, abilityDesc: pw.desc };
      if (['treinamento_militarizado', 'treinamento_pericia', 'mochila_utilidades', 'acostumado_maldicao', 'flashback', 'especialista_elemento', 'ritual_predileto'].includes(pid)) {
        promptPowerChoice(ch, pid, () => openNexUpgradeModal(targetNex), true);
      } else {
        openNexUpgradeModal(targetNex);
      }
    };
  });
  body.querySelectorAll('[data-up-vers-tr]').forEach((b) => {
    b.onclick = () => {
      const tid = b.dataset.upVersTr;
      const tr = (cls.tracks || []).find((x) => x.id === tid);
      if (!tr || !tr.abilities?.['10']) return;
      revertStagedVersatility();
      ch.versatility = { type: 'track_power', trackId: tr.id, trackName: tr.name, abilityName: tr.abilities['10'].name, abilityDesc: tr.abilities['10'].desc };
      if (['monstruoso', 'monstruoso_es', 'monstruoso_oc'].includes(tr.id) && !ch.customChoices?.monstruosoElement) {
        openMonstruosoElementModal(ch, () => openNexUpgradeModal(targetNex));
      } else {
        openNexUpgradeModal(targetNex);
      }
    };
  });
  body.querySelectorAll('[data-up-vers-pp]').forEach((b) => {
    b.onclick = () => {
      const pid = b.dataset.upVersPp;
      const pp = D.PARANORMAL_POWERS.find((x) => x.id === pid);
      if (!pp) return;
      if (pid === 'aprender_ritual') {
        openLearnRitualModal({
          maxCircle: learnableMaxCircle,
          title: '✦ Versatilidade — Transcender (Aprender Ritual)',
          subtitle: `Escolha um ritual de até ${learnableMaxCircle}º círculo:`,
          onSelect: (r, chosenEl) => {
            revertStagedVersatility();
            if (!ch.transcendedNex) ch.transcendedNex = [];
            if (!ch.transcendedNex.includes(targetNex)) ch.transcendedNex.push(targetNex);
            if (!ch.paranormalPowers) ch.paranormalPowers = [];
            ch.paranormalPowers.push({ id: 'aprender_ritual', element: chosenEl || r.element, ritualId: r.id, affinity: false });
            if (!ch.rituals) ch.rituals = [];
            if (!ch.rituals.includes(r.id)) ch.rituals.push(r.id);
            if (r.id === 'amaldiçoar_arma') {
              if (!ch.ritualElements) ch.ritualElements = {};
              ch.ritualElements[r.id] = chosenEl;
            }
            const newD = computeDerived(ch);
            ch.san = Math.min(ch.san ?? newD.sanMax, newD.sanMax);
            picks.versPp = { id: 'aprender_ritual', ritualAddedId: r.id };
            ch.versatility = { type: 'transcend', id: 'aprender_ritual', abilityName: `Transcender: Aprender Ritual (${r.name})`, abilityDesc: r.desc || pp.desc };
            openNexUpgradeModal(targetNex);
          }
        });
        return;
      }
      revertStagedVersatility();
      if (!ch.transcendedNex) ch.transcendedNex = [];
      if (!ch.transcendedNex.includes(targetNex)) ch.transcendedNex.push(targetNex);
      if (!ch.paranormalPowers) ch.paranormalPowers = [];
      const existingPp = !pp.repeatable ? ch.paranormalPowers.find((x) => x.id === pid) : null;
      let upgradedAff = false;
      if (existingPp) {
        if (ch.nex >= 50 && ch.affinity && ch.affinity !== 'none' && pp.element === ch.affinity && !existingPp.affinity) {
          existingPp.affinity = true;
          upgradedAff = true;
        } else {
          toast(`Você já possui "${pp.name}".`);
          openNexUpgradeModal(targetNex);
          return;
        }
      } else {
        ch.paranormalPowers.push({ id: pid, element: pp.element, ritualId: null, affinity: false });
      }
      const newD = computeDerived(ch);
      ch.san = Math.min(ch.san ?? newD.sanMax, newD.sanMax);
      picks.versPp = { id: pid };
      ch.versatility = {
        type: 'transcend',
        id: pid,
        abilityName: upgradedAff ? `Transcender: ${pp.name} (Afinidade)` : `Transcender: ${pp.name}`,
        abilityDesc: upgradedAff && pp.affinity ? pp.affinity : pp.desc
      };
      if ((!upgradedAff && ['expansao_conhecimento', 'resistir_elemento'].includes(pid)) || (upgradedAff && pid === 'expansao_conhecimento')) {
        promptPowerChoice(ch, pid, () => openNexUpgradeModal(targetNex), true);
      } else {
        openNexUpgradeModal(targetNex);
      }
    };
  });

  body.querySelectorAll('[data-up-affinity]').forEach((btn) => {
    btn.onclick = () => {
      ch.affinity = btn.dataset.upAffinity;
      openNexUpgradeModal(targetNex);
    };
  });
}

// =========================================================================
// MODAL: CONFIGURAÇÃO FIREBASE

