/**
 * js/sheet-tabs.js — Módulo do C.R.I.S. // Ordem Paranormal RPG.
 */
import { getWeaponCombatProfile, rollDamageFormula, rollOrdemDice, rollWeaponDamage, weaponUsesAmmo } from './dice.js';
import { CONFIGURABLE_ACCESSORY_IDS, checkPowerRequirement, computeDerived, extractPeCost, findMaldObj, findModName, formatPowerReq, getCatRoman, getEquipSkillBonus, getItemFinalCategory, getItemFinalSpaces, resolveFlashbackOrigin, getProfLabel, getRitualElement, getRitualElementsList, hasKitForSkill, isProficientWithItem, isRepeatablePower, skillName, syncMonstruosoAffinity } from './rules.js';
import { renderSheet } from './sheet.js';
import { D, downloadJson, esc, state, uid } from './state.js';
import { getActiveChar, openChoiceModal, renderAvatarThumb, saveActiveChar, toast, updateThemeForActive } from './ui.js';

export function renderOverviewTab(root, ch, d) {
  const sq = state.filters.skillQuery.toLowerCase();
  const filteredSkills = D.PERICIAS.filter((p) => !sq || p.name.toLowerCase().includes(sq));
  const weapons = (ch.inventory || []).filter((i) => i.type === 'arma');

  root.innerHTML = `
    <div class="overview-grid">
      <div style="display:flex;flex-direction:column;gap:16px;">
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">Atributos (Clique para Rolar)</h3>
          </div>
          <div class="pentagram-attrs">
            ${['agi', 'for', 'int', 'pre', 'vig']
              .map(
                (k) => `
              <div class="attr-card-sheet">
                <span class="code">${k.toUpperCase()}</span>
                <span class="val" data-roll-attr="${k}" title="Rolar ${k.toUpperCase()}">${ch.attrs[k]}</span>
                <div style="display:flex;gap:4px;">
                  <button class="btn btn-xs" data-attr-mod="${k}" data-delta="-1">-</button>
                  <button class="btn btn-xs" data-attr-mod="${k}" data-delta="1">+</button>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">⚔ Ataques & Armas Equipadas</h3>
            <span class="tag">${weapons.length} arma(s)</span>
          </div>
          ${
            weapons.length === 0
              ? `<p class="muted" style="font-size:12.5px;margin:0;">Nenhuma arma no inventário. Adicione armas na aba <strong>Inventário & Catálogo</strong>.</p>`
              : weapons
                  .map((w) => {
                    const wp = getWeaponCombatProfile(w, ch);
                    const isRanged = wp.isRanged;
                    const skillId = isRanged ? 'pontaria' : 'luta';
                    const attrKey = isRanged ? 'agi' : w.agile ? 'agi' : 'for';
                    const skillState = ch.skills[skillId] || { tier: 0, other: 0 };
                    let atkBonus = Number(skillState.tier || 0) + Number(skillState.other || 0) + getEquipSkillBonus(ch, skillId);
                    if ((w.mods || []).includes('certeira') || (w.mods || []).includes('alongada')) atkBonus += 2;
                    const profLbl = getProfLabel(w.prof);
                    const usesAmmo = d.useAmmoCount && weaponUsesAmmo(w);
                    const matchingAmmo = usesAmmo
                      ? (ch.inventory || []).find((it) => it.type === 'municao' && (it.ammoCurrent ?? it.ammoMax ?? 0) > 0)
                      : null;
                    const hasProf = isProficientWithItem(ch, w);

                    return `
                      <div class="attack-card">
                        <div class="attack-card-head">
                          <div>
                            <strong>${esc(w.name)}</strong>
                            <div class="mono muted" style="font-size:11px;">
                              ${profLbl ? `${profLbl} · ` : ''}${isRanged ? 'Pontaria' : 'Luta'} (${attrKey.toUpperCase()}) · Dano ${esc(wp.baseLabel)} · Crít ${wp.critMin}/${wp.critMult}x · ${esc(w.range || 'Corpo a corpo')}
                            </div>
                          </div>
                          <div style="display:flex;gap:4px;align-items:center;">
                            ${usesAmmo ? `<span class="tag ${matchingAmmo ? 'tag-accent' : 'tag-danger'}">🔫 ${matchingAmmo ? `${matchingAmmo.ammoCurrent}/${matchingAmmo.ammoMax}` : 'Sem Munição'}</span>` : ''}
                            ${!hasProf ? `<span class="tag tag-danger" title="Penalidade de -2d20 no ataque">⚠ Sem Prof.</span>` : ''}
                            <span class="tag">Cat ${getCatRoman(getItemFinalCategory(w, ch))}</span>
                          </div>
                        </div>
                        <div style="display:flex;gap:6px;flex-wrap:wrap;">
                          <button class="btn btn-accent-outline btn-xs" data-roll-atk="${esc(w.uid)}" data-attr="${attrKey}" data-bonus="${atkBonus}" data-crit-min="${wp.critMin}" data-no-prof="${hasProf ? '0' : '1'}" data-extra-dice="${wp.attackDiceDelta || 0}" data-name="${esc(w.name)}" data-ammo-uid="${matchingAmmo ? esc(matchingAmmo.uid) : ''}">
                            🎲 Ataque (+${atkBonus})${wp.attackDiceDelta ? ` (${wp.attackDiceDelta}d20)` : ''}
                          </button>
                          ${w.dmg && w.dmg !== '—' ? `
                            <button class="btn btn-xs" data-roll-wpn-dmg="${esc(w.uid)}" data-crit="0">💥 Dano (${esc(wp.baseLabel)})</button>
                            <button class="btn btn-xs btn-danger" data-roll-wpn-dmg="${esc(w.uid)}" data-crit="1">⚡ Crítico (${esc(wp.critLabel)})</button>
                          ` : ''}
                        </div>
                        ${(() => {
                          const secBtns = [];
                          if (wp.isDoubleBarrel) {
                            secBtns.push(`<button class="btn btn-xs btn-accent-outline" data-roll-atk="${esc(w.uid)}" data-attr="${attrKey}" data-bonus="${atkBonus}" data-crit-min="${wp.critMin}" data-no-prof="${hasProf ? '0' : '1'}" data-extra-dice="-1" data-name="${esc(w.name)} (2 Canos)" data-ammo-uid="${matchingAmmo ? esc(matchingAmmo.uid) : ''}">🔥 2 Canos (-1d20)</button>`);
                            if (w.dmg && w.dmg !== '—') {
                              const dbP = getWeaponCombatProfile(w, ch, { doubleBarrel: true });
                              secBtns.push(`<button class="btn btn-xs" data-roll-wpn-dmg="${esc(w.uid)}" data-crit="0" data-mode="doubleBarrel">💥 2 Canos (${esc(dbP.baseLabel)})</button>`);
                              secBtns.push(`<button class="btn btn-xs btn-danger" data-roll-wpn-dmg="${esc(w.uid)}" data-crit="1" data-mode="doubleBarrel">⚡ Crít. 2 Canos (${esc(dbP.critLabel)})</button>`);
                            }
                          }
                          if (w.catalogId === 'pistola_pesada') {
                            secBtns.push(`<button class="btn btn-xs btn-accent-outline" data-roll-atk="${esc(w.uid)}" data-attr="${attrKey}" data-bonus="${atkBonus}" data-crit-min="${wp.critMin}" data-no-prof="${hasProf ? '0' : '1'}" data-extra-dice="-1" data-name="${esc(w.name)} (1 Mão)" data-ammo-uid="${matchingAmmo ? esc(matchingAmmo.uid) : ''}">🎲 1 Mão (-1d20)</button>`);
                          }
                          if (wp.isAuto) {
                            secBtns.push(`<button class="btn btn-xs btn-accent-outline" data-roll-atk="${esc(w.uid)}" data-attr="${attrKey}" data-bonus="${atkBonus}" data-crit-min="${wp.critMin}" data-no-prof="${hasProf ? '0' : '1'}" data-extra-dice="${wp.hasCompensador ? 0 : -1}" data-name="${esc(w.name)} (Rajada)" data-ammo-uid="${matchingAmmo ? esc(matchingAmmo.uid) : ''}">🔥 Rajada${wp.hasCompensador ? '' : ' (-1d20)'}</button>`);
                            if (w.dmg && w.dmg !== '—') {
                              const bP = getWeaponCombatProfile(w, ch, { burst: true });
                              secBtns.push(`<button class="btn btn-xs" data-roll-wpn-dmg="${esc(w.uid)}" data-crit="0" data-mode="burst">🔥 Dano Rajada (${esc(bP.baseLabel)})</button>`);
                            }
                          }
                          if (String(w.dmg).includes('/') && w.catalogId !== 'cajado') {
                            const thP = getWeaponCombatProfile(w, ch, { twoHanded: true });
                            secBtns.push(`<button class="btn btn-xs" data-roll-wpn-dmg="${esc(w.uid)}" data-crit="0" data-mode="twoHanded">💥 2 Mãos (${esc(thP.baseLabel)})</button>`);
                          }
                          if (w.catalogId === 'baioneta') {
                            const fbP = getWeaponCombatProfile(w, ch, { fixedBayonet: true });
                            secBtns.push(`<button class="btn btn-xs" data-roll-wpn-dmg="${esc(w.uid)}" data-crit="0" data-mode="fixedBayonet">💥 Fixada (${esc(fbP.baseLabel)})</button>`);
                          }
                          if (w.catalogId === 'dupla_obsessiva') {
                            secBtns.push(`<button class="btn btn-xs btn-accent-outline" data-roll-atk="${esc(w.uid)}" data-attr="${attrKey}" data-bonus="${atkBonus}" data-crit-min="18" data-no-prof="${hasProf ? '0' : '1'}" data-extra-dice="0" data-name="${esc(w.name)} (Frenesi)" data-ammo-uid="">🔥 Frenesi (18+)</button>`);
                            const frP = getWeaponCombatProfile(w, ch, { frenzy: true });
                            secBtns.push(`<button class="btn btn-xs btn-danger" data-roll-wpn-dmg="${esc(w.uid)}" data-crit="0" data-mode="frenzy">🔥 Dano Frenesi (${esc(frP.baseLabel)})</button>`);
                          }
                          return secBtns.length > 0 ? `<div class="attack-modes-row">${secBtns.join('')}</div>` : '';
                        })()}
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>

        <div class="panel" id="conditions-panel">
          <div class="panel-header" style="flex-wrap:wrap;gap:6px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <h3 class="panel-title">⚠ Condições</h3>
              <span class="tag ${(ch.conditions || []).length > 0 ? 'tag-danger' : ''}" id="cond-count-tag">${(ch.conditions || []).length} ativa(s)</span>
            </div>
            <div style="display:flex;gap:6px;align-items:center;">
              ${(ch.conditions || []).length > 0 ? `<button class="btn btn-xs btn-danger" id="cond-clear-all">Limpar</button>` : ''}
              <input type="text" id="cond-search" placeholder="Filtrar condição..." value="${esc(state.filters.condQuery || '')}" style="max-width:150px;padding:4px 8px;font-size:12px;" />
            </div>
          </div>
          <div id="cond-active-summary"></div>
          <div class="badges-row" style="margin-bottom:8px;" id="cond-cat-tabs">
            ${['all', 'Medo', 'Mental', 'Físico', 'Movimento', 'Paralisia', 'Sentidos', 'Dano', 'Fadiga', 'Defesa']
              .map((cat) => `<button class="btn btn-xs ${(state.filters.condCat || 'all') === cat ? 'btn-primary' : ''}" data-cond-cat="${cat}">${cat === 'all' ? 'Todas' : cat}</button>`)
              .join('')}
          </div>
          <div class="cond-pills-grid" id="cond-pills-list"></div>
        </div>
      </div>

      <div class="panel">
        <div class="panel-header">
          <h3 class="panel-title">Perícias (28)</h3>
          <input type="text" id="skill-search" placeholder="Filtrar perícia..." value="${esc(state.filters.skillQuery)}" style="max-width:210px;" />
        </div>
        <div class="skills-table-wrap">
          <table class="tactical-table">
            <thead>
              <tr>
                <th>Perícia</th>
                <th>Atrib.</th>
                <th>Treino</th>
                <th>Outros</th>
                <th>Total</th>
                <th>Rolar</th>
              </tr>
            </thead>
            <tbody id="skills-tbody"></tbody>
          </table>
        </div>
      </div>
    </div>
  `;

  function renderSkillsRows(curD) {
    const tbody = root.querySelector('#skills-tbody');
    if (!tbody) return;
    const sq2 = state.filters.skillQuery.toLowerCase();
    const list = D.PERICIAS.filter((p) => !sq2 || p.name.toLowerCase().includes(sq2));
    tbody.innerHTML = list.map((p) => {
      const st = ch.skills[p.id] || { tier: 0, other: 0 };
      const loadPen = p.carga && (curD.overburdened || curD.overMaxCarry) ? -5 : 0;
      const equipBonus = getEquipSkillBonus(ch, p.id);
      const hasKit = p.kit ? hasKitForSkill(ch, p.id) : false;
      const total = Number(st.tier || 0) + Number(st.other || 0) + equipBonus + loadPen;
      const attrVal = ch.attrs[p.attr.toLowerCase()] ?? 1;
      return `
        <tr>
          <td>
            <strong>${esc(p.name)}</strong>
            <span class="skill-flags">
              ${p.onlyTrained ? `<span class="skill-flag" title="Somente Treinada">T</span>` : ''}
              ${p.carga ? `<span class="skill-flag" title="Sofre Penalidade de Carga">C</span>` : ''}
              ${p.kit ? `<span class="skill-flag" style="${hasKit ? 'border-color:var(--success);color:var(--success);' : ''}" title="${hasKit ? 'Kit de Perícia no inventário' : 'Requer Kit (-5 sem kit)'}">${hasKit ? 'K✓' : 'K'}</span>` : ''}
            </span>
          </td>
          <td class="mono muted">${p.attr.toUpperCase()} (${attrVal})</td>
          <td>
            <select data-skill-tier="${p.id}" style="width:auto;padding:4px 6px;font-size:12px;">
              <option value="0" ${st.tier === 0 ? 'selected' : ''}>Destr. (+0)</option>
              <option value="5" ${st.tier === 5 ? 'selected' : ''}>Treinado (+5)</option>
              <option value="10" ${st.tier === 10 ? 'selected' : ''}>Veterano (+10)</option>
              <option value="15" ${st.tier === 15 ? 'selected' : ''}>Expert (+15)</option>
            </select>
          </td>
          <td>
            <input type="number" data-skill-other="${p.id}" value="${st.other || 0}" style="width:62px;padding:4px 6px;text-align:center;" />
          </td>
          <td class="mono" style="font-weight:700;color:var(--accent);" title="${equipBonus ? `Inclui +${equipBonus} de utensílio/vestimenta equipado` : ''}">${total >= 0 ? '+' + total : total}${equipBonus ? ` <span class="muted" style="font-size:10px;font-weight:400;">(+${equipBonus} eq)</span>` : ''}</td>
          <td>
            <button class="btn btn-xs" data-roll-skill="${p.id}">🎲</button>
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-skill-tier]').forEach((sel) => {
      sel.onchange = async () => {
        const sid = sel.dataset.skillTier;
        if (!ch.skills[sid]) ch.skills[sid] = { tier: 0, other: 0 };
        ch.skills[sid].tier = Number(sel.value);
        await saveActiveChar(true);
        renderSkillsRows(computeDerived(ch));
      };
    });
    tbody.querySelectorAll('[data-skill-other]').forEach((inp) => {
      inp.onchange = async () => {
        const sid = inp.dataset.skillOther;
        if (!ch.skills[sid]) ch.skills[sid] = { tier: 0, other: 0 };
        ch.skills[sid].other = Number(inp.value) || 0;
        await saveActiveChar(true);
        renderSkillsRows(computeDerived(ch));
      };
    });
    tbody.querySelectorAll('[data-roll-skill]').forEach((btn) => {
      btn.onclick = () => {
        const sid = btn.dataset.rollSkill;
        const p = D.PERICIAS.find((x) => x.id === sid);
        const st = ch.skills[sid] || { tier: 0, other: 0 };
        const loadPen = p.carga && (curD.overburdened || curD.overMaxCarry) ? -5 : 0;
        const equipBonus = getEquipSkillBonus(ch, sid);
        const bonus = Number(st.tier || 0) + Number(st.other || 0) + equipBonus + loadPen;
        rollOrdemDice(ch.attrs[p.attr.toLowerCase()], bonus, p.name, p.onlyTrained && st.tier === 0 ? 'Aviso: perícia exige treinamento' : '', 20, { attrKey: p.attr.toLowerCase(), skillId: p.id, isAttack: false });
      };
    });
  }

  function renderConditionsPanel() {
    const activeIds = ch.conditions || [];
    const sumEl = root.querySelector('#cond-active-summary');
    const listEl = root.querySelector('#cond-pills-list');
    const countTag = root.querySelector('#cond-count-tag');
    if (!sumEl || !listEl) return;

    if (countTag) {
      countTag.textContent = `${activeIds.length} ativa(s)`;
      countTag.className = `tag ${activeIds.length > 0 ? 'tag-danger' : ''}`;
    }

    const activeObjs = activeIds.map((id) => (D.CONDICOES || []).find((c) => c.id === id)).filter(Boolean);
    sumEl.innerHTML = activeObjs.length > 0
      ? `<div class="cond-active-list">${activeObjs.map((c) => `
          <div class="cond-active-item">
            <div>
              <strong style="color:#8f1818;">${esc(c.name)}</strong> <span class="muted">(${esc(c.cat)})</span>:
              <span>${esc(c.desc)}</span>
            </div>
            <button class="btn btn-xs btn-danger" data-toggle-cond="${esc(c.id)}" title="Remover condição">✕</button>
          </div>`).join('')}</div>`
      : '';

    const cq = (state.filters.condQuery || '').toLowerCase();
    const ccat = state.filters.condCat || 'all';
    const filtered = (D.CONDICOES || []).filter((c) => {
      if (ccat !== 'all' && c.cat !== ccat) return false;
      if (cq && !c.name.toLowerCase().includes(cq) && !c.desc.toLowerCase().includes(cq)) return false;
      return true;
    });

    listEl.innerHTML = filtered.map((c) => {
      const isAct = activeIds.includes(c.id);
      return `<button class="cond-pill ${isAct ? 'active' : ''}" data-toggle-cond="${esc(c.id)}" title="${esc(c.desc)}">${isAct ? '⚠ ' : ''}${esc(c.name)}</button>`;
    }).join('') || `<span class="muted" style="font-size:12px;">Nenhuma condição encontrada.</span>`;

    root.querySelectorAll('[data-toggle-cond]').forEach((btn) => {
      btn.onclick = async () => {
        const cid = btn.dataset.toggleCond;
        if (!ch.conditions) ch.conditions = [];
        if (ch.conditions.includes(cid)) ch.conditions = ch.conditions.filter((x) => x !== cid);
        else ch.conditions.push(cid);
        await saveActiveChar(true);
        renderSheet();
      };
    });
  }

  renderConditionsPanel();

  const condSearch = root.querySelector('#cond-search');
  if (condSearch) {
    condSearch.oninput = (e) => {
      state.filters.condQuery = e.target.value;
      renderConditionsPanel();
    };
  }
  const condClear = root.querySelector('#cond-clear-all');
  if (condClear) {
    condClear.onclick = async () => {
      ch.conditions = [];
      await saveActiveChar(true);
      renderSheet();
    };
  }
  root.querySelectorAll('[data-cond-cat]').forEach((b) => {
    b.onclick = () => {
      state.filters.condCat = b.dataset.condCat;
      root.querySelectorAll('[data-cond-cat]').forEach((x) => x.classList.toggle('btn-primary', x.dataset.condCat === state.filters.condCat));
      renderConditionsPanel();
    };
  });

  renderSkillsRows(d);

  root.querySelector('#skill-search').oninput = (e) => {
    state.filters.skillQuery = e.target.value;
    renderSkillsRows(d);
  };

  root.querySelectorAll('[data-attr-mod]').forEach((b) => {
    b.onclick = async () => {
      const k = b.dataset.attrMod;
      const delta = Number(b.dataset.delta);
      ch.attrs[k] = Math.max(-3, Math.min(5, (ch.attrs[k] ?? 1) + delta));
      await saveActiveChar(true);
      renderSheet();
    };
  });

  root.querySelectorAll('[data-roll-attr]').forEach((el) => {
    el.onclick = () => {
      const k = el.dataset.rollAttr;
      rollOrdemDice(ch.attrs[k], 0, `Teste de ${k.toUpperCase()}`, '', 20, { attrKey: k });
    };
  });

  root.querySelectorAll('[data-skill-tier]').forEach((sel) => {
    sel.onchange = async () => {
      const sid = sel.dataset.skillTier;
      if (!ch.skills[sid]) ch.skills[sid] = { tier: 0, other: 0 };
      ch.skills[sid].tier = Number(sel.value);
      await saveActiveChar(true);
      renderOverviewTab(root, ch, computeDerived(ch));
    };
  });

  root.querySelectorAll('[data-skill-other]').forEach((inp) => {
    inp.onchange = async () => {
      const sid = inp.dataset.skillOther;
      if (!ch.skills[sid]) ch.skills[sid] = { tier: 0, other: 0 };
      ch.skills[sid].other = Number(inp.value) || 0;
      await saveActiveChar(true);
      renderOverviewTab(root, ch, computeDerived(ch));
    };
  });

  root.querySelectorAll('[data-roll-skill]').forEach((btn) => {
    btn.onclick = () => {
      const sid = btn.dataset.rollSkill;
      const p = D.PERICIAS.find((x) => x.id === sid);
      const st = ch.skills[sid] || { tier: 0, other: 0 };
      const loadPen = p.carga && (d.overburdened || d.overMaxCarry) ? -5 : 0;
      const equipBonus = getEquipSkillBonus(ch, sid);
      const bonus = Number(st.tier || 0) + Number(st.other || 0) + equipBonus + loadPen;
      rollOrdemDice(ch.attrs[p.attr.toLowerCase()], bonus, p.name, p.onlyTrained && st.tier === 0 ? 'Aviso: perícia exige treinamento' : '', 20, { attrKey: p.attr.toLowerCase(), skillId: p.id, isAttack: false });
    };
  });

  root.querySelectorAll('[data-roll-atk]').forEach((btn) => {
    btn.onclick = async () => {
      const attrVal = ch.attrs[btn.dataset.attr] ?? 1;
      const bonus = Number(btn.dataset.bonus) || 0;
      if (d.useAmmoCount && btn.dataset.ammoUid) {
        const ammoIt = (ch.inventory || []).find((it) => it.uid === btn.dataset.ammoUid);
        if (ammoIt && (ammoIt.ammoCurrent ?? 0) > 0) {
          const wName = btn.dataset.name || '';
          const ammoCost = wName.includes('(Rajada)') ? 3 : wName.includes('(2 Canos)') ? 2 : 1;
          ammoIt.ammoCurrent = Math.max(0, (ammoIt.ammoCurrent ?? 0) - ammoCost);
          await saveActiveChar(true);
          renderOverviewTab(root, ch, computeDerived(ch));
        }
      }
      const critMin = Number(btn.dataset.critMin) || 20;
      const noProf = btn.dataset.noProf === '1';
      const extraDice = Number(btn.dataset.extraDice) || 0;
      const penParts = [`Margem de Crítico: ${critMin}+`];
      if (noProf) penParts.push('Sem Proficiência (-2d20)');
      if (extraDice < 0) penParts.push(`Penalidade (${extraDice}d20)`);
      rollOrdemDice(attrVal + (noProf ? -2 : 0) + extraDice, bonus, `Ataque: ${btn.dataset.name}`, penParts.join(' · '), critMin, { attrKey: btn.dataset.attr, skillId: btn.dataset.attr === 'agi' ? 'pontaria' : 'luta', isAttack: true, isMeleeAttack: btn.dataset.attr === 'for', rollType: 'ataque' });
    };
  });

  root.querySelectorAll('[data-roll-wpn-dmg]').forEach((btn) => {
    btn.onclick = () => {
      const w = (ch.inventory || []).find((x) => x.uid === btn.dataset.rollWpnDmg);
      const mode = btn.dataset.mode || '';
      const opts = mode ? { [mode]: true } : {};
      if (w) rollWeaponDamage(w, ch, btn.dataset.crit === '1', opts);
    };
  });

  root.querySelectorAll('[data-roll-dmg]').forEach((btn) => {
    btn.onclick = () => rollDamageFormula(btn.dataset.rollDmg, btn.dataset.name);
  });
}

// =========================================================================
// ABA 2: HABILIDADES, PODERES GERAIS & TRANSCENDER


export function openMonstruosoElementModal(ch, onDone) {
  if (!ch) return;
  openChoiceModal({
    title: 'Trilha Monstruoso — Elemento do Outro Lado',
    subtitle: 'Define seu elemento de Monstruoso (e afinidade automática ao atingir NEX 50%) e libera a troca opcional do atributo usado para PE/PD (e DT em Ocultista).',
    options: [
      { value: 'sangue', label: 'Sangue', tag: 'Força (FOR)', desc: 'Usa FOR para PE/PD (e DT se Ocultista).' },
      { value: 'morte', label: 'Morte', tag: 'Vigor (VIG)', desc: 'Usa VIG para PE/PD (e DT se Ocultista).' },
      { value: 'conhecimento', label: 'Conhecimento', tag: 'Intelecto (INT)', desc: 'Usa INT para PE/PD (e DT se Ocultista).' },
      { value: 'energia', label: 'Energia', tag: 'Agilidade (AGI)', desc: 'Usa AGI para PE/PD (e DT se Ocultista); +6m desl. no Especialista.' }
    ],
    maxSelect: 1,
    initial: ch.customChoices?.monstruosoElement ? [ch.customChoices.monstruosoElement] : [],
    onConfirm: async (val) => {
      if (!ch.customChoices) ch.customChoices = {};
      ch.customChoices.monstruosoElement = val;
      syncMonstruosoAffinity(ch);
      const isDraft = Boolean(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft);
      if (!isDraft) {
        await saveActiveChar(true);
        updateThemeForActive();
        renderSheet();
      }
      if (typeof onDone === 'function') onDone();
    }
  });
}


export function promptPowerChoice(ch, id, onDone, isAppend = false) {
  if (!ch.customChoices) ch.customChoices = {};
  if (id === 'flashback') {
    openChoiceModal({
      title: 'Flashback — Segunda Origem',
      subtitle: 'Escolha a segunda origem cujo poder você recebe:',
      options: D.ORIGENS.map((o) => ({ value: o.name + ' (' + o.power + ')', label: o.name, tag: o.power, desc: o.desc })),
      maxSelect: 1,
      initial: ch.customChoices.flashback ? [ch.customChoices.flashback] : [],
      onConfirm: async (val) => {
        ch.customChoices.flashback = val;
        if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true);
        const fbOrig = resolveFlashbackOrigin(ch);
        if (fbOrig && ['exorcizado', 'treinado_hell_hunters'].includes(fbOrig.id)) {
          promptPowerChoice(ch, fbOrig.id, onDone, true);
          return;
        }
        onDone();
      }
    });
  } else if (id === 'exorcizado') {
    openChoiceModal({
      title: 'Exorcizado — Elemento da Resistência (RD 10)',
      subtitle: 'Escolha o elemento contra o qual você recebe RD 10:',
      options: ['conhecimento', 'energia', 'morte', 'sangue'].map((el) => ({ value: el, label: D.ELEMENTS[el].name, tag: 'RD 10', desc: D.ELEMENTS[el].motto })),
      maxSelect: 1,
      initial: ch.customChoices.exorcizado ? [ch.customChoices.exorcizado] : [],
      onConfirm: async (val) => {
        ch.customChoices.exorcizado = val;
        if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true);
        toast(`Exorcizado: RD 10 contra ${D.ELEMENTS[val]?.name || val}!`);
        onDone();
      }
    });
  } else if (id === 'treinado_hell_hunters') {
    openChoiceModal({
      title: 'Treinado pelos Hell Hunters — Foco de Treinamento',
      subtitle: 'Escolha o foco do treinamento:',
      options: [
        { value: 'luta_fortitude', label: 'Luta & Fortitude (+PV)', tag: '+PV', desc: 'Recebe +2 PV (+1 PV a cada 10% NEX).' },
        { value: 'pontaria_reflexos', label: 'Pontaria & Reflexos (+PE)', tag: '+PE', desc: 'Recebe +1 PE (+1 PE a cada 10% NEX).' }
      ],
      maxSelect: 1,
      initial: ch.customChoices.treinado_hell_hunters ? [ch.customChoices.treinado_hell_hunters] : [],
      onConfirm: async (val) => {
        ch.customChoices.treinado_hell_hunters = val;
        if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true);
        onDone();
      }
    });
  } else if (id === 'perito_base') {
    const maxP = 2;
    openChoiceModal({
      title: 'Perito — Escolher Perícias',
      subtitle: 'Escolha 2 perícias (exceto Luta e Pontaria) para usar Perito:',
      options: D.PERICIAS.filter((p) => p.id !== 'luta' && p.id !== 'pontaria').map((p) => ({ value: p.id, label: p.name, tag: p.attr })),
      maxSelect: maxP,
      initial: (ch.customChoices.perito || []).slice(0, 2),
      onConfirm: async (vals) => { ch.customChoices.perito = vals; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'treinamento_pericia') {
    const existing = Array.isArray(ch.customChoices.treinamento_pericia) ? ch.customChoices.treinamento_pericia : [];
    openChoiceModal({
      title: 'Treinamento em Perícia — Escolher 2 Perícias',
      subtitle: 'As perícias escolhidas sobem automaticamente para o grau permitido pelo seu NEX/Nível.',
      options: D.PERICIAS.map((p) => ({ value: p.id, label: p.name, tag: p.attr })),
      maxSelect: 2,
      initial: isAppend ? [] : existing.slice(-2),
      onConfirm: async (vals) => {
        ch.customChoices.treinamento_pericia = isAppend ? [...existing, ...vals] : vals;
        const dNow = computeDerived(ch);
        const targetTier = dNow.effNex >= 70 ? 15 : dNow.effNex >= 35 ? 10 : 5;
        for (const sid of vals) {
          if (!ch.skills[sid]) ch.skills[sid] = { tier: 0, other: 0 };
          if ((ch.skills[sid].tier || 0) < targetTier) ch.skills[sid].tier = targetTier;
        }
        if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true);
        toast('Perícias treinadas atualizadas na ficha!');
        onDone();
      }
    });
  } else if (id === 'foco_em_pericia') {
    const prev = ch.customChoices.foco_em_pericia;
    const existing = Array.isArray(prev) ? prev : prev ? [prev] : [];
    openChoiceModal({
      title: 'Foco em Perícia — Escolher Perícia (+1d20)',
      subtitle: 'Escolha uma perícia (exceto Luta e Pontaria) para rolar +1d20 (repetível para múltiplas perícias).',
      options: D.PERICIAS.filter((p) => p.id !== 'luta' && p.id !== 'pontaria').map((p) => ({
        value: p.id,
        label: p.name,
        tag: existing.includes(p.id) ? `${p.attr} · Já focado` : p.attr
      })),
      maxSelect: 1,
      initial: isAppend ? [] : existing.slice(-1),
      onConfirm: async (val) => {
        ch.customChoices.foco_em_pericia = isAppend ? [...existing, val] : (existing.length > 1 ? [...existing.slice(0, -1), val] : [val]);
        if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true);
        onDone();
      }
    });
  } else if (id === 'acostumado_maldicao') {
    openChoiceModal({
      title: 'Acostumado a Maldição — Escolher Elemento',
      subtitle: 'Escolha o elemento cuja perda de SAN por maldições é reduzida pela metade:',
      options: ['conhecimento', 'energia', 'morte', 'sangue'].map((el) => ({ value: D.ELEMENTS[el].name, label: D.ELEMENTS[el].name, desc: D.ELEMENTS[el].motto })),
      maxSelect: 1,
      initial: ch.customChoices.acostumado_maldicao ? [ch.customChoices.acostumado_maldicao] : [],
      onConfirm: async (val) => { ch.customChoices.acostumado_maldicao = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'parceiro') {
    openChoiceModal({
      title: 'Parceiro — Tipo de Aliado',
      subtitle: 'Escolha o tipo do seu parceiro aliado fiel:',
      options: ['Combatente', 'Médico', 'Investigador', 'Ocultista', 'Atirador', 'Guardião', 'Informante'].map((t) => ({ value: t, label: t })),
      maxSelect: 1,
      initial: ch.customChoices.parceiro ? [ch.customChoices.parceiro] : [],
      onConfirm: async (val) => { ch.customChoices.parceiro = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'expansao_conhecimento') {
    const otherClassOpts = [];
    for (const cid of ['combatente', 'especialista', 'ocultista']) {
      if (cid === ch.classId) continue;
      const cObj = D.CLASSES[cid];
      for (const pw of cObj?.powers || []) {
        if (pw.isTranscend) continue;
        const reqStr = formatPowerReq(pw.req);
        otherClassOpts.push({
          value: `${cid}:${pw.id}`,
          label: `${pw.name} (${cObj.name})`,
          tag: reqStr || cObj.name,
          desc: pw.desc
        });
      }
    }
    const expPp = (ch.paranormalPowers || []).find((x) => x.id === 'expansao_conhecimento');
    const hasExpAffinity = Boolean(expPp?.affinity && ch.nex >= 50 && ch.affinity === 'conhecimento');
    const maxExp = hasExpAffinity ? 2 : 1;
    const rawCur = ch.customChoices.expansao_conhecimento;
    const curList = Array.isArray(rawCur) ? rawCur : (rawCur?.id ? [rawCur] : []);
    const initialVals = curList.filter((x) => x?.classId && x?.id).map((x) => `${x.classId}:${x.id}`).slice(0, maxExp);
    openChoiceModal({
      title: 'Expansão de Conhecimento — Poder de Outra Classe',
      subtitle: maxExp === 2
        ? 'Com Afinidade, escolha até 2 poderes de classe que não pertençam à sua classe atual:'
        : 'Escolha 1 poder de classe que não pertença à sua classe atual:',
      options: otherClassOpts,
      maxSelect: maxExp,
      initial: initialVals,
      onConfirm: async (val) => {
        const vals = (Array.isArray(val) ? val : val ? [val] : []).filter(Boolean);
        const picked = [];
        for (const v of vals) {
          const [cid, pid] = String(v).split(':');
          const cObj = D.CLASSES[cid];
          const pwObj = (cObj?.powers || []).find((x) => x.id === pid);
          if (pwObj) {
            picked.push({
              id: pwObj.id,
              classId: cid,
              className: cObj.name,
              name: pwObj.name,
              desc: pwObj.desc
            });
          }
        }
        if (picked.length > 0) {
          ch.customChoices.expansao_conhecimento = picked;
          if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true);
          toast(`Expansão de Conhecimento: ${picked.map((p) => `"${p.name}" (${p.className})`).join(' e ')}!`);
          const subChoiceIds = ['flashback', 'treinamento_militarizado', 'mochila_utilidades', 'treinamento_pericia', 'acostumado_maldicao', 'especialista_elemento', 'ritual_predileto', 'foco_em_pericia', 'parceiro', 'habilidade_aprimorada'];
          const needsSub = picked.find((p) => subChoiceIds.includes(p.id) && !ch.customChoices[p.id]);
          if (needsSub) {
            promptPowerChoice(ch, needsSub.id, onDone, true);
            return;
          }
        }
        onDone();
      }
    });
  } else if (id === 'resistir_elemento') {
    const resList = (ch.paranormalPowers || []).filter((x) => x.id === 'resistir_elemento');
    const targetEntry = isAppend ? resList[resList.length - 1] : resList[0];
    const otherRes = resList.filter((x) => x !== targetEntry);
    openChoiceModal({
      title: 'Resistir a Elemento — Escolher Elemento',
      subtitle: 'Escolha o elemento contra o qual você recebe RD 10 (escolher novamente o elemento da sua Afinidade aumenta para RD 20):',
      options: ['conhecimento', 'energia', 'morte', 'sangue'].map((el) => {
        const prev = otherRes.find((x) => (x.choice || x.element) === el);
        const canAff = Boolean(prev && !prev.affinity && ch.nex >= 50 && ch.affinity === el);
        const alreadyAff = Boolean(prev && prev.affinity);
        return {
          value: el,
          label: D.ELEMENTS[el].name,
          tag: canAff ? '✦ Aprimorar (RD 20)' : alreadyAff ? 'Já possui RD 20' : prev ? 'Já possui RD 10' : 'RD 10',
          desc: D.ELEMENTS[el].motto
        };
      }),
      maxSelect: 1,
      initial: targetEntry?.choice ? [targetEntry.choice] : [],
      onConfirm: async (val) => {
        const prev = otherRes.find((x) => (x.choice || x.element) === val);
        if (isAppend && prev && !prev.affinity && ch.nex >= 50 && ch.affinity === val) {
          prev.affinity = true;
          const idx = (ch.paranormalPowers || []).indexOf(targetEntry);
          if (idx >= 0) ch.paranormalPowers.splice(idx, 1);
          toast(`Resistir a Elemento (${D.ELEMENTS[val]?.name || val}) aprimorado com Afinidade (RD 20)!`);
        } else if (targetEntry) {
          targetEntry.choice = val;
          targetEntry.element = val;
          toast(`Resistência elemental definida: ${D.ELEMENTS[val]?.name || val} (RD 10)!`);
        }
        ch.customChoices.resistir_elemento = (ch.paranormalPowers || [])
          .filter((x) => x.id === 'resistir_elemento' && x.choice)
          .map((x) => D.ELEMENTS[x.choice]?.name || x.choice);
        if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true);
        onDone();
      }
    });
  } else if (id === 'especialista_elemento') {
    openChoiceModal({
      title: 'Especialista em Elemento',
      subtitle: 'Escolha o elemento (+2 na DT dos rituais desse elemento):',
      options: ['conhecimento', 'energia', 'morte', 'sangue'].map((el) => ({ value: D.ELEMENTS[el].name, label: D.ELEMENTS[el].name, desc: D.ELEMENTS[el].motto })),
      maxSelect: 1,
      initial: ch.customChoices.especialista_elemento ? [ch.customChoices.especialista_elemento] : [],
      onConfirm: async (val) => { ch.customChoices.especialista_elemento = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'ritual_predileto') {
    const knownRits = (ch.rituals || []).map((rid) => D.RITUAIS.find((r) => r.id === rid)).filter(Boolean);
    if (knownRits.length === 0) {
      toast('Aprenda ao menos 1 ritual primeiro para escolher o Ritual Predileto.');
      return;
    }
    openChoiceModal({
      title: 'Ritual Predileto (-1 PE)',
      subtitle: 'Escolha um ritual conhecido para reduzir o custo em -1 PE:',
      options: knownRits.map((r) => ({ value: r.name, label: r.name, tag: `${r.circle}º · ${r.element}`, desc: r.desc })),
      maxSelect: 1,
      initial: ch.customChoices.ritual_predileto ? [ch.customChoices.ritual_predileto] : [],
      onConfirm: async (val) => { ch.customChoices.ritual_predileto = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'habilidade_aprimorada') {
    const dNow = computeDerived(ch);
    const abOpts = [];
    if (dNow.origem) abOpts.push({ value: dNow.origem.power, label: dNow.origem.power, tag: 'Origem', desc: dNow.origem.desc });
    if (dNow.cls?.baseAbility) abOpts.push({ value: dNow.cls.baseAbility.name, label: dNow.cls.baseAbility.name, tag: 'Classe', desc: dNow.cls.baseAbility.desc });
    for (const pid of ch.classPowers || []) {
      const pw = (dNow.cls?.powers || []).find((x) => x.id === pid);
      if (pw) abOpts.push({ value: pw.name, label: pw.name, tag: 'Poder de Classe', desc: pw.desc });
    }
    openChoiceModal({
      title: 'Habilidade Aprimorada (-1 PE)',
      subtitle: 'Escolha a habilidade de Origem ou Classe cujo custo em PE é reduzido em -1 (mín. 1):',
      options: abOpts,
      maxSelect: 1,
      initial: ch.customChoices.habilidade_aprimorada ? [ch.customChoices.habilidade_aprimorada] : [],
      onConfirm: async (val) => { ch.customChoices.habilidade_aprimorada = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'treinamento_militarizado') {
    openChoiceModal({
      title: 'Treinamento Militarizado — Escolher Benefício',
      subtitle: 'Escolha qual benefício do Treinamento Militarizado você deseja receber:',
      options: [
        { value: 'armas_pesadas', label: 'Proficiência com Armas Pesadas', tag: 'Proficiência', desc: 'Usa armas pesadas sem sofrer penalidade de -2d20 nos ataques.' },
        { value: 'tatica_iniciativa', label: '+2 em Tática e Iniciativa', tag: 'Perícias (+2)', desc: 'Recebe +2 automático nos testes de Tática e Iniciativa.' }
      ],
      maxSelect: 1,
      initial: ch.customChoices.treinamento_militarizado ? [ch.customChoices.treinamento_militarizado] : [],
      onConfirm: async (val) => { ch.customChoices.treinamento_militarizado = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); toast('Treinamento Militarizado configurado!'); onDone(); }
    });
  } else if (id === 'mochila_utilidades') {
    const nonWeapons = D.ITEMS_CATALOG.filter((it) => it.type !== 'arma');
    openChoiceModal({
      title: 'Mochila de Utilidades — Item Favorito',
      subtitle: 'Escolha 1 item (exceto armas) para contar como 1 categoria abaixo e ocupar 1 espaço a menos:',
      options: nonWeapons.map((it) => ({ value: it.name, label: it.name, tag: `Cat ${getCatRoman(it.cat)} · ${it.weight} esp.` })),
      maxSelect: 1,
      initial: ch.customChoices.mochila_utilidades ? [ch.customChoices.mochila_utilidades] : [],
      onConfirm: async (val) => { ch.customChoices.mochila_utilidades = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'a_favorita') {
    const wpns = D.ITEMS_CATALOG.filter((it) => it.type === 'arma');
    openChoiceModal({
      title: 'A Favorita (Aniquilador) — Arma Favorita',
      subtitle: 'Escolha sua arma favorita (categoria reduzida em I):',
      options: wpns.map((it) => ({ value: it.name, label: it.name, tag: `Cat ${getCatRoman(it.cat)} · ${it.dmg || '—'}` })),
      maxSelect: 1,
      initial: ch.customChoices.a_favorita ? [ch.customChoices.a_favorita] : [],
      onConfirm: async (val) => { ch.customChoices.a_favorita = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'operario') {
    const wpns = D.ITEMS_CATALOG.filter((it) => it.type === 'arma' && it.prof !== 'pesada');
    openChoiceModal({
      title: 'Operário — Ferramenta de Trabalho',
      subtitle: 'Escolha 1 arma simples ou tática (+1 ataque, dano e margem de ameaça):',
      options: wpns.map((it) => ({ value: it.name, label: it.name, tag: it.dmg || '—' })),
      maxSelect: 1,
      initial: ch.customChoices.operario ? [ch.customChoices.operario] : [],
      onConfirm: async (val) => { ch.customChoices.operario = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  } else if (id === 'monstruoso_el') {
    openMonstruosoElementModal(ch, () => onDone());
  } else if (id === 'engenheiro') {
    const nonWeapons = D.ITEMS_CATALOG.filter((it) => it.type !== 'arma');
    openChoiceModal({
      title: 'Engenheiro — Ferramenta Favorita',
      subtitle: 'Escolha 1 item (exceto armas) para contar como 1 categoria abaixo:',
      options: nonWeapons.map((it) => ({ value: it.name, label: it.name, tag: `Cat ${getCatRoman(it.cat)}` })),
      maxSelect: 1,
      initial: ch.customChoices.engenheiro ? [ch.customChoices.engenheiro] : [],
      onConfirm: async (val) => { ch.customChoices.engenheiro = val; if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true); onDone(); }
    });
  }
}

export function renderPowersTab(root, ch, d) {
  const cls = d.cls;
  const tracks = cls.tracks || [];
  const pView = state.filters.powersView || 'all';
  const cc = ch.customChoices || {};
  const cpSet = new Set(ch.classPowers || []);
  const expPickedList = Array.isArray(cc.expansao_conhecimento)
    ? cc.expansao_conhecimento.filter((x) => x?.id)
    : (cc.expansao_conhecimento?.id ? [cc.expansao_conhecimento] : []);
  expPickedList.forEach((ex) => cpSet.add(ex.id));
  const gpSet = new Set(ch.generalPowers || []);
  const ppList = ch.paranormalPowers || [];
  const spList = ch.sacrificePowers || [];

  const pendingChoices = [];
  if (ch.classId === 'especialista' && !(cc.perito || []).length) pendingChoices.push({ id: 'perito_base', name: 'Perito' });
  if (ch.origemId === 'operario' && !cc.operario) pendingChoices.push({ id: 'operario', name: 'Operário' });
  if (ch.origemId === 'engenheiro' && !cc.engenheiro) pendingChoices.push({ id: 'engenheiro', name: 'Engenheiro' });
  if (ch.trackId === 'aniquilador' && d.effNex >= 10 && !cc.a_favorita) pendingChoices.push({ id: 'a_favorita', name: 'A Favorita' });
  if ((cpSet.has('treinamento_militarizado') || gpSet.has('treinamento_militarizado')) && !cc.treinamento_militarizado) pendingChoices.push({ id: 'treinamento_militarizado', name: 'Treinamento Militarizado' });
  if (gpSet.has('foco_em_pericia') && !(Array.isArray(cc.foco_em_pericia) ? cc.foco_em_pericia.length : cc.foco_em_pericia)) pendingChoices.push({ id: 'foco_em_pericia', name: 'Foco em Perícia' });
  if ((gpSet.has('flashback') || cpSet.has('flashback')) && !cc.flashback) pendingChoices.push({ id: 'flashback', name: 'Flashback' });
  if (gpSet.has('parceiro') && !cc.parceiro) pendingChoices.push({ id: 'parceiro', name: 'Parceiro' });
  if (gpSet.has('habilidade_aprimorada') && !cc.habilidade_aprimorada) pendingChoices.push({ id: 'habilidade_aprimorada', name: 'Habilidade Aprimorada' });
  if (cpSet.has('treinamento_pericia') && !(cc.treinamento_pericia || []).length) pendingChoices.push({ id: 'treinamento_pericia', name: 'Treinamento em Perícia' });
  if (cpSet.has('mochila_utilidades') && !cc.mochila_utilidades) pendingChoices.push({ id: 'mochila_utilidades', name: 'Mochila de Utilidades' });
  if (cpSet.has('especialista_elemento') && !cc.especialista_elemento) pendingChoices.push({ id: 'especialista_elemento', name: 'Especialista em Elemento' });
  if (cpSet.has('ritual_predileto') && !cc.ritual_predileto) pendingChoices.push({ id: 'ritual_predileto', name: 'Ritual Predileto' });
  if ((cpSet.has('acostumado_maldicao') || gpSet.has('acostumado_maldicao')) && !cc.acostumado_maldicao) pendingChoices.push({ id: 'acostumado_maldicao', name: 'Acostumado a Maldição' });
  const expPpObj = ppList.find((x) => x.id === 'expansao_conhecimento');
  const expNeeded = expPpObj?.affinity && ch.nex >= 50 && ch.affinity === 'conhecimento' ? 2 : 1;
  if (expPpObj && expPickedList.length < expNeeded) pendingChoices.push({ id: 'expansao_conhecimento', name: expNeeded === 2 && expPickedList.length === 1 ? 'Expansão de Conhecimento (2º Poder)' : 'Expansão de Conhecimento' });
  if (ppList.some((x) => x.id === 'resistir_elemento') && !(cc.resistir_elemento || []).length) pendingChoices.push({ id: 'resistir_elemento', name: 'Resistir a Elemento' });
  if (d.isMonstruoso && !d.monEl) pendingChoices.push({ id: 'monstruoso_el', name: 'Monstruoso (Elemento)' });

  const cards = [];

  if (pView === 'all' || pView === 'class') {
    if (d.origem) {
      const origChoiceId = ch.origemId === 'operario' ? 'operario' : ch.origemId === 'engenheiro' ? 'engenheiro' : '';
      const origChoiceVal = origChoiceId ? cc[origChoiceId] : '';
      cards.push(`
        <div class="ability-card">
          <div class="ability-card-head">
            <h4>Origem: ${esc(d.origem.power)}</h4>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="tag">${esc(d.origem.name)}</span>
              ${origChoiceId ? `<button class="btn btn-xs ${origChoiceVal ? '' : 'btn-primary'}" data-choice-pw="${origChoiceId}">⚙ ${origChoiceVal ? esc(origChoiceVal) : 'Escolher'}</button>` : ''}
              ${['exorcizado', 'treinado_hell_hunters'].includes(d.origem.id) && origChoiceId !== d.origem.id ? `<button class="btn btn-xs ${cc[d.origem.id] ? '' : 'btn-primary'}" data-choice-pw="${d.origem.id}">⚙ ${d.origem.id === 'exorcizado' ? (cc.exorcizado ? esc(D.ELEMENTS[cc.exorcizado]?.name || cc.exorcizado) : 'Elemento') : (cc.treinado_hell_hunters === 'luta_fortitude' ? '+PV' : cc.treinado_hell_hunters === 'pontaria_reflexos' ? '+PE' : 'Foco')}</button>` : ''}
            </div>
          </div>
          <p>${esc(d.origem.desc)}</p>
        </div>
      `);
    }

    const fbOrig = resolveFlashbackOrigin(ch);
    if (fbOrig) {
      const fbPe = extractPeCost(fbOrig.desc);
      const fbHasSub = ['exorcizado', 'treinado_hell_hunters'].includes(fbOrig.id);
      const fbSubLbl = fbOrig.id === 'exorcizado'
        ? (cc.exorcizado ? (D.ELEMENTS[cc.exorcizado]?.name || cc.exorcizado) : '')
        : fbOrig.id === 'treinado_hell_hunters'
          ? (cc.treinado_hell_hunters === 'luta_fortitude' ? '+PV' : cc.treinado_hell_hunters === 'pontaria_reflexos' ? '+PE' : '')
          : '';
      cards.push(`
        <div class="ability-card" style="border-left:3px solid var(--accent);">
          <div class="ability-card-head">
            <h4>${esc(fbOrig.power)}</h4>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="tag tag-accent">Flashback · ${esc(fbOrig.name)}</span>
              ${fbPe > 0 ? `<button class="btn btn-xs btn-accent-outline" data-spend-pe="${fbPe}" data-spend-name="${esc(fbOrig.power)}">⚡ -${fbPe} ${d.usePD ? 'PD' : 'PE'}</button>` : ''}
              ${fbHasSub ? `<button class="btn btn-xs ${fbSubLbl ? '' : 'btn-primary'}" data-choice-pw="${fbOrig.id}">⚙ ${fbSubLbl ? esc(fbSubLbl) : 'Escolher'}</button>` : ''}
              <button class="btn btn-xs" data-choice-pw="flashback" title="Trocar origem do Flashback">⚙ Trocar</button>
            </div>
          </div>
          <p>${esc(fbOrig.desc)}</p>
        </div>
      `);
    }

    if (cls.baseAbility) {
      const c = extractPeCost(cls.baseAbility.desc);
      cards.push(`
        <div class="ability-card">
          <div class="ability-card-head">
            <h4>${esc(cls.baseAbility.name)}</h4>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <span class="tag tag-accent">Base da Classe</span>
              ${c > 0 ? `<button class="btn btn-xs btn-accent-outline" data-spend-pe="${c}" data-spend-name="${esc(cls.baseAbility.name)}">⚡ -${c} ${d.usePD ? 'PD' : 'PE'}</button>` : ''}
              ${ch.classId === 'especialista' ? `<button class="btn btn-xs" id="pw-perito-choice">⚙ ${cc.perito?.length ? esc(cc.perito.map(skillName).join(', ')) : 'Perícias'}</button>` : ''}
            </div>
          </div>
          <p>${esc(cls.baseAbility.desc)}</p>
        </div>
      `);
    }

    if (d.isMonstruoso && d.monEl) {
      const dailySteps = {
        monstruoso: {
          sangue: 'Consumir carne crua ou sangue fresco (ou provocar ferimento ritual) por dia para manter os bônus de Sangue ativos.',
          morte: 'Passar 1 hora em imobilidade absoluta, enterrado em cinzas ou em contato com Lodo fúnebre diariamente.',
          conhecimento: 'Dedicar 1 hora diária em silêncio escrevendo ou gravando sigilos e memórias para sustentar a mente alterada.',
          energia: 'Expor o corpo diariamente a descargas elétricas, fogo ou estímulos caóticos intensos para alimentar a instabilidade.'
        },
        monstruoso_es: {
          sangue: 'Experimento Diário (Sangue): submeter a musculatura a trauma controlado ou compostos orgânicos para manter o porte Grande, soma de FOR e PE por FOR.',
          morte: 'Experimento Diário (Morte): imersão em câmara fria/lodo ou privação temporal diária para manter PV temporários, soma de VIG e PE por VIG.',
          conhecimento: 'Experimento Diário (Conhecimento): sessão diária de condicionamento neural e registro de padrões para manter perícias extras, soma de INT e PE por INT.',
          energia: 'Experimento Diário (Energia): exposição diária a choques de alta voltagem ou campos eletromagnéticos para manter +6m de deslocamento, saque livre e PE por AGI.'
        },
        monstruoso_oc: {
          sangue: 'Escarificação Diária (Sangue): abrir cortes rituais na pele com sangue fresco; recupera 1d4 PE (10%), 1d6 PE (40%) ou 1d8 PE (65%+) e mantém PE/DT por FOR.',
          morte: 'Escarificação Diária (Morte): marcar a pele com cinzas frias ou lodo necrosante; recupera 1d4 PE (10%), 1d6 PE (40%) ou 1d8 PE (65%+) e mantém PE/DT por VIG.',
          conhecimento: 'Escarificação Diária (Conhecimento): gravar sigilos na própria pele em silêncio; recupera 1d4 PE (10%), 1d6 PE (40%) ou 1d8 PE (65%+) e mantém PE/DT por INT.',
          energia: 'Escarificação Diária (Energia): cauterizar marcas na pele com faíscas ou metal incandescente; recupera 1d4 PE (10%), 1d6 PE (40%) ou 1d8 PE (65%+) e mantém PE/DT por AGI.'
        }
      };
      const stepText = (dailySteps[d.monTrackId] && dailySteps[d.monTrackId][d.monEl]) || '';
      const elObj = D.ELEMENTS[d.monEl] || {};
      if (stepText) {
        cards.push(`
          <div class="ability-card" style="border-left:3px solid ${elObj.color || 'var(--accent)'};">
            <div class="ability-card-head">
              <h4>🕯 Etapa Diária — ${esc(elObj.name || d.monEl)}</h4>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <button class="btn btn-xs btn-accent-outline" id="pw-monstruoso-el">☣ ${esc(elObj.name || d.monEl)}</button>
                ${d.monAttrKey ? `<button class="btn btn-xs ${d.monSwapAttr ? 'btn-accent' : ''}" id="pw-monstruoso-swap">⇄ Atrib: ${d.monSwapAttr ? d.monAttrKey.toUpperCase() : 'Padrão'}</button>` : ''}
              </div>
            </div>
            <p>${esc(stepText)}</p>
          </div>
        `);
      }
    }

    if (d.track) {
      (d.isSurvivor ? ['2', '4'] : ['10', '40', '65', '99'])
        .filter((lvl) => (d.isSurvivor ? d.stage >= Number(lvl) : d.effNex >= Number(lvl)) && d.track.abilities[lvl])
        .forEach((lvl) => {
          const ab = d.track.abilities[lvl];
          const c = extractPeCost(ab.desc);
          const isFav = ch.trackId === 'aniquilador' && lvl === '10';
          cards.push(`
            <div class="ability-card">
              <div class="ability-card-head">
                <h4>${esc(ab.name)}</h4>
                <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                  <span class="tag tag-accent">${esc(d.track.name)} ${d.isSurvivor ? `Est. ${lvl}` : `${lvl}%`}</span>
                  ${isFav ? `<button class="btn btn-xs ${cc.a_favorita ? '' : 'btn-primary'}" data-choice-pw="a_favorita">⚙ ${cc.a_favorita ? esc(cc.a_favorita) : 'Escolher Arma'}</button>` : ''}
                  ${c > 0 ? `<button class="btn btn-xs btn-accent-outline" data-spend-pe="${c}" data-spend-name="${esc(ab.name)}">⚡ -${c} ${d.usePD ? 'PD' : 'PE'}</button>` : ''}
                </div>
              </div>
              <p>${esc(ab.desc)}</p>
            </div>
          `);
        });
    }

    if (ch.versatility) {
      const c = extractPeCost(ch.versatility.abilityDesc || '');
      cards.push(`
        <div class="ability-card" style="border-left:3px solid var(--accent);">
          <div class="ability-card-head">
            <h4>✦ Versatilidade: ${esc(ch.versatility.abilityName || ch.versatility.label || '')}</h4>
            <div style="display:flex;gap:6px;align-items:center;">
              <span class="tag tag-accent">${esc(ch.versatility.type === 'track_power' ? `Trilha: ${ch.versatility.trackName}` : ch.versatility.type === 'transcend' ? 'Transcender' : 'Poder de Classe')}</span>
              ${c > 0 ? `<button class="btn btn-xs btn-accent-outline" data-spend-pe="${c}" data-spend-name="${esc(ch.versatility.abilityName || 'Versatilidade')}">⚡ -${c} ${d.usePD ? 'PD' : 'PE'}</button>` : ''}
            </div>
          </div>
          ${ch.versatility.abilityDesc ? `<p>${esc(ch.versatility.abilityDesc)}</p>` : ''}
        </div>
      `);
    }

    const seenCp = new Set();
    (ch.classPowers || []).forEach((pid) => {
      if (seenCp.has(pid)) return;
      seenCp.add(pid);
      const pw = (cls.powers || []).find((x) => x.id === pid);
      if (!pw) return;
      const count = (ch.classPowers || []).filter((x) => x === pid).length;
      const rep = isRepeatablePower(pw);
      const cVal = cc[pw.id];
      const cLabel = pw.id === 'treinamento_militarizado'
        ? (cVal === 'armas_pesadas' ? 'Armas Pesadas' : cVal === 'tatica_iniciativa' ? '+2 Tática/Inic.' : '')
        : (Array.isArray(cVal) ? cVal.map(skillName).join(', ') : cVal);
      const hasChoice = ['treinamento_militarizado', 'mochila_utilidades', 'treinamento_pericia', 'acostumado_maldicao', 'flashback', 'especialista_elemento', 'ritual_predileto'].includes(pw.id);
      const c = extractPeCost(pw.desc);
      cards.push(`
        <div class="ability-card">
          <div class="ability-card-head">
            <h4>${esc(pw.name)}${count > 1 ? ` <span class="tag tag-accent">${count}x</span>` : ''}</h4>
            <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
              <span class="tag">${esc(cls.name)}</span>
              ${c > 0 ? `<button class="btn btn-xs btn-accent-outline" data-spend-pe="${c}" data-spend-name="${esc(pw.name)}">⚡ -${c} ${d.usePD ? 'PD' : 'PE'}</button>` : ''}
              ${hasChoice ? `<button class="btn btn-xs ${cLabel ? '' : 'btn-primary'}" data-choice-pw="${pw.id}">⚙ ${cLabel ? esc(cLabel) : 'Escolher'}</button>` : ''}
              ${rep ? `<button class="btn btn-xs btn-accent-outline" data-add-cp="${pw.id}">+1</button>` : ''}
              <button class="btn btn-xs btn-danger" data-toggle-cp="${pw.id}">${rep && count > 1 ? '−1' : '✕'}</button>
            </div>
          </div>
          <p>${esc(pw.desc)}</p>
        </div>
      `);
    });

    if (ppList.some((x) => x.id === 'expansao_conhecimento') && expPickedList.length > 0) {
      expPickedList.forEach((ex) => {
        if (!ex?.id) return;
        const cObj = D.CLASSES[ex.classId];
        const pwFull = (cObj?.powers || []).find((x) => x.id === ex.id) || ex;
        const cVal = cc[ex.id];
        const cLabel = ex.id === 'treinamento_militarizado'
          ? (cVal === 'armas_pesadas' ? 'Armas Pesadas' : cVal === 'tatica_iniciativa' ? '+2 Tática/Inic.' : '')
          : (Array.isArray(cVal) ? cVal.map(skillName).join(', ') : cVal);
        const hasChoice = ['treinamento_militarizado', 'mochila_utilidades', 'treinamento_pericia', 'acostumado_maldicao', 'flashback', 'especialista_elemento', 'ritual_predileto'].includes(ex.id);
        const c = extractPeCost(pwFull.desc || ex.desc || '');
        cards.push(`
          <div class="ability-card" style="border-left:3px solid ${D.ELEMENTS.conhecimento?.color || 'var(--accent)'};">
            <div class="ability-card-head">
              <h4>${esc(pwFull.name || ex.name)}</h4>
              <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                <span class="tag tag-accent">Expansão · ${esc(ex.className || cObj?.name || 'Outra Classe')}</span>
                ${c > 0 ? `<button class="btn btn-xs btn-accent-outline" data-spend-pe="${c}" data-spend-name="${esc(pwFull.name || ex.name)}">⚡ -${c} ${d.usePD ? 'PD' : 'PE'}</button>` : ''}
                ${hasChoice ? `<button class="btn btn-xs ${cLabel ? '' : 'btn-primary'}" data-choice-pw="${ex.id}">⚙ ${cLabel ? esc(cLabel) : 'Escolher'}</button>` : ''}
                <button class="btn btn-xs" data-choice-pp="expansao_conhecimento" title="Alterar poder de Expansão de Conhecimento">⚙ Trocar</button>
              </div>
            </div>
            <p>${esc(pwFull.desc || ex.desc || '')}</p>
          </div>
        `);
      });
    }
  }

  if (pView === 'all' || pView === 'general') {
    const seenGp = new Set();
    (ch.generalPowers || []).forEach((pid) => {
      if (seenGp.has(pid)) return;
      seenGp.add(pid);
      const gp = (D.GENERAL_POWERS || []).find((x) => x.id === pid);
      if (!gp) return;
      const count = (ch.generalPowers || []).filter((x) => x === pid).length;
      const rep = isRepeatablePower(gp);
      const cVal = cc[gp.id];
      const cLabel = gp.id === 'foco_em_pericia'
        ? (Array.isArray(cVal) ? cVal.map(skillName).join(', ') : cVal ? skillName(cVal) : '')
        : gp.id === 'treinamento_militarizado'
          ? (cVal === 'armas_pesadas' ? 'Armas Pesadas' : cVal === 'tatica_iniciativa' ? '+2 Tática/Inic.' : '')
          : cVal;
      const hasChoice = ['treinamento_militarizado', 'flashback', 'foco_em_pericia', 'parceiro', 'habilidade_aprimorada'].includes(gp.id);
      const c = extractPeCost(gp.desc);
      cards.push(`
        <div class="ability-card">
          <div class="ability-card-head">
            <h4>⭐ ${esc(gp.name)}${count > 1 ? ` <span class="tag tag-accent">${count}x</span>` : ''}</h4>
            <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
              <span class="tag">Poder Geral</span>
              ${c > 0 ? `<button class="btn btn-xs btn-accent-outline" data-spend-pe="${c}" data-spend-name="${esc(gp.name)}">⚡ -${c} ${d.usePD ? 'PD' : 'PE'}</button>` : ''}
              ${hasChoice ? `<button class="btn btn-xs ${cLabel ? '' : 'btn-primary'}" data-choice-pw="${gp.id}">⚙ ${cLabel ? esc(cLabel) : 'Escolher'}</button>` : ''}
              ${rep ? `<button class="btn btn-xs btn-accent-outline" data-add-gp="${gp.id}">+1</button>` : ''}
              <button class="btn btn-xs btn-danger" data-toggle-gp="${gp.id}">${rep && count > 1 ? '−1' : '✕'}</button>
            </div>
          </div>
          <p>${esc(gp.desc)}</p>
        </div>
      `);
    });
  }

  if (pView === 'all' || pView === 'paranormal') {
    const seenPp = new Set();
    ppList.forEach((ownedObj) => {
      if (seenPp.has(ownedObj.id)) return;
      seenPp.add(ownedObj.id);
      const pp = D.PARANORMAL_POWERS.find((x) => x.id === ownedObj.id);
      if (!pp) return;
      const ownedCount = ppList.filter((x) => x.id === pp.id).length;
      const elObj = D.ELEMENTS[ownedObj.element || pp.element] || { color: 'var(--accent)', name: 'Variável' };
      let extraNote = '';
      if (pp.id === 'expansao_conhecimento' && expPickedList.length > 0) {
        const label = expPickedList.length > 1 ? 'Poderes' : 'Poder';
        extraNote = `<div class="mono" style="font-size:11px;color:var(--accent);margin-top:4px;">${label}: ${expPickedList.map((ex) => `<strong>${esc(ex.name)}</strong> (${esc(ex.className)})`).join(' · ')}</div>`;
      } else if (pp.id === 'resistir_elemento') {
        const els = ppList.filter((x) => x.id === 'resistir_elemento' && (x.choice || (x.element && x.element !== 'variavel'))).map((x) => {
          const elKey = x.choice || x.element;
          const elNm = D.ELEMENTS[elKey]?.name || elKey;
          const hasElAff = x.affinity && ch.nex >= 50 && ch.affinity === elKey;
          return hasElAff ? `${elNm} (✦ Afinidade · RD 20)` : `${elNm} (RD 10)`;
        });
        if (els.length) extraNote = `<div class="mono" style="font-size:11px;color:var(--accent);margin-top:4px;">Elementos: ${esc(els.join(', '))}</div>`;
      } else if (pp.id === 'aprender_ritual' && ownedObj.ritualId) {
        const rNames = ppList.filter((x) => x.id === 'aprender_ritual' && x.ritualId).map((x) => D.RITUAIS.find((r) => r.id === x.ritualId)?.name).filter(Boolean);
        if (rNames.length) extraNote = `<div class="mono" style="font-size:11px;color:var(--accent);margin-top:4px;">Rituais: ${esc(rNames.join(', '))}</div>`;
      }
      const hasAnyAffinity = pp.id === 'resistir_elemento'
        ? ppList.some((x) => x.id === 'resistir_elemento' && x.affinity)
        : Boolean(ownedObj.affinity);
      cards.push(`
        <div class="ability-card" style="--el-color:${elObj.color};border-left:3px solid ${elObj.color};">
          <div class="ability-card-head">
            <h4>✦ ${esc(pp.name)}${ownedCount > 1 ? ` <span class="tag tag-accent">${ownedCount}x</span>` : ''}</h4>
            <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
              <span class="tag" style="color:${elObj.color};border-color:${elObj.color};">${esc(elObj.name)}</span>
              ${hasAnyAffinity ? `<span class="tag tag-accent" title="Aprimorado com Afinidade ao escolher o poder novamente">✦ Afinidade</span>` : ''}
              ${['expansao_conhecimento', 'resistir_elemento'].includes(pp.id) ? `<button class="btn btn-xs" data-choice-pp="${pp.id}">⚙</button>` : ''}
              ${pp.repeatable ? `<button class="btn btn-xs btn-accent-outline" data-add-pp-rep="${pp.id}">+1</button>` : ''}
              <button class="btn btn-xs btn-danger" data-toggle-pp="${pp.id}">${pp.repeatable && ownedCount > 1 ? '−1' : '✕'}</button>
            </div>
          </div>
          <p>${esc(pp.desc)}</p>
          ${hasAnyAffinity && pp.affinity ? `<p style="margin-top:4px;color:${elObj.color};font-size:11.5px;"><strong>Afinidade:</strong> ${esc(pp.affinity)}</p>` : ''}
          ${extraNote}
        </div>
      `);
    });
  }

  if (pView === 'all' || pView === 'sacrifice') {
    spList.forEach((spId) => {
      const sp = (D.SACRIFICE_POWERS || []).find((x) => x.id === spId);
      if (!sp) return;
      cards.push(`
        <div class="ability-card" style="--el-color:#8f1818;border-left:3px solid #8f1818;">
          <div class="ability-card-head">
            <h4>🩸 ${esc(sp.name)}</h4>
            <div style="display:flex;gap:5px;align-items:center;">
              <span class="tag tag-danger">Sacrifício</span>
              <button class="btn btn-xs btn-danger" data-toggle-sp="${sp.id}">✕</button>
            </div>
          </div>
          <p>${esc(sp.desc)}</p>
        </div>
      `);
    });
  }

  const nexMilestones = [15, 30, 45, 50, 60, 75, 90].filter((n) => n <= ch.nex);

  root.innerHTML = `
    <div class="powers-toolbar">
      <div class="powers-subnav">
        <button class="filter-pill ${pView === 'all' ? 'active' : ''}" data-pview="all">Todas (${cards.length})</button>
        <button class="filter-pill ${pView === 'class' ? 'active' : ''}" data-pview="class">Classe & Trilha (${(ch.classPowers || []).length})</button>
        <button class="filter-pill ${pView === 'general' ? 'active' : ''}" data-pview="general">Gerais (${(ch.generalPowers || []).length})</button>
        <button class="filter-pill ${pView === 'paranormal' ? 'active' : ''}" data-pview="paranormal">Paranormais (${ppList.length})</button>
        ${spList.length > 0 ? `<button class="filter-pill ${pView === 'sacrifice' ? 'active' : ''}" data-pview="sacrifice">Sacrifício (${spList.length})</button>` : ''}
      </div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
        ${tracks.length > 0 ? `
          <select id="pw-track-select" style="width:auto;max-width:190px;" title="Trilha da Classe">
            <option value="">Selecionar Trilha</option>
            ${tracks.map((t) => `<option value="${t.id}" ${ch.trackId === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
          </select>
        ` : ''}
        ${ch.nex >= 50 ? `
          <select id="pw-affinity-select" style="width:auto;max-width:160px;" title="Afinidade Elemental (NEX 50%+)">
            <option value="none" ${ch.affinity === 'none' ? 'selected' : ''}>Sem Afinidade</option>
            ${['conhecimento', 'energia', 'morte', 'sangue'].map((el) => `<option value="${el}" ${ch.affinity === el ? 'selected' : ''}>✦ ${esc(D.ELEMENTS[el].name)}</option>`).join('')}
          </select>
        ` : ''}
        <button class="btn btn-xs btn-primary" id="pw-open-picker">+ Adicionar Poder</button>
      </div>
    </div>

    ${pendingChoices.length > 0 ? `
      <div class="panel" style="padding:10px 14px;margin-bottom:12px;border-color:rgba(245,158,11,0.45);display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span class="mono" style="font-size:12px;color:var(--warning);">⚠ <strong>${pendingChoices.length} escolha(s) pendente(s):</strong> ${pendingChoices.map((p) => esc(p.name)).join(', ')}</span>
        <div style="display:flex;gap:6px;flex-wrap:wrap;">
          ${pendingChoices.map((p) => `<button class="btn btn-xs btn-primary" data-choice-pw="${p.id}">⚙ ${esc(p.name)}</button>`).join('')}
        </div>
      </div>
    ` : ''}

    ${nexMilestones.length > 0 && (pView === 'all' || pView === 'paranormal') ? `
      <div class="panel" style="padding:10px 14px;margin-bottom:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
        <span class="mono" style="font-size:11.5px;">✦ <strong>Transcender</strong> (${d.transcendedCount} marco(s) · troca ganho de SAN por Poder Paranormal):</span>
        <div style="display:flex;gap:5px;flex-wrap:wrap;">
          ${nexMilestones.map((n) => {
            const active = (ch.transcendedNex || []).includes(n);
            return `<button class="filter-pill ${active ? 'active' : ''}" data-toggle-transcend="${n}">${n}% ${active ? '✓' : ''}</button>`;
          }).join('')}
        </div>
      </div>
    ` : ''}

    ${cards.length === 0
      ? `<div class="panel" style="text-align:center;padding:24px;">
           <p class="muted" style="margin:0 0 10px;">Nenhuma habilidade ou poder adquirido nesta visualização.</p>
           <button class="btn btn-sm btn-primary" id="pw-empty-picker">+ Adicionar Poder</button>
         </div>`
      : `<div class="powers-owned-grid">${cards.join('')}</div>`}
  `;

  const monElBtn = root.querySelector('#pw-monstruoso-el');
  if (monElBtn) monElBtn.onclick = () => openMonstruosoElementModal(ch);

  const monSwapBtn = root.querySelector('#pw-monstruoso-swap');
  if (monSwapBtn) {
    monSwapBtn.onclick = async () => {
      if (!ch.customChoices) ch.customChoices = {};
      ch.customChoices.monstruosoSwapAttr = !ch.customChoices.monstruosoSwapAttr;
      await saveActiveChar(true);
      renderSheet();
      toast(ch.customChoices.monstruosoSwapAttr
        ? `Atributos derivados agora usam ${d.monAttrKey?.toUpperCase() || 'o atributo do elemento'}.`
        : 'Atributos derivados restaurados para o padrão (PRE/INT).');
    };
  }

  const trSel = root.querySelector('#pw-track-select');
  if (trSel) {
    trSel.onchange = async () => {
      ch.trackId = trSel.value;
      syncMonstruosoAffinity(ch);
      await saveActiveChar(true);
      updateThemeForActive();
      renderSheet();
      if (['monstruoso', 'monstruoso_es', 'monstruoso_oc'].includes(ch.trackId) && !ch.customChoices?.monstruosoElement) {
        openMonstruosoElementModal(ch);
      }
    };
  }

  const affSel = root.querySelector('#pw-affinity-select');
  if (affSel) {
    affSel.onchange = async (e) => {
      ch.affinity = e.target.value;
      await saveActiveChar(true);
      renderSheet();
    };
  }

  root.querySelectorAll('[data-toggle-sp]').forEach((b) => {
    b.onclick = async () => {
      const id = b.dataset.toggleSp;
      if (!ch.sacrificePowers) ch.sacrificePowers = [];
      ch.sacrificePowers = ch.sacrificePowers.filter((x) => x !== id);
      await saveActiveChar(true);
      renderSheet();
    };
  });

  root.querySelectorAll('[data-pview]').forEach((btn) => {
    btn.onclick = () => {
      state.filters.powersView = btn.dataset.pview;
      renderPowersTab(root, ch, d);
    };
  });
  const pwPickerBtn = root.querySelector('#pw-open-picker');
  if (pwPickerBtn) pwPickerBtn.onclick = () => openPowerPickerModal();
  const pwEmptyPickerBtn = root.querySelector('#pw-empty-picker');
  if (pwEmptyPickerBtn) pwEmptyPickerBtn.onclick = () => openPowerPickerModal();

  root.querySelectorAll('[data-add-gp]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.addGp;
      if (!ch.generalPowers) ch.generalPowers = [];
      ch.generalPowers.push(id);
      await saveActiveChar(true);
      renderSheet();
      if (['treinamento_militarizado', 'flashback', 'foco_em_pericia', 'parceiro', 'habilidade_aprimorada'].includes(id)) {
        promptPowerChoice(ch, id, () => renderSheet(), true);
      }
    };
  });

  root.querySelectorAll('[data-toggle-gp]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.toggleGp;
      if (!ch.generalPowers) ch.generalPowers = [];
      const idx = ch.generalPowers.lastIndexOf(id);
      if (idx >= 0) {
        ch.generalPowers.splice(idx, 1);
        if (id === 'foco_em_pericia' && Array.isArray(ch.customChoices?.foco_em_pericia)) {
          ch.customChoices.foco_em_pericia.pop();
        }
      }
      await saveActiveChar(true);
      renderSheet();
    };
  });

  root.querySelectorAll('[data-spend-pe]').forEach((btn) => {
    btn.onclick = async () => {
      const cost = Number(btn.dataset.spendPe) || 0;
      const name = btn.dataset.spendName || 'Habilidade';
      const resKey = d.usePD ? 'pd' : 'pe';
      const maxV = d.usePD ? d.pdMax : d.peMax;
      const curV = ch[resKey] ?? maxV;
      if (curV < cost) {
        toast(`${resKey.toUpperCase()} insuficiente (${curV}/${cost})!`);
        return;
      }
      ch[resKey] = curV - cost;
      await saveActiveChar(true);
      toast(`Usou ${name} (-${cost} ${resKey.toUpperCase()}). Restante: ${ch[resKey]}/${maxV}`);
      renderSheet();
    };
  });

  const peritoBtn = root.querySelector('#pw-perito-choice');
  if (peritoBtn) {
    peritoBtn.onclick = () => promptPowerChoice(ch, 'perito_base', () => renderSheet());
  }
  root.querySelectorAll('[data-choice-pw]').forEach((b) => {
    b.onclick = () => promptPowerChoice(ch, b.dataset.choicePw, () => renderSheet());
  });

  root.querySelectorAll('[data-add-cp]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.addCp;
      if (!ch.classPowers) ch.classPowers = [];
      ch.classPowers.push(id);
      await saveActiveChar(true);
      renderSheet();
      if (['treinamento_militarizado', 'mochila_utilidades', 'treinamento_pericia', 'acostumado_maldicao', 'flashback', 'especialista_elemento', 'ritual_predileto'].includes(id)) {
        promptPowerChoice(ch, id, () => renderSheet(), true);
      }
    };
  });

  root.querySelectorAll('[data-toggle-cp]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.toggleCp;
      if (!ch.classPowers) ch.classPowers = [];
      const idx = ch.classPowers.lastIndexOf(id);
      const adding = idx === -1;
      if (adding) ch.classPowers.push(id);
      else ch.classPowers.splice(idx, 1);
      await saveActiveChar(true);
      renderSheet();
      if (adding && ['treinamento_militarizado', 'mochila_utilidades', 'treinamento_pericia', 'acostumado_maldicao', 'flashback', 'especialista_elemento', 'ritual_predileto'].includes(id)) {
        promptPowerChoice(ch, id, () => renderSheet(), true);
      }
    };
  });

  root.querySelectorAll('[data-toggle-transcend]').forEach((btn) => {
    btn.onclick = async () => {
      const n = Number(btn.dataset.toggleTranscend);
      if (!ch.transcendedNex) ch.transcendedNex = [];
      if (ch.transcendedNex.includes(n)) ch.transcendedNex = ch.transcendedNex.filter((x) => x !== n);
      else ch.transcendedNex.push(n);
      const newD = computeDerived(ch);
      ch.san = Math.min(ch.san ?? newD.sanMax, newD.sanMax);
      await saveActiveChar(true);
      renderSheet();
    };
  });

  root.querySelectorAll('[data-add-pp-rep]').forEach((btn) => {
    btn.onclick = () => {
      const id = btn.dataset.addPpRep;
      const pp = D.PARANORMAL_POWERS.find((x) => x.id === id);
      if (pp && pp.id === 'resistir_elemento') {
        const resList = (ch.paranormalPowers || []).filter((x) => x.id === 'resistir_elemento');
        openChoiceModal({
          title: `${pp.name} — Escolher Elemento`,
          subtitle: 'Escolha um novo elemento (RD 10) ou escolha novamente o elemento da sua Afinidade para aumentar para RD 20:',
          options: ['sangue', 'morte', 'conhecimento', 'energia'].map((el) => {
            const prev = resList.find((x) => (x.choice || x.element) === el);
            const canAff = Boolean(prev && !prev.affinity && ch.nex >= 50 && ch.affinity === el);
            return {
              value: el,
              label: D.ELEMENTS[el].name,
              tag: canAff ? '✦ Aprimorar (RD 20)' : prev?.affinity ? 'Já possui RD 20' : prev ? 'Já possui RD 10' : 'RD 10',
              desc: D.ELEMENTS[el].motto
            };
          }),
          maxSelect: 1,
          initial: [],
          onConfirm: async (el) => {
            if (!ch.paranormalPowers) ch.paranormalPowers = [];
            const prev = ch.paranormalPowers.find((x) => x.id === 'resistir_elemento' && (x.choice || x.element) === el);
            if (prev && !prev.affinity && ch.nex >= 50 && ch.affinity === el) {
              prev.affinity = true;
              toast(`Resistir a Elemento (${D.ELEMENTS[el].name}) aprimorado com Afinidade (RD 20)!`);
            } else if (prev) {
              toast(`Você já possui Resistir a Elemento (${D.ELEMENTS[el].name}).`);
              return;
            } else {
              ch.paranormalPowers.push({ id, element: el, choice: el, affinity: false });
              toast(`Resistir a Elemento (${D.ELEMENTS[el].name}) adicionado (RD 10)!`);
            }
            await saveActiveChar(true);
            renderSheet();
          }
        });
      } else if (pp && pp.element === 'variavel') {
        openChoiceModal({
          title: `${pp.name} — Escolher Elemento`,
          subtitle: 'Escolha o elemento ao qual este poder se aplica.',
          options: ['sangue', 'morte', 'conhecimento', 'energia'].map((el) => ({
            value: el, label: D.ELEMENTS[el].name, tag: 'Elemento', desc: D.ELEMENTS[el].motto
          })),
          maxSelect: 1,
          initial: [],
          onConfirm: async (el) => {
            if (!ch.paranormalPowers) ch.paranormalPowers = [];
            ch.paranormalPowers.push({ id, element: el, choice: el, affinity: false });
            await saveActiveChar(true);
            renderSheet();
          }
        });
      } else if (pp) {
        if (!ch.paranormalPowers) ch.paranormalPowers = [];
        ch.paranormalPowers.push({ id, element: pp.element, affinity: false });
        saveActiveChar(true).then(() => {
          renderSheet();
          if (['expansao_conhecimento', 'resistir_elemento'].includes(id)) {
            promptPowerChoice(ch, id, () => renderSheet(), true);
          }
        });
      }
    };
  });

  root.querySelectorAll('[data-toggle-pp]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.togglePp;
      const pp = D.PARANORMAL_POWERS.find((x) => x.id === id);
      if (!ch.paranormalPowers) ch.paranormalPowers = [];
      const idx = ch.paranormalPowers.findIndex((x) => x.id === id);
      const adding = idx < 0;
      if (idx >= 0) ch.paranormalPowers.splice(idx, 1);
      else ch.paranormalPowers.push({ id, element: pp.element, affinity: false });
      await saveActiveChar(true);
      renderSheet();
      if (adding && ['expansao_conhecimento', 'resistir_elemento'].includes(id)) {
        promptPowerChoice(ch, id, () => renderSheet(), true);
      }
    };
  });

  root.querySelectorAll('[data-choice-pp]').forEach((btn) => {
    btn.onclick = () => promptPowerChoice(ch, btn.dataset.choicePp, () => renderSheet(), false);
  });
}

// =========================================================================
// ABA 3: INVENTÁRIO, PATENTE, CATÁLOGO (ARMAS SIMPLES/TÁTICAS/PESADAS) & OFICINA


export function openPowerPickerModal() {
  const ch = getActiveChar();
  if (!ch) return;
  const d = computeDerived(ch);
  const cls = d.cls;
  const modal = document.getElementById('modal-picker');
  const body = document.getElementById('modal-picker-body');
  let tab = 'class';
  let query = '';

  function draw() {
    const q = query.trim().toLowerCase();
    let itemsHtml = '';

    if (tab === 'class') {
      const list = (cls.powers || []).filter((pw) => !q || pw.name.toLowerCase().includes(q) || (pw.desc || '').toLowerCase().includes(q));
      itemsHtml = list.length === 0 ? '<p class="muted">Nenhum poder encontrado.</p>' : list.map((pw) => {
        const owned = (ch.classPowers || []).includes(pw.id);
        const met = checkPowerRequirement(ch, pw.req);
        return `
          <div class="ability-card">
            <div class="ability-card-head">
              <h4>${esc(pw.name)}</h4>
              <div style="display:flex;gap:6px;align-items:center;">
                ${formatPowerReq(pw.req) ? `<span class="tag ${met ? '' : 'tag-danger'}" style="${met ? 'border-color:var(--success);color:var(--success);' : ''}">${met ? '✓ ' : '⚠ '}${esc(formatPowerReq(pw.req))}</span>` : ''}
                <button class="btn btn-xs ${owned ? 'btn-danger' : 'btn-primary'}" data-pk-cp="${pw.id}">${owned ? 'Remover' : '+ Adicionar'}</button>
              </div>
            </div>
            <p>${esc(pw.desc)}</p>
          </div>
        `;
      }).join('');
    } else if (tab === 'general') {
      const list = (D.GENERAL_POWERS || []).filter((gp) => !q || gp.name.toLowerCase().includes(q) || (gp.desc || '').toLowerCase().includes(q));
      itemsHtml = list.length === 0 ? '<p class="muted">Nenhum poder geral encontrado.</p>' : list.map((gp) => {
        const owned = (ch.generalPowers || []).includes(gp.id);
        const met = checkPowerRequirement(ch, gp.req);
        return `
          <div class="ability-card">
            <div class="ability-card-head">
              <h4>${esc(gp.name)}</h4>
              <div style="display:flex;gap:6px;align-items:center;">
                ${formatPowerReq(gp.req) ? `<span class="tag ${met ? '' : 'tag-danger'}" style="${met ? 'border-color:var(--success);color:var(--success);' : ''}">${met ? '✓ ' : '⚠ '}${esc(formatPowerReq(gp.req))}</span>` : ''}
                <button class="btn btn-xs ${owned ? 'btn-danger' : 'btn-primary'}" data-pk-gp="${gp.id}">${owned ? 'Remover' : '+ Adicionar'}</button>
              </div>
            </div>
            <p>${esc(gp.desc)}</p>
          </div>
        `;
      }).join('');
    } else if (tab === 'sacrifice') {
      const list = (D.SACRIFICE_POWERS || []).filter((sp) => !q || sp.name.toLowerCase().includes(q) || (sp.desc || '').toLowerCase().includes(q));
      itemsHtml = list.length === 0 ? '<p class="muted">Nenhum poder de sacrifício encontrado.</p>' : list.map((sp) => {
        const owned = (ch.sacrificePowers || []).includes(sp.id);
        return `
          <div class="ability-card" style="--el-color:#8f1818;">
            <div class="ability-card-head">
              <h4>🩸 ${esc(sp.name)}</h4>
              <button class="btn btn-xs ${owned ? 'btn-danger' : 'btn-primary'}" data-pk-sp="${sp.id}">${owned ? 'Remover' : '+ Adicionar'}</button>
            </div>
            <p>${esc(sp.desc)}</p>
          </div>
        `;
      }).join('');
    } else {
      const list = (D.PARANORMAL_POWERS || []).filter((pp) => !q || pp.name.toLowerCase().includes(q) || (pp.desc || '').toLowerCase().includes(q) || (pp.element || '').toLowerCase().includes(q));
      itemsHtml = list.length === 0 ? '<p class="muted">Nenhum poder paranormal encontrado.</p>' : list.map((pp) => {
        const existingEntry = (ch.paranormalPowers || []).find((x) => x.id === pp.id);
        const owned = Boolean(existingEntry);
        const canUpgradeAffinity = Boolean(
          existingEntry && !existingEntry.affinity && !pp.repeatable &&
          ch.nex >= 50 && ch.affinity && ch.affinity !== 'none' &&
          pp.element === ch.affinity && pp.affinity
        );
        const hasAffinityNow = Boolean(existingEntry && existingEntry.affinity);
        const met = checkPowerRequirement(ch, pp.req);
        const elObj = D.ELEMENTS[pp.element] || {};
        const btnClass = canUpgradeAffinity ? 'btn-primary' : (owned && !pp.repeatable ? 'btn-danger' : 'btn-primary');
        const btnLabel = canUpgradeAffinity ? '✦ Aprimorar (Afinidade)' : (owned && !pp.repeatable ? 'Remover' : '+ Aprender');
        return `
          <div class="ability-card" style="--el-color:${elObj.color || 'var(--accent)'};">
            <div class="ability-card-head">
              <h4>${esc(pp.name)}${hasAffinityNow ? ' <span class="tag tag-accent">✦ Afinidade</span>' : ''}</h4>
              <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <span class="tag" style="color:${elObj.color || 'var(--accent)'};">${esc(elObj.name || pp.element)}</span>
                ${formatPowerReq(pp.req) ? `<span class="tag ${met ? '' : 'tag-danger'}" style="${met ? 'border-color:var(--success);color:var(--success);' : ''}">${met ? '✓ ' : '⚠ '}${esc(formatPowerReq(pp.req))}</span>` : ''}
                <button class="btn btn-xs ${btnClass}" data-pk-pp="${pp.id}">${btnLabel}</button>
              </div>
            </div>
            <p>${esc(pp.desc)}</p>
            ${(canUpgradeAffinity || hasAffinityNow) && pp.affinity ? `<p style="margin-top:4px;color:${elObj.color || 'var(--accent)'};font-size:11.5px;"><strong>Afinidade:</strong> ${esc(pp.affinity)}</p>` : ''}
          </div>
        `;
      }).join('');
    }

    body.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>+ Adicionar Poderes (${esc(cls.name)})</h2>
          <p class="muted" style="font-size:12px;margin:2px 0 0;">Escolha uma categoria abaixo para adicionar habilidades à ficha.</p>
        </div>
        <button class="btn btn-sm" id="pk-pw-close">✕</button>
      </div>
      <div class="picker-tabs">
        <button class="filter-pill ${tab === 'class' ? 'active' : ''}" data-pk-tab="class">Poderes de ${esc(cls.name)}</button>
        <button class="filter-pill ${tab === 'general' ? 'active' : ''}" data-pk-tab="general">Poderes Gerais</button>
        <button class="filter-pill ${tab === 'paranormal' ? 'active' : ''}" data-pk-tab="paranormal">Poderes Paranormais</button>
        <button class="filter-pill ${tab === 'sacrifice' ? 'active' : ''}" data-pk-tab="sacrifice">🩸 Sacrifício</button>
        <input type="text" id="pk-pw-search" placeholder="Buscar poder..." value="${esc(query)}" style="flex:1;min-width:160px;" />
      </div>
      <div style="max-height:58vh;overflow-y:auto;">${itemsHtml}</div>
    `;

    body.querySelector('#pk-pw-close').onclick = () => { modal.classList.remove('open'); renderSheet(); };
    body.querySelectorAll('[data-pk-tab]').forEach((b) => {
      b.onclick = () => { tab = b.dataset.pkTab; draw(); };
    });
    const sInp = body.querySelector('#pk-pw-search');
    if (sInp) {
      sInp.focus();
      sInp.setSelectionRange(sInp.value.length, sInp.value.length);
      sInp.oninput = (e) => { query = e.target.value; draw(); };
    }

    body.querySelectorAll('[data-pk-cp]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.pkCp;
        if (!ch.classPowers) ch.classPowers = [];
        const adding = !ch.classPowers.includes(id);
        if (adding) ch.classPowers.push(id);
        else ch.classPowers = ch.classPowers.filter((x) => x !== id);
        await saveActiveChar(true);
        if (adding && ['treinamento_militarizado', 'mochila_utilidades', 'treinamento_pericia', 'acostumado_maldicao', 'flashback', 'especialista_elemento', 'ritual_predileto'].includes(id)) {
          modal.classList.remove('open');
          promptPowerChoice(ch, id, () => renderSheet(), true);
          return;
        }
        draw();
      };
    });

    body.querySelectorAll('[data-pk-gp]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.pkGp;
        if (!ch.generalPowers) ch.generalPowers = [];
        const adding = !ch.generalPowers.includes(id);
        if (adding) ch.generalPowers.push(id);
        else ch.generalPowers = ch.generalPowers.filter((x) => x !== id);
        await saveActiveChar(true);
        if (adding && ['treinamento_militarizado', 'flashback', 'foco_em_pericia', 'parceiro', 'habilidade_aprimorada'].includes(id)) {
          modal.classList.remove('open');
          promptPowerChoice(ch, id, () => renderSheet(), true);
          return;
        }
        draw();
      };
    });

    body.querySelectorAll('[data-pk-sp]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.pkSp;
        if (!ch.sacrificePowers) ch.sacrificePowers = [];
        if (ch.sacrificePowers.includes(id)) ch.sacrificePowers = ch.sacrificePowers.filter((x) => x !== id);
        else ch.sacrificePowers.push(id);
        await saveActiveChar(true);
        draw();
      };
    });

    body.querySelectorAll('[data-pk-pp]').forEach((b) => {
      b.onclick = async () => {
        const id = b.dataset.pkPp;
        const pp = D.PARANORMAL_POWERS.find((x) => x.id === id);
        if (!pp) return;
        if (id === 'aprender_ritual') {
          const maxC = d.effNex >= 75 ? 3 : d.effNex >= 45 ? 2 : 1;
          modal.classList.remove('open');
          openLearnRitualModal({
            maxCircle: maxC,
            title: '✦ Aprender Ritual (Poder Paranormal)',
            subtitle: `Escolha um ritual de até ${maxC}º círculo para aprender:`,
            onSelect: async (r, chosenEl) => {
              if (!ch.paranormalPowers) ch.paranormalPowers = [];
              ch.paranormalPowers.push({ id: 'aprender_ritual', element: chosenEl || r.element, ritualId: r.id, affinity: false });
              if (!ch.rituals) ch.rituals = [];
              if (!ch.rituals.includes(r.id)) ch.rituals.push(r.id);
              if (r.id === 'amaldiçoar_arma') {
                if (!ch.ritualElements) ch.ritualElements = {};
                const prevEls = getRitualElementsList(r, ch);
                ch.ritualElements[r.id] = [...new Set([...prevEls, chosenEl])];
              }
              await saveActiveChar(true);
              toast(`Ritual "${r.name}" aprendido!`);
              renderSheet();
            }
          });
          return;
        }
        if (!ch.paranormalPowers) ch.paranormalPowers = [];
        const idx = ch.paranormalPowers.findIndex((x) => x.id === id);
        const existingEntry = idx >= 0 ? ch.paranormalPowers[idx] : null;
        const canUpgradeAffinity = Boolean(
          existingEntry && !existingEntry.affinity && !pp.repeatable &&
          ch.nex >= 50 && ch.affinity && ch.affinity !== 'none' &&
          pp.element === ch.affinity && pp.affinity
        );
        let adding = false;
        if (canUpgradeAffinity) {
          existingEntry.affinity = true;
          toast(`✦ "${pp.name}" aprimorado com Afinidade!`);
        } else if (idx >= 0 && !pp.repeatable) {
          ch.paranormalPowers.splice(idx, 1);
        } else {
          adding = true;
          ch.paranormalPowers.push({ id, element: pp.element, affinity: false });
        }
        await saveActiveChar(true);
        if ((adding && ['expansao_conhecimento', 'resistir_elemento'].includes(id)) || (canUpgradeAffinity && id === 'expansao_conhecimento')) {
          modal.classList.remove('open');
          promptPowerChoice(ch, id, () => renderSheet(), true);
          return;
        }
        draw();
      };
    });
  }

  draw();
  modal.classList.add('open');
}


export function openItemPickerModal() {
  const ch = getActiveChar();
  if (!ch) return;
  const modal = document.getElementById('modal-picker');
  const body = document.getElementById('modal-picker-body');
  let sec = 'arma_simples';
  let query = '';

  const sections = [
    { id: 'arma_simples', label: 'Armas Simples' },
    { id: 'arma_tatica', label: 'Armas Táticas' },
    { id: 'arma_pesada', label: 'Armas Pesadas' },
    { id: 'municao', label: 'Munições' },
    { id: 'protecao', label: 'Proteções' },
    { id: 'acessorio', label: 'Acessórios' },
    { id: 'explosivo', label: 'Explosivos' },
    { id: 'operacional', label: 'Operacionais' },
    { id: 'paranormal', label: 'Paranormais' },
    { id: 'especial_amaldicoado', label: 'Amaldiçoados' }
  ];

  function draw() {
    const q = query.trim().toLowerCase();
    const list = D.ITEMS_CATALOG.filter((item) => {
      const matchQ = !q || item.name.toLowerCase().includes(q) || (item.desc || '').toLowerCase().includes(q);
      if (q) return matchQ;
      if (sec === 'arma_simples') return item.type === 'arma' && item.prof === 'simples';
      if (sec === 'arma_tatica') return item.type === 'arma' && item.prof === 'tatica';
      if (sec === 'arma_pesada') return item.type === 'arma' && item.prof === 'pesada';
      return item.type === sec;
    });

    body.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>+ Adicionar Item ao Inventário</h2>
          <p class="muted" style="font-size:12px;margin:2px 0 0;">Selecione uma seção ou busque pelo nome (${D.ITEMS_CATALOG.length} itens).</p>
        </div>
        <button class="btn btn-sm" id="pk-it-close">✕</button>
      </div>
      <div style="margin-bottom:8px;">
        <input type="text" id="pk-it-search" placeholder="Buscar em todas as seções..." value="${esc(query)}" />
      </div>
      <div class="picker-tabs">
        ${sections.map((s) => `<button class="filter-pill ${!q && sec === s.id ? 'active' : ''}" data-pk-sec="${s.id}">${esc(s.label)}</button>`).join('')}
      </div>
      <div style="max-height:52vh;overflow-y:auto;display:grid;gap:8px;">
        ${list.length === 0 ? '<p class="muted">Nenhum item encontrado.</p>' : list.map((item) => `
          <div class="inv-item-card" style="margin-bottom:0;">
            <div class="inv-item-top">
              <div>
                <strong>${esc(item.name)}</strong>
                <div class="mono muted" style="font-size:11px;">
                  Cat ${getCatRoman(item.cat)} · ${item.spaces} esp.${item.dmg ? ` · ${esc(item.dmg)} (${esc(item.crit || '20/2x')})` : ''}
                </div>
              </div>
              <button class="btn btn-xs btn-primary" data-pk-add-item="${esc(item.id)}">+ Adicionar</button>
            </div>
            ${item.desc ? `<div class="muted" style="font-size:12px;margin-top:4px;">${esc(item.desc)}</div>` : ''}
          </div>
        `).join('')}
      </div>
    `;

    body.querySelector('#pk-it-close').onclick = () => { modal.classList.remove('open'); renderSheet(); };
    body.querySelectorAll('[data-pk-sec]').forEach((b) => {
      b.onclick = () => { query = ''; sec = b.dataset.pkSec; draw(); };
    });
    const sInp = body.querySelector('#pk-it-search');
    if (sInp) {
      sInp.focus();
      sInp.setSelectionRange(sInp.value.length, sInp.value.length);
      sInp.oninput = (e) => { query = e.target.value; draw(); };
    }

    body.querySelectorAll('[data-pk-add-item]').forEach((b) => {
      b.onclick = async () => {
        const tpl = D.ITEMS_CATALOG.find((x) => x.id === b.dataset.pkAddItem);
        if (!tpl) return;
        if (CONFIGURABLE_ACCESSORY_IDS.has(tpl.id)) {
          modal.classList.remove('open');
          openItemConfigModal({ mode: 'add', tpl });
          return;
        }
        if (!ch.inventory) ch.inventory = [];
        const hasChuva = (ch.classPowers || []).includes('chuva_de_balas');
        const baseAmmo = tpl.type === 'municao' ? (D.AMMO_DEFAULTS?.[tpl.id]?.max || 20) : 0;
        const ammoBonus = tpl.type === 'municao' && hasChuva && (tpl.id === 'balas_curtas' || tpl.id === 'balas_longas') ? 10 : 0;
        const ammoMax = baseAmmo ? baseAmmo + ammoBonus : 0;
        ch.inventory.push({
          uid: uid('inv'),
          catalogId: tpl.id,
          name: tpl.name,
          type: tpl.type,
          subtype: tpl.subtype || tpl.type,
          prof: tpl.prof || '',
          cat: tpl.cat || 0,
          spaces: tpl.spaces || 0,
          qty: 1,
          equipped: tpl.type === 'protecao' || tpl.type === 'arma',
          isFavorite: false,
          dmg: tpl.dmg || '',
          crit: tpl.crit || '',
          range: tpl.range || '',
          dmgType: tpl.dmgType || '',
          agile: Boolean(tpl.agile),
          ammoMax,
          ammoCurrent: ammoMax,
          mods: [],
          maldicoes: []
        });
        await saveActiveChar(true);
        toast(`${tpl.name} adicionado ao inventário!`);
        renderSheet();
      };
    });
  }

  draw();
  modal.classList.add('open');
}


export function renderInventoryTab(root, ch, d) {
  const cq = state.filters.catalogQuery.toLowerCase();
  const ct = state.filters.catalogType;
  const filteredCatalog = D.ITEMS_CATALOG.filter((item) => {
    const matchQ = !cq || item.name.toLowerCase().includes(cq) || (item.desc || '').toLowerCase().includes(cq);
    let matchT = false;
    if (ct === 'all') matchT = true;
    else if (ct === 'arma_simples') matchT = item.type === 'arma' && item.prof === 'simples';
    else if (ct === 'arma_tatica') matchT = item.type === 'arma' && item.prof === 'tatica';
    else if (ct === 'arma_pesada') matchT = item.type === 'arma' && item.prof === 'pesada';
    else matchT = item.type === ct;
    return matchQ && matchT;
  });

  function renderCatalogCard(item) {
    const profBadge = item.type === 'arma' && item.prof ? `<span class="tag">${getProfLabel(item.prof)}</span>` : '';
    return `
      <div class="inv-item-card" style="margin-bottom:0;">
        <div class="inv-item-top">
          <div>
            <strong>${esc(item.name)}</strong> ${profBadge}
            <div class="mono muted" style="font-size:11px;">
              Cat ${getCatRoman(item.cat)} · ${item.spaces} esp.${item.dmg ? ` · ${esc(item.dmg)} (${esc(item.crit || '20/2x')})` : ''}
            </div>
          </div>
          <button class="btn btn-xs btn-primary" data-add-catalog="${esc(item.id)}">+ Adicionar</button>
        </div>
        ${item.desc ? `<div class="muted" style="font-size:12px;margin-top:4px;">${esc(item.desc)}</div>` : ''}
      </div>
    `;
  }

  function renderGroupedCatalog() {
    if (ct === 'all' || ct === 'arma') {
      const simples = filteredCatalog.filter((i) => i.type === 'arma' && i.prof === 'simples');
      const taticas = filteredCatalog.filter((i) => i.type === 'arma' && i.prof === 'tatica');
      const pesadas = filteredCatalog.filter((i) => i.type === 'arma' && i.prof === 'pesada');
      const others = filteredCatalog.filter((i) => i.type !== 'arma');
      let html = '';
      if (simples.length) html += `<div class="catalog-section-title">Armas Simples (${simples.length})</div>` + simples.map(renderCatalogCard).join('');
      if (taticas.length) html += `<div class="catalog-section-title">Armas Táticas (${taticas.length})</div>` + taticas.map(renderCatalogCard).join('');
      if (pesadas.length) html += `<div class="catalog-section-title">Armas Pesadas (${pesadas.length})</div>` + pesadas.map(renderCatalogCard).join('');
      if (others.length) html += `<div class="catalog-section-title">Outros Equipamentos (${others.length})</div>` + others.map(renderCatalogCard).join('');
      return html || `<p class="muted">Nenhum item encontrado.</p>`;
    }
    return filteredCatalog.length ? filteredCatalog.map(renderCatalogCard).join('') : `<p class="muted">Nenhum item encontrado.</p>`;
  }

  root.innerHTML = `
    <div class="panel" style="margin-bottom:16px;">
      <div class="panel-header">
        <h3 class="panel-title">Patente & Controle Logístico da Ordem</h3>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <select id="inv-patente-select" style="width:auto;">
            ${D.PATENTES.map((p) => `<option value="${p.id}" ${ch.patenteId === p.id ? 'selected' : ''}>${esc(p.name)} (Crédito ${esc(p.credit)})</option>`).join('')}
          </select>
          <span class="tag">PP: ${ch.pp || 0}</span>
        </div>
      </div>
      <div class="patente-bar">
        ${['I', 'II', 'III', 'IV']
          .map((cat) => {
            const cur = d.catCounts[cat] || 0;
            const lim = d.patente.limits[cat] || 0;
            const over = cur > lim;
            return `
              <div class="cat-meter ${over ? 'over' : ''}">
                <span class="mono">Categoria ${cat}</span>
                <strong class="mono">${cur} / ${lim}</strong>
              </div>
            `;
          })
          .join('')}
      </div>
      ${(() => {
        const overCats = ['I', 'II', 'III', 'IV'].filter((c) => (d.catCounts[c] || 0) > (d.patente.limits[c] || 0));
        return overCats.length > 0
          ? `<div class="tag tag-danger" style="margin-top:8px;">⚠ Limite de Patente (${esc(d.patente.name)}) excedido: ${overCats.map((c) => `Cat ${c} (${d.catCounts[c]}/${d.patente.limits[c]})`).join(', ')}</div>`
          : '';
      })()}
      ${
        !d.patente.cursedAllowed && d.cursedCount > 0
          ? `<div class="tag tag-danger" style="margin-top:6px;">⚠ Itens Amaldiçoados exigem patente Agente Especial ou superior.</div>`
          : ''
      }
      ${(() => {
        const vestCount = (ch.inventory || []).filter((it) => it.equipped && (it.catalogId === 'vestimenta' || ['camiseta_psikolera', 'faixas_da_videncia', 'joias_da_mente', 'tenis_lepidos', 'pe_de_coelho_as7'].includes(it.catalogId) || (it.desc || '').toLowerCase().includes('vestimenta'))).length;
        const maxVest = (ch.generalPowers || []).includes('mochileiro') ? 3 : 2;
        return vestCount > maxVest ? `<div class="tag tag-danger" style="margin-top:6px;">⚠ Limite de Vestimentas excedido (${vestCount}/${maxVest} equipadas).</div>` : '';
      })()}
    </div>

    <div class="inventory-layout" style="grid-template-columns:1fr;">
      <div class="panel">
        <div class="panel-header">
          <h3 class="panel-title">🎒 Inventário do Agente</h3>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="tag ${d.overMaxCarry ? 'tag-danger' : d.overburdened ? 'tag-warn' : ''}">
              Espaços: ${d.carryUsed} / ${d.carryMax}
            </span>
            <button class="btn btn-xs btn-primary" id="inv-open-picker">+ Adicionar Item</button>
          </div>
        </div>

        ${
          (ch.inventory || []).length === 0
            ? `<p class="muted">Inventário vazio. Adicione equipamentos pelo catálogo ao lado.</p>`
            : (ch.inventory || [])
                .map((item) => {
                  const finalCat = getItemFinalCategory(item, ch);
                  const finalSpaces = getItemFinalSpaces(item, ch);
                  const fmtSpaces = String(finalSpaces).replace('.', ',');
                  const catRoman = getCatRoman(finalCat);
                  const isOverCatLimit = catRoman !== '0' && (d.catCounts[catRoman] || 0) > (d.patente.limits[catRoman] || 0);
                  const modNames = (item.mods || []).map((mid) => findModName(mid)).filter(Boolean);
                  const maldObjs = (item.maldicoes || []).map((mid) => findMaldObj(mid)).filter(Boolean);
                  const canWorkshop = ['arma', 'municao', 'protecao', 'acessorio', 'explosivo', 'operacional'].includes(item.type);
                  const canConfig = CONFIGURABLE_ACCESSORY_IDS.has(item.catalogId);
                  const skillObj = item.skillId ? D.PERICIAS.find((p) => p.id === item.skillId) : null;
                  const secSkillObj = item.secondarySkillId ? D.PERICIAS.find((p) => p.id === item.secondarySkillId) : null;
                  const isAprimorado = (item.mods || []).includes('aprimorado');
                  const hasFuncAdic = (item.mods || []).includes('funcao_adicional');
                  const profLbl = getProfLabel(item.prof);

                  return `
                    <div class="inv-item-card" style="${isOverCatLimit ? 'border-color:rgba(239,68,68,0.45);' : ''}">
                      <div class="inv-item-top">
                        <div>
                          <strong>${esc(item.name)}</strong>
                          ${profLbl ? `<span class="tag" style="margin-left:4px;">${profLbl}</span>` : ''}
                          ${item.isFavorite ? `<span class="tag tag-accent" style="margin-left:4px;">★ Favorita</span>` : ''}
                          ${isOverCatLimit ? `<span class="tag tag-danger" style="margin-left:4px;" title="Categoria ${catRoman} excede o limite da patente ${esc(d.patente.name)}">⚠ Acima do Limite (Cat ${catRoman})</span>` : ''}
                          ${!isProficientWithItem(ch, item) ? `<span class="tag tag-danger" style="margin-left:4px;">⚠ Sem Proficiência</span>` : ''}
                          ${
                            canConfig
                              ? item.catalogId === 'selo_paranormal'
                                ? (() => {
                                    const rObj = item.ritualId ? D.RITUAIS.find((r) => r.id === item.ritualId) : null;
                                    const rEl = rObj ? D.ELEMENTS[rObj.element] : null;
                                    return rObj
                                      ? `<span class="tag" style="margin-left:4px;border-color:${rEl?.color || 'var(--accent)'};color:${rEl?.color || 'var(--accent)'};">📜 ${esc(rObj.name)} (${rObj.circle}º)</span>`
                                      : `<span class="tag tag-danger" style="margin-left:4px;">⚠ Escolher ritual</span>`;
                                  })()
                                : ['componentes_ritualisticos', 'amarras_elemento', 'amuleto_sinalizador', 'emissor_pulsos'].includes(item.catalogId)
                                  ? (item.elementId && D.ELEMENTS[item.elementId]
                                      ? `<span class="tag" style="margin-left:4px;border-color:${D.ELEMENTS[item.elementId].color};color:${D.ELEMENTS[item.elementId].color};">Elemento: ${esc(D.ELEMENTS[item.elementId].name)}</span>`
                                      : `<span class="tag tag-danger" style="margin-left:4px;">⚠ Escolher elemento</span>`)
                                  : skillObj
                                    ? item.catalogId === 'kit_pericia'
                                      ? `<span class="tag" style="margin-left:4px;">Kit: ${esc(skillObj.name)}</span>`
                                      : `<span class="tag tag-accent" style="margin-left:4px;">+${isAprimorado ? 5 : 2} ${esc(skillObj.name)}</span>`
                                    : `<span class="tag tag-danger" style="margin-left:4px;">⚠ Escolher perícia</span>`
                              : ''
                          }
                          ${hasFuncAdic && secSkillObj ? `<span class="tag tag-accent" style="margin-left:4px;">+2 ${esc(secSkillObj.name)}</span>` : ''}
                          <div class="mono muted" style="font-size:11px;margin-top:2px;">
                            Cat ${getCatRoman(finalCat)} · ${fmtSpaces} esp.${finalSpaces < (Number(item.spaces) || 0) ? ` <span style="color:var(--accent);">(reduzido)</span>` : ''} · Qtd: ${item.qty || 1}
                            ${item.dmg ? ` · Dano ${esc(item.dmg)}` : ''}
                            ${d.useAmmoCount && item.type === 'municao' ? ` · 🔫 ${item.ammoCurrent ?? item.ammoMax ?? 20}/${item.ammoMax ?? 20}` : ''}
                          </div>
                          ${
                            d.useAmmoCount && item.type === 'municao'
                              ? `<div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;">
                                   <button class="btn btn-xs" data-ammo-delta="${esc(item.uid)}" data-delta="-1">-1 Disparo</button>
                                   <button class="btn btn-xs" data-ammo-delta="${esc(item.uid)}" data-delta="-3">-3 Rajada</button>
                                   <button class="btn btn-xs btn-accent-outline" data-ammo-reload="${esc(item.uid)}">↻ Recarregar</button>
                                 </div>`
                              : ''
                          }
                        </div>
                        <div style="display:flex;gap:5px;flex-wrap:wrap;">
                          <button class="btn btn-xs ${item.equipped ? 'btn-primary' : ''}" data-inv-equip="${esc(item.uid)}">
                            ${item.equipped ? 'Equipado' : 'Equipar'}
                          </button>
                          ${
                            canConfig
                              ? `<button class="btn btn-xs" data-inv-edit="${esc(item.uid)}" title="Editar nome e perícia">✎ Editar</button>`
                              : ''
                          }
                          ${
                            canWorkshop
                              ? `<button class="btn btn-xs btn-accent-outline" data-inv-workshop="${esc(item.uid)}">⚙ Oficina</button>`
                              : ''
                          }
                          <button class="btn btn-xs btn-danger" data-inv-del="${esc(item.uid)}">✕</button>
                        </div>
                      </div>

                      ${
                        modNames.length > 0 || maldObjs.length > 0
                          ? `<div class="badges-row" style="margin-top:7px;">
                              ${modNames.map((n) => `<span class="tag">Mod: ${esc(n)}</span>`).join('')}
                              ${maldObjs
                                .map((m) => `<span class="tag" style="border-color:${D.ELEMENTS[m.element]?.color};color:${D.ELEMENTS[m.element]?.color}">✦ ${esc(m.name)}</span>`)
                                .join('')}
                            </div>`
                          : ''
                      }
                    </div>
                  `;
                })
                .join('')
        }
      </div>

      <div class="panel" style="display:none;">
        <div class="panel-header">
          <h3 class="panel-title">📦 Catálogo (${D.ITEMS_CATALOG.length} itens)</h3>
        </div>
        <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
          <input type="text" id="cat-search" placeholder="Buscar item..." value="${esc(state.filters.catalogQuery)}" style="flex:1;min-width:150px;" />
          <select id="cat-type-filter" style="width:auto;">
            <option value="all" ${ct === 'all' ? 'selected' : ''}>Todos os Tipos</option>
            <option value="arma_simples" ${ct === 'arma_simples' ? 'selected' : ''}>Armas Simples</option>
            <option value="arma_tatica" ${ct === 'arma_tatica' ? 'selected' : ''}>Armas Táticas</option>
            <option value="arma_pesada" ${ct === 'arma_pesada' ? 'selected' : ''}>Armas Pesadas</option>
            <option value="arma" ${ct === 'arma' ? 'selected' : ''}>Todas as Armas</option>
            <option value="municao" ${ct === 'municao' ? 'selected' : ''}>Munições</option>
            <option value="protecao" ${ct === 'protecao' ? 'selected' : ''}>Proteções</option>
            <option value="acessorio" ${ct === 'acessorio' ? 'selected' : ''}>Acessórios</option>
            <option value="explosivo" ${ct === 'explosivo' ? 'selected' : ''}>Explosivos</option>
            <option value="operacional" ${ct === 'operacional' ? 'selected' : ''}>Operacionais</option>
            <option value="paranormal" ${ct === 'paranormal' ? 'selected' : ''}>Paranormais</option>
            <option value="especial_amaldicoado" ${ct === 'especial_amaldicoado' ? 'selected' : ''}>Itens Amaldiçoados</option>
          </select>
        </div>
        <div class="catalog-list" id="cat-list-wrap"></div>
      </div>
    </div>
  `;

  const invPickerBtn = root.querySelector('#inv-open-picker');
  if (invPickerBtn) {
    invPickerBtn.onclick = () => openItemPickerModal();
  }

  root.querySelector('#inv-patente-select').onchange = async (e) => {
    ch.patenteId = e.target.value;
    await saveActiveChar(true);
    renderSheet();
  };
  function renderCatList() {
    const wrap = root.querySelector('#cat-list-wrap');
    if (!wrap) return;
    const cq2 = state.filters.catalogQuery.toLowerCase();
    const ct2 = state.filters.catalogType;
    const fc = D.ITEMS_CATALOG.filter((item) => {
      const matchQ = !cq2 || item.name.toLowerCase().includes(cq2) || (item.desc || '').toLowerCase().includes(cq2);
      let matchT = false;
      if (ct2 === 'all') matchT = true;
      else if (ct2 === 'arma_simples') matchT = item.type === 'arma' && item.prof === 'simples';
      else if (ct2 === 'arma_tatica') matchT = item.type === 'arma' && item.prof === 'tatica';
      else if (ct2 === 'arma_pesada') matchT = item.type === 'arma' && item.prof === 'pesada';
      else matchT = item.type === ct2;
      return matchQ && matchT;
    });
    if (ct2 === 'all' || ct2 === 'arma') {
      const simples = fc.filter((i) => i.type === 'arma' && i.prof === 'simples');
      const taticas = fc.filter((i) => i.type === 'arma' && i.prof === 'tatica');
      const pesadas = fc.filter((i) => i.type === 'arma' && i.prof === 'pesada');
      const others = fc.filter((i) => i.type !== 'arma');
      let html = '';
      if (simples.length) html += `<div class="catalog-section-title">Armas Simples (${simples.length})</div>` + simples.map(renderCatalogCard).join('');
      if (taticas.length) html += `<div class="catalog-section-title">Armas Táticas (${taticas.length})</div>` + taticas.map(renderCatalogCard).join('');
      if (pesadas.length) html += `<div class="catalog-section-title">Armas Pesadas (${pesadas.length})</div>` + pesadas.map(renderCatalogCard).join('');
      if (others.length) html += `<div class="catalog-section-title">Outros Equipamentos (${others.length})</div>` + others.map(renderCatalogCard).join('');
      wrap.innerHTML = html || `<p class="muted">Nenhum item encontrado.</p>`;
    } else {
      wrap.innerHTML = fc.length ? fc.map(renderCatalogCard).join('') : `<p class="muted">Nenhum item encontrado.</p>`;
    }
    wrap.querySelectorAll('[data-add-catalog]').forEach((btn) => {
      btn.onclick = async () => {
        const tpl = D.ITEMS_CATALOG.find((x) => x.id === btn.dataset.addCatalog);
        if (!tpl) return;
        if (CONFIGURABLE_ACCESSORY_IDS.has(tpl.id)) {
          openItemConfigModal({ mode: 'add', tpl });
          return;
        }
        if (!ch.inventory) ch.inventory = [];
        const hasChuva = (ch.classPowers || []).includes('chuva_de_balas');
        const baseAmmo = tpl.type === 'municao' ? (D.AMMO_DEFAULTS?.[tpl.id]?.max || 20) : 0;
        const ammoBonus = tpl.type === 'municao' && hasChuva && (tpl.id === 'balas_curtas' || tpl.id === 'balas_longas') ? 10 : 0;
        const ammoMax = baseAmmo ? baseAmmo + ammoBonus : 0;
        ch.inventory.push({
          uid: uid('inv'),
          catalogId: tpl.id,
          name: tpl.name,
          type: tpl.type,
          subtype: tpl.subtype || tpl.type,
          prof: tpl.prof || '',
          cat: tpl.cat || 0,
          spaces: tpl.spaces || 0,
          qty: 1,
          equipped: tpl.type === 'protecao' || tpl.type === 'arma',
          isFavorite: false,
          dmg: tpl.dmg || '',
          crit: tpl.crit || '',
          range: tpl.range || '',
          dmgType: tpl.dmgType || '',
          agile: Boolean(tpl.agile),
          ammoMax,
          ammoCurrent: ammoMax,
          mods: [],
          maldicoes: []
        });
        await saveActiveChar(true);
        toast(`${tpl.name} adicionado ao inventário.`);
        renderSheet();
      };
    });
  }

  renderCatList();

  root.querySelector('#cat-search').oninput = (e) => {
    state.filters.catalogQuery = e.target.value;
    renderCatList();
  };
  root.querySelector('#cat-type-filter').onchange = (e) => {
    state.filters.catalogType = e.target.value;
    renderCatList();
  };

  if (false) root.querySelectorAll('[data-add-catalog]').forEach((btn) => {
    btn.onclick = async () => {
      const tpl = D.ITEMS_CATALOG.find((x) => x.id === btn.dataset.addCatalog);
      if (!tpl) return;
      if (!ch.inventory) ch.inventory = [];
      const hasChuva = (ch.classPowers || []).includes('chuva_de_balas');
      const baseAmmo = tpl.type === 'municao' ? (D.AMMO_DEFAULTS?.[tpl.id]?.max || 20) : 0;
      const ammoBonus = tpl.type === 'municao' && hasChuva && (tpl.id === 'balas_curtas' || tpl.id === 'balas_longas') ? 10 : 0;
      const ammoMax = baseAmmo ? baseAmmo + ammoBonus : 0;
      ch.inventory.push({
        uid: uid('inv'),
        catalogId: tpl.id,
        name: tpl.name,
        type: tpl.type,
        subtype: tpl.subtype || tpl.type,
        prof: tpl.prof || '',
        cat: tpl.cat || 0,
        spaces: tpl.spaces || 0,
        qty: 1,
        equipped: tpl.type === 'protecao' || tpl.type === 'arma',
        isFavorite: false,
        dmg: tpl.dmg || '',
        crit: tpl.crit || '',
        range: tpl.range || '',
        dmgType: tpl.dmgType || '',
        agile: Boolean(tpl.agile),
        ammoMax,
        ammoCurrent: ammoMax,
        mods: [],
        maldicoes: []
      });
      await saveActiveChar(true);
      toast(`${tpl.name} adicionado ao inventário.`);
      renderSheet();
    };
  });

  root.querySelectorAll('[data-inv-equip]').forEach((btn) => {
    btn.onclick = async () => {
      const item = (ch.inventory || []).find((i) => i.uid === btn.dataset.invEquip);
      if (item) item.equipped = !item.equipped;
      await saveActiveChar(true);
      renderSheet();
    };
  });

  root.querySelectorAll('[data-inv-del]').forEach((btn) => {
    btn.onclick = async () => {
      ch.inventory = (ch.inventory || []).filter((i) => i.uid !== btn.dataset.invDel);
      await saveActiveChar(true);
      renderSheet();
    };
  });

  root.querySelectorAll('[data-inv-edit]').forEach((btn) => {
    btn.onclick = () => openItemConfigModal({ mode: 'edit', itemUid: btn.dataset.invEdit });
  });

  root.querySelectorAll('[data-inv-workshop]').forEach((btn) => {
    btn.onclick = () => openWorkshopModal(btn.dataset.invWorkshop);
  });

  root.querySelectorAll('[data-ammo-delta]').forEach((btn) => {
    btn.onclick = async () => {
      const it = (ch.inventory || []).find((i) => i.uid === btn.dataset.ammoDelta);
      if (!it) return;
      const max = it.ammoMax || 20;
      const cur = it.ammoCurrent ?? max;
      it.ammoCurrent = Math.max(0, Math.min(max, cur + Number(btn.dataset.delta)));
      await saveActiveChar(true);
      renderInventoryTab(root, ch, d);
    };
  });

  root.querySelectorAll('[data-ammo-reload]').forEach((btn) => {
    btn.onclick = async () => {
      const it = (ch.inventory || []).find((i) => i.uid === btn.dataset.ammoReload);
      if (!it) return;
      const hasChuva = (ch.classPowers || []).includes('chuva_de_balas');
      const baseM = D.AMMO_DEFAULTS?.[it.catalogId]?.max || it.ammoMax || 20;
      const bonus = hasChuva && (it.catalogId === 'balas_curtas' || it.catalogId === 'balas_longas') ? 10 : 0;
      it.ammoMax = baseM + bonus;
      it.ammoCurrent = it.ammoMax;
      await saveActiveChar(true);
      toast(`${it.name} recarregado (${it.ammoMax})!`);
      renderInventoryTab(root, ch, d);
    };
  });
}


export function openItemConfigModal({ mode, tpl, itemUid }) {
  const ch = getActiveChar();
  if (!ch) return;
  const isEdit = mode === 'edit';
  const existingItem = isEdit ? (ch.inventory || []).find((i) => i.uid === itemUid) : null;
  if (isEdit && !existingItem) return;

  const catalogId = isEdit ? existingItem.catalogId : tpl.id;
  const baseTpl = tpl || D.ITEMS_CATALOG.find((x) => x.id === catalogId) || existingItem;
  const isKit = catalogId === 'kit_pericia';
  const isComp = ['componentes_ritualisticos', 'amarras_elemento', 'amuleto_sinalizador', 'emissor_pulsos'].includes(catalogId);
  const isSelo = catalogId === 'selo_paranormal';
  const isUtensilio = catalogId === 'utensilio';
  const isVestimenta = catalogId === 'vestimenta';
  const hasFuncAdic = isEdit && (existingItem.mods || []).includes('funcao_adicional');

  const modal = document.getElementById('modal-item-config');
  const body = document.getElementById('modal-item-config-body');
  if (!modal || !body) return;

  const defaultSkillId = isKit ? 'crime' : 'investigacao';
  const currentSkillId = (isEdit ? existingItem.skillId : '') || defaultSkillId;
  const currentSecSkillId = (isEdit ? existingItem.secondarySkillId : '') || '';

  const kitSkills = D.PERICIAS.filter((p) => p.kit);
  const otherKitSkills = D.PERICIAS.filter((p) => !p.kit);
  const bonusSkills = D.PERICIAS.filter((p) => p.id !== 'luta' && p.id !== 'pontaria');

  const skillOptionsHtml = isKit
    ? `
        <optgroup label="Perícias que exigem Kit (OPRPG)">
          ${kitSkills.map((p) => `<option value="${p.id}" ${p.id === currentSkillId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </optgroup>
        <optgroup label="Outras Perícias">
          ${otherKitSkills.map((p) => `<option value="${p.id}" ${p.id === currentSkillId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
        </optgroup>
      `
    : bonusSkills.map((p) => `<option value="${p.id}" ${p.id === currentSkillId ? 'selected' : ''}>${esc(p.name)}</option>`).join('');

  const secSkillOptionsHtml = `
    <option value="">— Selecione uma perícia —</option>
    ${bonusSkills.map((p) => `<option value="${p.id}" ${p.id === currentSecSkillId ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
  `;

  const compElements = ['sangue', 'morte', 'conhecimento', 'energia'];
  const currentElementId = (isEdit ? existingItem.elementId : '') || 'sangue';
  const elementOptionsHtml = compElements
    .map((el) => `<option value="${el}" ${el === currentElementId ? 'selected' : ''}>${esc(D.ELEMENTS[el].name)}</option>`)
    .join('');

  const sortedRituais = [...D.RITUAIS].sort((a, b) => a.circle - b.circle || a.name.localeCompare(b.name));
  const currentRitualId = (isEdit ? existingItem.ritualId : '') || (sortedRituais[0]?.id || '');
  const initialRitualObj = sortedRituais.find((r) => r.id === currentRitualId);
  const ritualOptionsHtml = [1, 2, 3, 4].map((c) => {
    const grp = sortedRituais.filter((r) => r.circle === c);
    if (!grp.length) return '';
    return `<optgroup label="${c}º Círculo (Categoria ${getCatRoman(c)})">${grp.map((r) => `<option value="${r.id}" ${r.id === currentRitualId ? 'selected' : ''}>${esc(r.name)} (${esc(D.ELEMENTS[r.element]?.name || r.element)})</option>`).join('')}</optgroup>`;
  }).join('');

  const initialSkillObj = D.PERICIAS.find((p) => p.id === currentSkillId);
  const initialName = isEdit
    ? existingItem.name
    : isSelo
      ? `Selo Paranormal (${initialRitualObj ? initialRitualObj.name : 'Ritual'})`
      : isComp
        ? `${baseTpl.name} (${D.ELEMENTS[currentElementId]?.name || 'Sangue'})`
        : isKit
          ? `Kit de Perícia (${initialSkillObj ? initialSkillObj.name : 'Crime'})`
          : baseTpl.name;

  const titleText = isSelo
    ? (isEdit ? 'Editar Selo Paranormal' : 'Adicionar Selo Paranormal')
    : isComp
      ? (isEdit ? `Editar ${baseTpl.name}` : `Adicionar ${baseTpl.name}`)
      : isKit
        ? (isEdit ? 'Editar Kit de Perícia' : 'Adicionar Kit de Perícia')
        : isUtensilio
          ? (isEdit ? 'Editar Utensílio' : 'Adicionar Utensílio')
          : (isEdit ? 'Editar Vestimenta' : 'Adicionar Vestimenta');

  const hintText = isSelo
    ? 'Selecione o ritual contido no selo paranormal (a categoria do selo é igual ao círculo do ritual).'
    : isComp
      ? `Selecione o elemento (exceto Medo) vinculado a ${baseTpl.name}.`
      : isKit
        ? 'Selecione a perícia específica para a qual este kit fornece as ferramentas.'
        : isUtensilio
          ? 'Defina o nome do utensílio e a perícia beneficiada (+2 quando equipado, ou +5 se Aprimorado; exceto Luta e Pontaria).'
          : 'Defina o nome da vestimenta e a perícia beneficiada (+2 quando equipada, ou +5 se Aprimorada; exceto Luta e Pontaria).';

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2>${esc(titleText)}</h2>
        <p class="muted" style="font-size:12px;margin:4px 0 0;">${esc(hintText)}</p>
      </div>
      <button class="btn btn-sm" id="ic-close">✕</button>
    </div>

    <div style="display:flex;flex-direction:column;gap:12px;margin-top:8px;">
      <div>
        <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Nome do Item</label>
        <input type="text" id="ic-name" value="${esc(initialName)}" placeholder="${esc(baseTpl.name)}" />
      </div>

      ${isSelo ? `
        <div>
          <label class="muted" style="font-size:12px;display:block;margin-bottom:6px;">Ritual do Selo (Categoria = Círculo)</label>
          <input type="hidden" id="ic-skill" value="${esc(currentRitualId)}" />
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;align-items:center;">
            <input type="text" id="ic-rit-search" placeholder="Buscar ritual por nome ou efeito..." style="flex:1;min-width:160px;padding:6px 10px;font-size:12.5px;" />
            <div style="display:flex;gap:4px;flex-wrap:wrap;" id="ic-rit-circles">
              ${['all', 1, 2, 3, 4].map((c) => `<button type="button" class="filter-pill ${c === 'all' ? 'active' : ''}" data-ic-rc="${c}">${c === 'all' ? 'Todos' : `${c}º`}</button>`).join('')}
            </div>
          </div>
          <div class="ritual-picker-grid" id="ic-rit-grid"></div>
        </div>
      ` : `
        <div>
          <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">
            ${isComp ? 'Elemento Vinculado' : isKit ? 'Perícia do Kit' : 'Perícia Beneficiada'}
          </label>
          <select id="ic-skill">${isComp ? elementOptionsHtml : skillOptionsHtml}</select>
        </div>
      `}

      ${
        hasFuncAdic
          ? `<div>
               <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Perícia Adicional (+2 — Função Adicional)</label>
               <select id="ic-skill-sec">${secSkillOptionsHtml}</select>
             </div>`
          : ''
      }

      <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:6px;">
        <button class="btn btn-sm" id="ic-cancel">Cancelar</button>
        <button class="btn btn-sm btn-primary" id="ic-save">${isEdit ? 'Salvar Alterações' : '+ Adicionar ao Inventário'}</button>
      </div>
    </div>
  `;

  if (modal.querySelector('.modal-dialog')) {
    modal.querySelector('.modal-dialog').style.maxWidth = isSelo ? '760px' : '480px';
  }
  modal.classList.add('open');
  if (isSelo) {
    let ritCircle = 'all';
    let ritQ = '';
    const hiddenInp = body.querySelector('#ic-skill');
    const ritGrid = body.querySelector('#ic-rit-grid');
    const nameInpSelo = body.querySelector('#ic-name');
    const drawSeloGrid = () => {
      const list = sortedRituais.filter((r) => {
        const mC = ritCircle === 'all' || String(r.circle) === String(ritCircle);
        const mQ = !ritQ || r.name.toLowerCase().includes(ritQ) || (r.desc || '').toLowerCase().includes(ritQ);
        return mC && mQ;
      });
      ritGrid.innerHTML = list.length === 0
        ? '<p class="muted" style="font-size:12px;">Nenhum ritual encontrado.</p>'
        : list.map((r) => {
            const elObj = D.ELEMENTS[r.element] || { name: r.element, color: 'var(--accent)' };
            const sel = hiddenInp.value === r.id;
            return `
              <button type="button" class="ritual-pick-card ${sel ? 'selected' : ''}" style="--el-color:${elObj.color};" data-pick-selo="${esc(r.id)}">
                <div class="ritual-pick-head">
                  <strong>${esc(r.name)}</strong>
                  <span class="tag" style="color:${elObj.color};border-color:${elObj.color};font-size:10px;">${r.circle}º · ${esc(elObj.name)} · Cat ${getCatRoman(r.circle)}</span>
                </div>
                <div class="muted" style="font-size:11.5px;text-align:left;">${esc((r.desc || '').slice(0, 110))}${(r.desc || '').length > 110 ? '…' : ''}</div>
              </button>
            `;
          }).join('');
      ritGrid.querySelectorAll('[data-pick-selo]').forEach((btn) => {
        btn.onclick = () => {
          hiddenInp.value = btn.dataset.pickSelo;
          const r = D.RITUAIS.find((x) => x.id === hiddenInp.value);
          if (nameInpSelo && (!nameInpSelo.value.trim() || /^Selo Paranormal(\s*\(.*\))?$/i.test(nameInpSelo.value.trim()))) {
            nameInpSelo.value = r ? `Selo Paranormal (${r.name})` : 'Selo Paranormal';
          }
          drawSeloGrid();
        };
      });
    };
    drawSeloGrid();
    const sInp = body.querySelector('#ic-rit-search');
    if (sInp) sInp.oninput = (e) => { ritQ = e.target.value.trim().toLowerCase(); drawSeloGrid(); };
    body.querySelectorAll('[data-ic-rc]').forEach((b) => {
      b.onclick = () => {
        ritCircle = b.dataset.icRc;
        body.querySelectorAll('[data-ic-rc]').forEach((x) => x.classList.toggle('active', x === b));
        drawSeloGrid();
      };
    });
  }

  const nameInput = body.querySelector('#ic-name');
  const skillSelect = body.querySelector('#ic-skill');
  if ((isKit || isComp || isSelo) && nameInput && skillSelect) {
    skillSelect.onchange = () => {
      const val = nameInput.value.trim();
      if (isSelo) {
        if (!val || /^Selo Paranormal(\s*\(.*\))?$/i.test(val)) {
          const r = D.RITUAIS.find((x) => x.id === skillSelect.value);
          nameInput.value = r ? `Selo Paranormal (${r.name})` : 'Selo Paranormal';
        }
      } else if (isComp) {
        const baseEsc = baseTpl.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        if (!val || new RegExp(`^${baseEsc}(\\s*\\(.*\\))?$`, 'i').test(val)) {
          const elObj = D.ELEMENTS[skillSelect.value];
          nameInput.value = elObj ? `${baseTpl.name} (${elObj.name})` : baseTpl.name;
        }
      } else if (!val || /^Kit de Perícia(\s*\(.*\))?$/i.test(val)) {
        const p = D.PERICIAS.find((x) => x.id === skillSelect.value);
        nameInput.value = p ? `Kit de Perícia (${p.name})` : 'Kit de Perícia';
      }
    };
  }

  const closeModal = () => modal.classList.remove('open');
  body.querySelector('#ic-close').onclick = closeModal;
  body.querySelector('#ic-cancel').onclick = closeModal;

  body.querySelector('#ic-save').onclick = async () => {
    const chosenVal = skillSelect.value;
    const chosenSkillId = (isComp || isSelo) ? '' : chosenVal;
    const chosenRitualObj = isSelo ? D.RITUAIS.find((r) => r.id === chosenVal) : null;
    const chosenRitualId = isSelo ? chosenVal : '';
    const chosenElementId = isSelo ? (chosenRitualObj?.element || '') : (isComp ? chosenVal : '');
    const chosenCat = isSelo && chosenRitualObj ? chosenRitualObj.circle : (baseTpl.cat || 0);
    const chosenSkillObj = (isComp || isSelo) ? null : D.PERICIAS.find((x) => x.id === chosenSkillId);
    const rawName = (nameInput.value || '').trim();
    const finalName = rawName || (isSelo ? `Selo Paranormal (${chosenRitualObj?.name || 'Ritual'})` : isComp ? `${baseTpl.name} (${D.ELEMENTS[chosenElementId]?.name || chosenElementId})` : (isKit && chosenSkillObj ? `Kit de Perícia (${chosenSkillObj.name})` : baseTpl.name));
    const secSel = body.querySelector('#ic-skill-sec');
    const secSkillId = secSel ? secSel.value : '';

    if (isEdit) {
      existingItem.name = finalName;
      if (isSelo) {
        existingItem.ritualId = chosenRitualId;
        existingItem.elementId = chosenElementId;
        existingItem.cat = chosenCat;
      } else if (isComp) {
        existingItem.elementId = chosenElementId;
      } else {
        existingItem.skillId = chosenSkillId;
      }
      if (hasFuncAdic) existingItem.secondarySkillId = secSkillId;
      await saveActiveChar(true);
      closeModal();
      toast(`${finalName} atualizado.`);
      renderSheet();
    } else {
      if (!ch.inventory) ch.inventory = [];
      ch.inventory.push({
        uid: uid('inv'),
        catalogId: tpl.id,
        name: finalName,
        type: tpl.type,
        subtype: tpl.subtype || tpl.type,
        prof: tpl.prof || '',
        cat: chosenCat,
        spaces: tpl.spaces || 0,
        qty: 1,
        equipped: false,
        isFavorite: false,
        skillId: chosenSkillId,
        elementId: chosenElementId,
        ritualId: chosenRitualId,
        dmg: tpl.dmg || '',
        crit: tpl.crit || '',
        range: tpl.range || '',
        dmgType: tpl.dmgType || '',
        agile: Boolean(tpl.agile),
        ammoMax: 0,
        ammoCurrent: 0,
        mods: [],
        maldicoes: []
      });
      await saveActiveChar(true);
      closeModal();
      toast(`${finalName} adicionado ao inventário.`);
      renderSheet();
    }
  };
}

// =========================================================================
// MODAL: OFICINA DE EQUIPAMENTOS (MELHORIAS & MALDIÇÕES)


export function openWorkshopModal(itemUid) {
  const ch = getActiveChar();
  if (!ch) return;
  const item = (ch.inventory || []).find((i) => i.uid === itemUid);
  if (!item) return;

  const modal = document.getElementById('modal-workshop');
  const body = document.getElementById('modal-workshop-body');

  const isFirearm = item.subtype && (item.subtype.startsWith('arma_fogo') || item.subtype.startsWith('fogo_'));
  const modPoolKey = item.type === 'arma' ? (isFirearm ? 'arma_fogo' : 'arma_cac') : item.type;
  const availableMods = D.MODIFICACOES[modPoolKey] || [];
  const maldPoolKey = item.type === 'arma' ? 'arma' : item.type === 'protecao' ? 'protecao' : item.type === 'acessorio' ? 'acessorio' : item.type === 'operacional' ? 'operacional' : null;
  const availableMalds = maldPoolKey ? D.MALDICOES[maldPoolKey] || [] : [];

  const activeMalds = (item.maldicoes || []).map((id) => findMaldObj(id)).filter(Boolean);
  const blockedElements = new Set();
  for (const am of activeMalds) {
    const elInfo = D.ELEMENTS[am.element];
    if (elInfo && elInfo.opposes) blockedElements.add(elInfo.opposes);
  }

  const finalCat = getItemFinalCategory(item, ch);

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2>⚙ Oficina: ${esc(item.name)}</h2>
        <div class="mono muted" style="font-size:12px;">Categoria Final: ${getCatRoman(finalCat)}</div>
      </div>
      <button class="btn btn-sm" id="ws-close">✕</button>
    </div>

    ${
      ch.classId === 'combatente' && ch.trackId === 'aniquilador' && item.type === 'arma'
        ? `<div style="margin-bottom:14px;">
             <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
               <input type="checkbox" id="ws-fav" ${item.isFavorite ? 'checked' : ''} style="width:auto;" />
               <span>Marcar como <strong>Arma Favorita (Aniquilador)</strong> — reduz categoria automaticamente</span>
             </label>
           </div>`
        : ''
    }

    <div class="powers-layout">
      <div>
        <h3 style="margin-top:0;font-size:14px;">Modificações (+1 Categoria cada)</h3>
        <div style="max-height:340px;overflow-y:auto;">
          ${availableMods
            .map((m) => {
              const active = (item.mods || []).includes(m.id);
              return `
                <div class="ability-card">
                  <div class="ability-card-head">
                    <h4>${esc(m.name)}</h4>
                    <button class="btn btn-xs ${active ? 'btn-danger' : 'btn-accent-outline'}" data-ws-mod="${m.id}">
                      ${active ? 'Remover' : '+ Aplicar'}
                    </button>
                  </div>
                  <p>${esc(m.effect)}</p>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <div>
        <h3 style="margin-top:0;font-size:14px;">Maldições (1ª +2 Cat, demais +1 Cat)</h3>
        <p class="muted" style="font-size:11.5px;margin-top:0;">Elementos opostos (Sangue ↔ Morte, Conhecimento ↔ Energia) não coexistem no mesmo item.</p>
        <div style="max-height:320px;overflow-y:auto;">
          ${
            availableMalds.length === 0
              ? `<p class="muted">Este tipo de item não recebe maldições.</p>`
              : availableMalds
                  .map((m) => {
                    const active = (item.maldicoes || []).includes(m.id);
                    const opposed = !active && blockedElements.has(m.element);
                    const elObj = D.ELEMENTS[m.element];
                    return `
                      <div class="ability-card" style="--el-color:${elObj?.color || 'var(--accent)'};opacity:${opposed ? 0.45 : 1};">
                        <div class="ability-card-head">
                          <h4>${esc(m.name)}</h4>
                          <div style="display:flex;gap:5px;align-items:center;">
                            <span class="tag" style="color:${elObj?.color}">${esc(elObj?.name || m.element)}</span>
                            <button class="btn btn-xs ${active ? 'btn-danger' : 'btn-accent-outline'}" data-ws-mald="${m.id}" ${opposed ? 'disabled title="Elemento oposto presente"' : ''}>
                              ${active ? 'Remover' : opposed ? 'Bloqueada' : '+ Amaldiçoar'}
                            </button>
                          </div>
                        </div>
                        <p>${esc(m.effect)}</p>
                      </div>
                    `;
                  })
                  .join('')
          }
        </div>
      </div>
    </div>
  `;

  modal.classList.add('open');
  body.querySelector('#ws-close').onclick = () => {
    modal.classList.remove('open');
    renderSheet();
  };

  const favChk = body.querySelector('#ws-fav');
  if (favChk) {
    favChk.onchange = async () => {
      for (const it of ch.inventory) it.isFavorite = false;
      item.isFavorite = favChk.checked;
      await saveActiveChar(true);
      openWorkshopModal(itemUid);
    };
  }

  body.querySelectorAll('[data-ws-mod]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.wsMod;
      if (!item.mods) item.mods = [];
      if (item.mods.includes(id)) item.mods = item.mods.filter((x) => x !== id);
      else item.mods.push(id);
      await saveActiveChar(true);
      openWorkshopModal(itemUid);
    };
  });

  body.querySelectorAll('[data-ws-mald]').forEach((btn) => {
    btn.onclick = async () => {
      const id = btn.dataset.wsMald;
      if (!item.maldicoes) item.maldicoes = [];
      if (item.maldicoes.includes(id)) item.maldicoes = item.maldicoes.filter((x) => x !== id);
      else item.maldicoes.push(id);
      await saveActiveChar(true);
      openWorkshopModal(itemUid);
    };
  });
}

// =========================================================================
// ABA 4: RITUAIS & GRIMÓRIO


export function renderRitualsTab(root, ch, d) {
  const rv = state.filters.ritualView;
  const rc = state.filters.ritualCircle;
  const re = state.filters.ritualElement;
  const rq = state.filters.ritualQuery.toLowerCase();

  const learnedIds = ch.rituals || [];
  const pool = rv === 'mine' ? D.RITUAIS.filter((r) => learnedIds.includes(r.id)) : D.RITUAIS;

  const filtered = pool.filter((r) => {
    const mC = rc === 'all' || String(r.circle) === String(rc);
    const effEl = getRitualElement(r, ch);
    const mE = re === 'all' || effEl === re || (r.element === 'variavel' && rv === 'all');
    const mQ = !rq || r.name.toLowerCase().includes(rq) || (r.desc || '').toLowerCase().includes(rq);
    return mC && mE && mQ;
  });

  root.innerHTML = `
    <div class="panel" style="margin-bottom:16px;">
      <div class="panel-header">
        <h3 class="panel-title">📜 Grimório Paranormal</h3>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
          <span class="tag tag-accent">DT de Rituais: ${d.ritualDT}</span>
          <span class="tag">Aprendidos: ${learnedIds.length}</span>
          <span class="tag">Círculo Máx.: ${d.maxRitualCircle > 0 ? d.maxRitualCircle + 'º' : 'Nenhum'}</span>
        </div>
      </div>

      <div class="ritual-filters">
        <button class="filter-pill ${rv === 'mine' ? 'active' : ''}" data-rv="mine">Meus Rituais (${learnedIds.length})</button>
        <button class="filter-pill ${rv === 'all' ? 'active' : ''}" data-rv="all">Grimório Completo (${D.RITUAIS.length})</button>
        <span class="muted">|</span>
        ${['all', 1, 2, 3, 4]
          .map(
            (c) =>
              `<button class="filter-pill ${String(rc) === String(c) ? 'active' : ''}" data-rc="${c}">${c === 'all' ? 'Todos Círculos' : c + 'º Círculo'}</button>`
          )
          .join('')}
        <span class="muted">|</span>
        ${['all', 'conhecimento', 'energia', 'morte', 'sangue', 'medo']
          .map((el) => {
            const elObj = D.ELEMENTS[el];
            return `<button class="filter-pill ${re === el ? 'active' : ''}" data-re="${el}" ${
              elObj ? `style="--pill-border:${elObj.color};--pill-color:${elObj.glow}"` : ''
            }>${el === 'all' ? 'Todos Elementos' : esc(elObj.name)}</button>`;
          })
          .join('')}
        <input type="text" id="rit-search" placeholder="Buscar ritual..." value="${esc(state.filters.ritualQuery)}" style="max-width:200px;margin-left:auto;" />
      </div>
    </div>

    <div id="rituals-list-wrap"></div>
  `;

  function renderRitualsList() {
    const wrap = root.querySelector('#rituals-list-wrap');
    if (!wrap) return;
    const rv2 = state.filters.ritualView;
    const rc2 = state.filters.ritualCircle;
    const re2 = state.filters.ritualElement;
    const rq2 = state.filters.ritualQuery.toLowerCase();
    const lIds = ch.rituals || [];
    const pl = rv2 === 'mine' ? D.RITUAIS.filter((r) => lIds.includes(r.id)) : D.RITUAIS;
    const fl = pl.filter((r) => {
      const mC = rc2 === 'all' || String(r.circle) === String(rc2);
      const rEls = getRitualElementsList(r, ch);
      const mE = re2 === 'all' || rEls.includes(re2) || (r.element === 'variavel' && rv2 === 'all');
      const mQ = !rq2 || r.name.toLowerCase().includes(rq2) || (r.desc || '').toLowerCase().includes(rq2);
      return mC && mE && mQ;
    });
    const renderRitualCardHtml = (r, forcedEl = null) => {
      const amEls = r.element === 'variavel' ? getRitualElementsList(r, ch) : [];
      const effEl = forcedEl || getRitualElement(r, ch);
      const elObj = D.ELEMENTS[effEl] || { name: effEl === 'variavel' ? 'Elemento à Escolha' : effEl, color: 'var(--accent)' };
      const known = lIds.includes(r.id);
      const baseCost = r.circle === 1 ? 1 : r.circle === 2 ? 3 : r.circle === 3 ? 6 : 10;
      const canAddMoreAmald = r.id === 'amaldiçoar_arma' && amEls.length < 4;
      return `
        <article class="ritual-card" style="--el-color:${elObj.color}">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div>
              <strong style="font-size:15px;">${esc(r.name)}${forcedEl ? ` (${esc(elObj.name)})` : ''}</strong>
              <div class="mono" style="font-size:11px;color:${elObj.color};">
                ${r.circle}º Círculo · ${esc(elObj.name)} · ${baseCost} ${d.usePD ? 'PD' : 'PE'}
              </div>
            </div>
            <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;">
              <button class="btn btn-xs btn-accent-outline" data-cast-ritual="${esc(r.id)}" data-cast-el="${forcedEl ? esc(forcedEl) : ''}">⚡ Conjurar</button>
              ${r.id === 'amaldiçoar_arma'
                ? `${canAddMoreAmald ? `<button class="btn btn-xs btn-primary" data-add-amald="1">+ ${known ? 'Elemento' : 'Aprender'} (${amEls.length}/4)</button>` : ''}
                   ${forcedEl
                     ? `<button class="btn btn-xs btn-danger" data-rem-amald="${esc(forcedEl)}">Remover</button>`
                     : known
                       ? `<button class="btn btn-xs btn-danger" data-toggle-ritual="${esc(r.id)}">Remover</button>`
                       : ''}`
                : `<button class="btn btn-xs ${known ? 'btn-danger' : 'btn-primary'}" data-toggle-ritual="${esc(r.id)}">
                     ${known ? 'Remover' : '+ Aprender'}
                   </button>`}
            </div>
          </div>
          ${r.id === 'amaldiçoar_arma' && !forcedEl && amEls.length > 0
            ? `<div class="badges-row" style="margin-top:2px;">
                 ${amEls.map((el) => {
                   const eo = D.ELEMENTS[el];
                   return `<span class="tag" style="border-color:${eo?.color};color:${eo?.color};">${esc(eo?.name || el)} <button type="button" class="btn btn-xs" style="padding:0 4px;margin-left:3px;" data-rem-amald="${esc(el)}" title="Remover ${esc(eo?.name || el)}">✕</button></span>`;
                 }).join('')}
               </div>`
            : ''}
          <div class="ritual-meta">
            <span>Exec: ${esc(r.exec)}</span> ·
            <span>Alc: ${esc(r.range)}</span> ·
            <span>Dur: ${esc(r.duration)}</span>
            ${r.res ? ` · <span>Res: ${esc(r.res)}</span>` : ''}
          </div>
          <div style="font-size:12.5px;color:var(--text-secondary);">${esc(r.desc)}</div>
          ${r.discente || r.verdadeiro
            ? `<div class="ritual-forms">
                ${r.discente ? `<div><strong>Discente:</strong> ${esc(r.discente)}</div>` : ''}
                ${r.verdadeiro ? `<div><strong>Verdadeiro:</strong> ${esc(r.verdadeiro)}</div>` : ''}
              </div>`
            : ''}
        </article>
      `;
    };
    const cardsHtml = fl.flatMap((r) => {
      if (r.id === 'amaldiçoar_arma' && rv2 === 'mine') {
        const amEls = getRitualElementsList(r, ch).filter((el) => re2 === 'all' || el === re2);
        return amEls.map((el) => renderRitualCardHtml(r, el));
      }
      return [renderRitualCardHtml(r, null)];
    }).join('');
    wrap.innerHTML = !cardsHtml
      ? `<div class="panel" style="text-align:center;padding:30px;">
           <p class="muted">${rv2 === 'mine' ? 'Você ainda não aprendeu rituais com estes filtros. Alterne para "Grimório Completo" para adicionar.' : 'Nenhum ritual encontrado.'}</p>
         </div>`
      : `<div class="rituals-grid">${cardsHtml}</div>`;

    wrap.querySelectorAll('[data-ritual-el]').forEach((sel) => {
      sel.onchange = async () => {
        if (!ch.ritualElements) ch.ritualElements = {};
        ch.ritualElements[sel.dataset.ritualEl] = sel.value;
        await saveActiveChar(true);
        renderRitualsList();
      };
    });
    wrap.querySelectorAll('[data-toggle-ritual]').forEach((b) => {
      b.onclick = async () => {
        const rid = b.dataset.toggleRitual;
        if (!ch.rituals) ch.rituals = [];
        if (ch.rituals.includes(rid)) ch.rituals = ch.rituals.filter((x) => x !== rid);
        else ch.rituals.push(rid);
        await saveActiveChar(true);
        renderRitualsTab(root, ch, d);
      };
    });
    wrap.querySelectorAll('[data-add-amald]').forEach((b) => {
      b.onclick = () => openChooseElementForRitualModal('amaldiçoar_arma', () => renderRitualsTab(root, ch, d));
    });
    wrap.querySelectorAll('[data-rem-amald]').forEach((b) => {
      b.onclick = async () => {
        const el = b.dataset.remAmald;
        const cur = getRitualElementsList({ id: 'amaldiçoar_arma', element: 'variavel' }, ch).filter((x) => x !== el);
        if (!ch.ritualElements) ch.ritualElements = {};
        ch.ritualElements['amaldiçoar_arma'] = cur;
        if (cur.length === 0) ch.rituals = (ch.rituals || []).filter((x) => x !== 'amaldiçoar_arma');
        await saveActiveChar(true);
        renderRitualsTab(root, ch, d);
      };
    });
    wrap.querySelectorAll('[data-cast-ritual]').forEach((b) => {
      b.onclick = () => openCastRitualModal(b.dataset.castRitual, b.dataset.castEl || '');
    });
  }

  renderRitualsList();

  root.querySelector('#rit-search').oninput = (e) => {
    state.filters.ritualQuery = e.target.value;
    renderRitualsList();
  };
  root.querySelectorAll('[data-rv]').forEach((b) => {
    b.onclick = () => {
      state.filters.ritualView = b.dataset.rv;
      renderRitualsTab(root, ch, d);
    };
  });
  root.querySelectorAll('[data-rc]').forEach((b) => {
    b.onclick = () => {
      state.filters.ritualCircle = b.dataset.rc;
      renderRitualsTab(root, ch, d);
    };
  });
  root.querySelectorAll('[data-re]').forEach((b) => {
    b.onclick = () => {
      state.filters.ritualElement = b.dataset.re;
      renderRitualsTab(root, ch, d);
    };
  });

  root.querySelectorAll('[data-ritual-el]').forEach((sel) => {
    sel.onchange = async () => {
      if (!ch.ritualElements) ch.ritualElements = {};
      ch.ritualElements[sel.dataset.ritualEl] = sel.value;
      await saveActiveChar(true);
      renderRitualsTab(root, ch, d);
    };
  });

  root.querySelectorAll('[data-toggle-ritual]').forEach((b) => {
    b.onclick = async () => {
      const rid = b.dataset.toggleRitual;
      if (!ch.rituals) ch.rituals = [];
      if (ch.rituals.includes(rid)) {
        ch.rituals = ch.rituals.filter((x) => x !== rid);
        await saveActiveChar(true);
        renderRitualsTab(root, ch, d);
      } else {
        if (rid === 'amaldiçoar_arma') {
          openChooseElementForRitualModal(rid, () => renderRitualsTab(root, ch, d));
          return;
        }
        ch.rituals.push(rid);
        await saveActiveChar(true);
        renderRitualsTab(root, ch, d);
      }
    };
  });

  root.querySelectorAll('[data-cast-ritual]').forEach((b) => {
    b.onclick = () => openCastRitualModal(b.dataset.castRitual);
  });
}


export function openChooseElementForRitualModal(ritualId, onDone, targetCh = null) {
  const ch = targetCh || (state._nexUpgradeDraft ? state._nexUpgradeDraft.draft : getActiveChar());
  const r = D.RITUAIS.find((x) => x.id === ritualId);
  if (!ch || !r) return;
  const modal = document.getElementById('modal-ritual-cast');
  const body = document.getElementById('modal-ritual-cast-body');

  const existingEls = getRitualElementsList(r, ch);
  body.innerHTML = `
    <div class="modal-header">
      <h2>✦ Escolher Elemento — ${esc(r.name)}</h2>
      <button class="btn btn-sm" id="elr-close">✕</button>
    </div>
    <p class="muted" style="font-size:13px;">Você pode aprender <strong>${esc(r.name)}</strong> para cada um dos 4 elementos (${existingEls.length}/4):</p>
    <div class="upgrade-cards-grid" style="grid-template-columns:repeat(2,1fr);">
      ${['conhecimento', 'energia', 'morte', 'sangue']
        .map((el) => {
          const elObj = D.ELEMENTS[el];
          const hasEl = existingEls.includes(el);
          return `
            <button class="upgrade-choice-card ${hasEl ? 'selected' : ''}" style="border-color:${elObj.color};" data-pick-rit-el="${el}" ${hasEl ? 'disabled' : ''}>
              <strong style="color:${elObj.color}">${hasEl ? '✓ ' : ''}${esc(elObj.name)}</strong>
              <span class="muted" style="font-size:11.5px;">${hasEl ? 'Já aprendido na ficha' : esc(elObj.motto)}</span>
            </button>
          `;
        })
        .join('')}
    </div>
  `;
  modal.classList.add('open');
  body.querySelector('#elr-close').onclick = () => modal.classList.remove('open');
  body.querySelectorAll('[data-pick-rit-el]').forEach((btn) => {
    btn.onclick = async () => {
      const el = btn.dataset.pickRitEl;
      if (!ch.rituals) ch.rituals = [];
      if (!ch.rituals.includes(ritualId)) ch.rituals.push(ritualId);
      if (!ch.ritualElements) ch.ritualElements = {};
      const nextEls = [...new Set([...existingEls, el])];
      ch.ritualElements[ritualId] = nextEls;
      if (!(state._nexUpgradeDraft && ch === state._nexUpgradeDraft.draft)) await saveActiveChar(true);
      toast(`${r.name} (${D.ELEMENTS[el].name}) aprendido!`);
      modal.classList.remove('open');
      if (onDone) onDone();
    };
  });
}

export function openLearnRitualModal({ maxCircle = 4, title = '📜 Aprender Ritual', subtitle = '', onSelect }) {
  const ch = (state._nexUpgradeDraft ? state._nexUpgradeDraft.draft : null) || getActiveChar();
  if (!ch) return;
  const modal = document.getElementById('modal-ritual-cast');
  const body = document.getElementById('modal-ritual-cast-body');
  if (modal.querySelector('.modal-dialog')) modal.querySelector('.modal-dialog').style.maxWidth = '760px';

  let ritCircle = 'all';
  let ritEl = 'all';
  let ritQ = '';
  const eligible = D.RITUAIS.filter((r) => r.circle <= maxCircle).sort((a, b) => a.circle - b.circle || a.name.localeCompare(b.name));

  body.innerHTML = `
    <div class="modal-header">
      <div>
        <h2>${esc(title)}</h2>
        ${subtitle ? `<p class="muted" style="font-size:12px;margin:4px 0 0;">${esc(subtitle)}</p>` : ''}
      </div>
      <button class="btn btn-sm" id="lr-close">✕</button>
    </div>
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;align-items:center;">
      <input type="text" id="lr-search" placeholder="Buscar ritual por nome ou efeito..." style="flex:1;min-width:170px;padding:6px 10px;font-size:12.5px;" />
      <div style="display:flex;gap:4px;flex-wrap:wrap;">
        ${['all', ...[1, 2, 3, 4].filter((c) => c <= maxCircle)].map((c) => `<button type="button" class="filter-pill ${c === 'all' ? 'active' : ''}" data-lr-c="${c}">${c === 'all' ? 'Todos' : `${c}º`}</button>`).join('')}
      </div>
    </div>
    <div style="display:flex;gap:4px;flex-wrap:wrap;margin-bottom:10px;">
      ${['all', 'conhecimento', 'energia', 'morte', 'sangue', 'medo'].map((el) => `<button type="button" class="filter-pill ${el === 'all' ? 'active' : ''}" data-lr-e="${el}">${el === 'all' ? 'Todos Elementos' : esc(D.ELEMENTS[el].name)}</button>`).join('')}
    </div>
    <div class="ritual-picker-grid" id="lr-grid" style="max-height:52vh;"></div>
  `;
  modal.classList.add('open');
  body.querySelector('#lr-close').onclick = () => modal.classList.remove('open');

  const drawGrid = () => {
    const grid = body.querySelector('#lr-grid');
    if (!grid) return;
    const list = eligible.filter((r) => {
      const mC = ritCircle === 'all' || String(r.circle) === String(ritCircle);
      const mE = ritEl === 'all' || r.element === ritEl || r.element === 'variavel';
      const mQ = !ritQ || r.name.toLowerCase().includes(ritQ) || (r.desc || '').toLowerCase().includes(ritQ);
      return mC && mE && mQ;
    });
    grid.innerHTML = list.length === 0
      ? '<p class="muted" style="font-size:12px;">Nenhum ritual encontrado.</p>'
      : list.map((r) => {
          const elObj = D.ELEMENTS[r.element] || { name: 'Variável', color: 'var(--accent)' };
          const known = (ch.rituals || []).includes(r.id);
          return `
            <button type="button" class="ritual-pick-card ${known ? 'selected' : ''}" style="--el-color:${elObj.color};" data-lr-pick="${esc(r.id)}">
              <div class="ritual-pick-head">
                <strong>${esc(r.name)}</strong>
                <span class="tag" style="color:${elObj.color};border-color:${elObj.color};font-size:10px;">${r.circle}º · ${esc(elObj.name)}</span>
              </div>
              <div class="mono muted" style="font-size:10.5px;text-align:left;">${esc(r.exec)} · ${esc(r.range)}${known ? ' · ✓ Já conhecido' : ''}</div>
              <div class="muted" style="font-size:11.5px;text-align:left;">${esc((r.desc || '').slice(0, 120))}${(r.desc || '').length > 120 ? '…' : ''}</div>
            </button>
          `;
        }).join('');
    grid.querySelectorAll('[data-lr-pick]').forEach((btn) => {
      btn.onclick = () => {
        const r = D.RITUAIS.find((x) => x.id === btn.dataset.lrPick);
        if (!r) return;
        if (r.id === 'amaldiçoar_arma') {
          body.innerHTML = `
            <div class="modal-header">
              <h2>✦ Escolher Elemento — ${esc(r.name)}</h2>
              <button class="btn btn-sm" id="lra-close">✕</button>
            </div>
            <p class="muted" style="font-size:13px;">Escolha o elemento que será imbuído com <strong>${esc(r.name)}</strong>:</p>
            <div class="upgrade-cards-grid" style="grid-template-columns:repeat(2,1fr);">
              ${['conhecimento', 'energia', 'morte', 'sangue'].map((el) => {
                const elObj = D.ELEMENTS[el];
                return `
                  <button class="upgrade-choice-card" style="border-color:${elObj.color};" data-lra-el="${el}">
                    <strong style="color:${elObj.color}">${esc(elObj.name)}</strong>
                    <span class="muted" style="font-size:11.5px;">${esc(elObj.motto)}</span>
                  </button>
                `;
              }).join('')}
            </div>
          `;
          body.querySelector('#lra-close').onclick = () => modal.classList.remove('open');
          body.querySelectorAll('[data-lra-el]').forEach((eb) => {
            eb.onclick = () => {
              modal.classList.remove('open');
              if (onSelect) onSelect(r, eb.dataset.lraEl);
            };
          });
          return;
        }
        modal.classList.remove('open');
        if (onSelect) onSelect(r, r.element);
      };
    });
  };
  drawGrid();
  const sInp = body.querySelector('#lr-search');
  if (sInp) {
    sInp.focus();
    sInp.oninput = (e) => { ritQ = e.target.value.trim().toLowerCase(); drawGrid(); };
  }
  body.querySelectorAll('[data-lr-c]').forEach((b) => {
    b.onclick = () => {
      ritCircle = b.dataset.lrC;
      body.querySelectorAll('[data-lr-c]').forEach((x) => x.classList.toggle('active', x === b));
      drawGrid();
    };
  });
  body.querySelectorAll('[data-lr-e]').forEach((b) => {
    b.onclick = () => {
      ritEl = b.dataset.lrE;
      body.querySelectorAll('[data-lr-e]').forEach((x) => x.classList.toggle('active', x === b));
      drawGrid();
    };
  });
}


export function openCastRitualModal(ritualId, forcedEl = '') {
  const ch = getActiveChar();
  const r = D.RITUAIS.find((x) => x.id === ritualId);
  if (!ch || !r) return;
  const d = computeDerived(ch);
  const modal = document.getElementById('modal-ritual-cast');
  const body = document.getElementById('modal-ritual-cast-body');
  const amEls = r.element === 'variavel' ? getRitualElementsList(r, ch) : [];
  const effEl = forcedEl || getRitualElement(r, ch);
  const elName = D.ELEMENTS[effEl]?.name || effEl;
  const elLabel = effEl !== 'variavel' ? ` (${elName})` : '';
  const hasClassPw = (pid) => (ch.classPowers || []).includes(pid) || (Array.isArray(ch.customChoices?.expansao_conhecimento) ? ch.customChoices.expansao_conhecimento : [ch.customChoices?.expansao_conhecimento]).some((x) => x?.id === pid);
  const isEspEl = hasClassPw('especialista_elemento') && ch.customChoices?.especialista_elemento === elName;
  const isMestreEl = hasClassPw('mestre_elemento') && ch.customChoices?.especialista_elemento === elName;
  const isPredileto = hasClassPw('ritual_predileto') && ch.customChoices?.ritual_predileto === r.name;

  const hasCajadoSangue = effEl === 'sangue' && (ch.inventory || []).some((it) => it.equipped && it.catalogId === 'cajado_cruz_sangue');
  const hasAntena = (ch.inventory || []).some((it) => it.equipped && it.catalogId === 'a_antena');
  const effDT = d.ritualDT + (isEspEl ? 2 : 0) + (hasCajadoSangue ? 1 : 0) + (hasAntena ? 3 : 0);
  const costReduction = (isMestreEl ? 1 : 0) + (isPredileto ? 1 : 0) + (hasCajadoSangue ? 1 : 0);
  const alquebradoExtra = (ch.conditions || []).includes('alquebrado') ? 1 : 0;
  const rawCircleCost = r.circle === 1 ? 1 : r.circle === 2 ? 3 : r.circle === 3 ? 6 : 10;
  const baseCost = Math.max(1, rawCircleCost - costReduction) + alquebradoExtra;
  const resLabel = d.usePD ? 'PD' : 'PE';
  const curPool = d.usePD ? (ch.pd ?? d.pdMax) : (ch.pe ?? d.peMax);

  // Verificar Componentes Ritualísticos & dispensas
  const needsComponent = effEl !== 'medo' && effEl !== 'variavel';
  const hasComponent = !needsComponent || (ch.inventory || []).some((it) => it.catalogId === 'componentes_ritualisticos' && it.elementId === effEl);
  const hasCamuflar = hasClassPw('camuflar_ocultismo');
  const hasAffinityBypass = ch.affinity && ch.affinity !== 'none' && ch.affinity === effEl;
  const componentOk = !needsComponent || hasComponent || hasCamuflar || hasAffinityBypass;
  const compBadge = !needsComponent
    ? `<span class="tag tag-accent">✦ Sem Componente (${esc(elName)})</span>`
    : hasComponent
      ? `<span class="tag tag-accent">✓ Componentes: ${esc(elName)}</span>`
      : hasAffinityBypass
        ? `<span class="tag tag-accent">✓ Afinidade dispensa componentes</span>`
        : hasCamuflar
          ? `<span class="tag tag-accent">✓ Camuflar Ocultismo</span>`
          : `<span class="tag tag-danger">⚠ Sem Componentes de ${esc(elName)}</span>`;

  function parseExtraPe(txt) {
    if (!txt) return 0;
    const m = txt.match(/\+(\d+)\s*PE/i);
    return m ? parseInt(m[1], 10) : 2;
  }
  function extractRitualDice(txt) {
    if (!txt) return '';
    const m = String(txt).match(/(\d+d\d+(?:\s*[+-]\s*\d+)?)/i);
    return m ? m[1].replace(/\s+/g, '') : '';
  }
  const disExtra = parseExtraPe(r.discente);
  const verExtra = parseExtraPe(r.verdadeiro);
  const normDice = extractRitualDice(r.desc);
  const disDice = extractRitualDice(r.discente) || normDice;
  const verDice = extractRitualDice(r.verdadeiro) || disDice || normDice;

  body.innerHTML = `
    <div class="modal-header">
      <h2>⚡ Conjurar: ${esc(r.name)}${esc(elLabel)}</h2>
      <button class="btn btn-sm" id="rc-close">✕</button>
    </div>
    ${amEls.length > 1 ? `
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;align-items:center;">
        <span class="mono muted" style="font-size:11px;">Elemento:</span>
        ${amEls.map((el) => {
          const eo = D.ELEMENTS[el];
          return `<button type="button" class="filter-pill ${effEl === el ? 'active' : ''}" data-rc-switch-el="${esc(el)}" style="--pill-border:${eo?.color};--pill-color:${eo?.glow};">${esc(eo?.name || el)}</button>`;
        }).join('')}
      </div>
    ` : ''}
    <div class="badges-row" style="margin-bottom:12px;">
      <span class="tag tag-accent">DT ${effDT}</span>
      <span class="tag">Limite ${resLabel}/Turno: ${d.peLimit}</span>
      <span class="tag">${resLabel} Atual: ${curPool}</span>
      ${compBadge}
      ${isEspEl ? `<span class="tag tag-accent">✦ Especialista (+2 DT)</span>` : ''}
      ${isMestreEl ? `<span class="tag tag-accent">✦ Mestre (-1 ${resLabel})</span>` : ''}
      ${isPredileto ? `<span class="tag tag-accent">✦ Predileto (-1 ${resLabel})</span>` : ''}
      ${hasCajadoSangue ? `<span class="tag tag-accent">✦ Cajado Sangue (-1 ${resLabel}, +1 DT)</span>` : ''}
      ${hasAntena ? `<span class="tag tag-accent">✦ A Antena (+3 DT)</span>` : ''}
      ${alquebradoExtra ? `<span class="tag tag-danger">⚠ Alquebrado (+1 ${resLabel})</span>` : ''}
    </div>
    <label style="display:flex;align-items:center;gap:8px;font-size:12px;margin-bottom:10px;cursor:pointer;color:var(--text-secondary);">
      <input type="checkbox" id="rc-keep-active" style="width:auto;" ${/sustentad|cena|dia/i.test(String(r.duration || '')) ? 'checked' : ''} />
      <span>✦ Manter ritual ativo na cena / sustentado (${esc(r.duration || 'Instantânea')})</span>
    </label>
    <div style="display:grid;gap:10px;">
      <button class="upgrade-choice-card" data-cast-cost="${baseCost}" data-cast-form="Normal" data-cast-dice="${esc(normDice)}">
        <strong>Forma Normal — ${baseCost} ${resLabel}${normDice ? ` · 🎲 ${esc(normDice)}` : ''} ${baseCost > d.peLimit ? `<span class="tag tag-danger">⚠ Excede Limite/Turno (${d.peLimit})</span>` : ''}</strong>
        <span class="muted" style="font-size:12px;">${esc(r.desc)}</span>
      </button>
      ${
        r.discente
          ? `<button class="upgrade-choice-card" data-cast-cost="${baseCost + disExtra}" data-cast-form="Discente" data-cast-dice="${esc(disDice)}">
               <strong>Forma Discente — ${baseCost + disExtra} ${resLabel}${disDice ? ` · 🎲 ${esc(disDice)}` : ''} ${(baseCost + disExtra) > d.peLimit ? `<span class="tag tag-danger">⚠ Excede Limite/Turno (${d.peLimit})</span>` : ''}</strong>
               <span class="muted" style="font-size:12px;">${esc(r.discente)}</span>
             </button>`
          : ''
      }
      ${
        r.verdadeiro
          ? `<button class="upgrade-choice-card" data-cast-cost="${baseCost + verExtra}" data-cast-form="Verdadeiro" data-cast-dice="${esc(verDice)}">
               <strong>Forma Verdadeira — ${baseCost + verExtra} ${resLabel}${verDice ? ` · 🎲 ${esc(verDice)}` : ''} ${(baseCost + verExtra) > d.peLimit ? `<span class="tag tag-danger">⚠ Excede Limite/Turno (${d.peLimit})</span>` : ''}</strong>
               <span class="muted" style="font-size:12px;">${esc(r.verdadeiro)}</span>
             </button>`
          : ''
      }
    </div>
  `;
  modal.classList.add('open');
  body.querySelector('#rc-close').onclick = () => modal.classList.remove('open');
  body.querySelectorAll('[data-rc-switch-el]').forEach((b) => {
    b.onclick = () => openCastRitualModal(ritualId, b.dataset.rcSwitchEl);
  });

  body.querySelectorAll('[data-cast-cost]').forEach((btn) => {
    btn.onclick = async () => {
      const cost = Number(btn.dataset.castCost);
      const form = btn.dataset.castForm;
      const effectDice = btn.dataset.castDice || '';
      if (!componentOk) {
        toast(`Aviso: Você não possui Componentes Ritualísticos de ${elName}!`);
      }
      if (curPool < cost) {
        toast(`${resLabel} insuficiente! Necessário ${cost} ${resLabel} (atual: ${curPool}).`);
        return;
      }
      if (d.usePD) ch.pd = curPool - cost;
      else ch.pe = curPool - cost;
      const keepActiveChk = body.querySelector('#rc-keep-active');
      if (keepActiveChk && keepActiveChk.checked) {
        if (!Array.isArray(ch.activeRituals)) ch.activeRituals = [];
        const existingIdx = ch.activeRituals.findIndex((x) => x.id === r.id && x.element === effEl);
        const entry = { id: r.id, name: r.name, element: effEl, form, duration: r.duration || 'Cena', isSustained: /sustentad/i.test(String(r.duration || '')) };
        if (existingIdx >= 0) ch.activeRituals[existingIdx] = entry;
        else ch.activeRituals.push(entry);
      }
      await saveActiveChar(true);
      renderSheet();
      const ocDT = 20 + cost;
      const ocBonus = (ch.skills.ocultismo?.tier || 0) + (ch.skills.ocultismo?.other || 0) + getEquipSkillBonus(ch, 'ocultismo');

      body.innerHTML = `
        <div class="modal-header">
          <div>
            <h2>⚡ ${esc(r.name)}${esc(elLabel)} — ${esc(form)}</h2>
            <div class="mono muted" style="font-size:12px;">Gastou ${cost} ${resLabel} · DT do Ritual: ${effDT} · DT Custo do Paranormal: ${ocDT}</div>
          </div>
          <button class="btn btn-sm" id="rc-step2-close">✕</button>
        </div>

        <div style="display:grid;gap:12px;">
          <div class="ability-card" style="margin:0;">
            <div class="ability-card-head">
              <h4>🧠 Custo do Paranormal (Ocultismo vs DT ${ocDT})</h4>
              <button type="button" class="btn btn-sm btn-accent-outline" id="rc-roll-oc">🎲 Rolar Ocultismo</button>
            </div>
            <div id="rc-oc-result" class="muted" style="font-size:12.5px;">Clique para testar Ocultismo (${ch.attrs.int}d20 + ${ocBonus}) contra DT ${ocDT}.</div>
          </div>

          <div class="ability-card" style="margin:0;">
            <div class="ability-card-head">
              <h4>💥 Dano / Efeito do Ritual</h4>
              ${effectDice
                ? `<button type="button" class="btn btn-sm btn-primary" id="rc-roll-dmg">🎲 Rolar ${esc(effectDice)}</button>`
                : `<span class="tag">Sem dados automáticos</span>`}
            </div>
            <div id="rc-dmg-result" class="muted" style="font-size:12.5px;">
              ${effectDice ? `Clique para rolar os dados de efeito (${esc(effectDice)}).` : 'Este ritual não possui fórmula de dano/cura fixa nesta forma.'}
            </div>
          </div>
        </div>

        <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px;">
          <button type="button" class="btn btn-sm" id="rc-step2-done">Concluir</button>
        </div>
      `;

      const closeStep2 = () => { modal.classList.remove('open'); renderSheet(); };
      body.querySelector('#rc-step2-close').onclick = closeStep2;
      body.querySelector('#rc-step2-done').onclick = closeStep2;

      const ocBtn = body.querySelector('#rc-roll-oc');
      const ocResEl = body.querySelector('#rc-oc-result');
      if (ocBtn && ocResEl) {
        ocBtn.onclick = () => {
          const ocRoll = rollOrdemDice(
            ch.attrs.int,
            ocBonus,
            `Ocultismo (Custo do Paranormal: ${r.name}${elLabel})`,
            `${form} · Gastou ${cost} ${resLabel} · DT Custo ${ocDT} · DT Alvo ${effDT}`,
            20,
            { attrKey: 'int', skillId: 'ocultismo', isAttack: false, rollType: 'ritual' }
          );
          const passed = ocRoll ? ocRoll.total >= ocDT : true;
          if (passed) {
            ocResEl.innerHTML = `<span style="color:var(--success);font-weight:700;">✓ Passou (${ocRoll.total} ≥ DT ${ocDT})</span> <span class="mono muted">· [${ocRoll.rolls.join(', ')}] + ${ocBonus}</span>`;
            toast(`Passou no Custo do Paranormal (${ocRoll.total} ≥ DT ${ocDT})!`);
          } else {
            const failBy5 = ocDT - ocRoll.total >= 5 || ocRoll.chosen === 1;
            const sanLbl = d.usePD ? 'PD' : 'SAN';
            ocResEl.innerHTML = `
              <div style="color:#8f1818;font-weight:700;margin-bottom:6px;">⚠ Falhou (${ocRoll.total} < DT ${ocDT}) — Perde ${cost} ${sanLbl}${failBy5 && !d.usePD ? ' e 1 SAN Máx. permanente' : ''} <span class="mono muted" style="font-weight:400;">· [${ocRoll.rolls.join(', ')}] + ${ocBonus}</span></div>
              <button type="button" class="btn btn-xs btn-danger" id="rc-fail-apply-inline">🧠 Descontar (-${cost} ${sanLbl}${failBy5 && !d.usePD ? ' / -1 Máx' : ''})</button>
            `;
            const applyBtn = ocResEl.querySelector('#rc-fail-apply-inline');
            if (applyBtn) {
              applyBtn.onclick = async () => {
                if (d.usePD) {
                  ch.pd = Math.max(0, (ch.pd ?? d.pdMax) - cost);
                } else {
                  if (failBy5) ch.bonusSanMax = (ch.bonusSanMax || 0) - 1;
                  ch.san = Math.max(0, (ch.san ?? d.sanMax) - cost);
                }
                await saveActiveChar(true);
                renderSheet();
                applyBtn.disabled = true;
                applyBtn.textContent = `✓ Descontado (-${cost} ${sanLbl})`;
                toast(`Custo do Paranormal aplicado (-${cost} ${sanLbl}).`);
              };
            }
          }
        };
      }

      const dmgBtn = body.querySelector('#rc-roll-dmg');
      const dmgResEl = body.querySelector('#rc-dmg-result');
      if (dmgBtn && dmgResEl && effectDice) {
        dmgBtn.onclick = () => {
          const dRoll = rollDamageFormula(effectDice, `${r.name} (${form})`);
          if (dRoll) {
            dmgResEl.innerHTML = `<span style="color:var(--accent);font-weight:700;">💥 Total: ${dRoll.total}</span> <span class="mono muted">· ${esc(dRoll.formula)} → [${dRoll.rolls.join(', ')}]${dRoll.bonus ? (dRoll.bonus > 0 ? ' + ' + dRoll.bonus : ' ' + dRoll.bonus) : ''}</span>`;
          }
        };
      }
    };
  });
}

// =========================================================================
// ABA 5: DOSSIÊ & NOTAS


export function renderBioTab(root, ch) {
  root.innerHTML = `
    <div class="panel">
      <div class="panel-header">
        <h3 class="panel-title">Dossiê Biográfico</h3>
        <button class="btn btn-sm" id="bio-export-btn">Exportar Ficha JSON</button>
      </div>
      <div class="creator-grid">
        <div style="display:grid;gap:10px;">
          <div>
            <label class="field-label">Retrato / Avatar (URL ou Upload)</label>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              ${renderAvatarThumb(ch, 42)}
              <input type="text" id="bio-avatar-url" placeholder="https://... (opcional)" value="${esc(ch.avatarUrl || '')}" style="flex:1;min-width:160px;" />
              <label class="btn btn-xs" style="cursor:pointer;">
                📷 Enviar Imagem
                <input type="file" id="bio-avatar-file" accept="image/*" style="display:none;" />
              </label>
              ${ch.avatarUrl ? `<button class="btn btn-xs btn-danger" id="bio-avatar-clear" title="Remover avatar">✕</button>` : ''}
            </div>
          </div>
          <div>
            <label class="field-label">Nome do Agente</label>
            <input type="text" id="bio-name" value="${esc(ch.name)}" />
          </div>
          <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(110px, 1fr));gap:8px;">
            <div>
              <label class="field-label">Jogador</label>
              <input type="text" id="bio-player" value="${esc(ch.player || '')}" />
            </div>
            <div>
              <label class="field-label">Idade</label>
              <input type="text" id="bio-age" value="${esc(ch.age || '')}" />
            </div>
            <div>
              <label class="field-label">PP (Prestígio)</label>
              <input type="number" id="bio-pp" value="${ch.pp || 0}" />
            </div>
          </div>
        </div>
        <div>
          <label class="field-label">História, Aparência & Anotações de Missão</label>
          <textarea id="bio-notes" rows="8">${esc(ch.notes || '')}</textarea>
        </div>
      </div>
      <div style="margin-top:12px;display:flex;justify-content:flex-end;">
        <button class="btn btn-primary" id="bio-save-btn">Salvar Alterações</button>
      </div>
    </div>
  `;

  root.querySelector('#bio-export-btn').onclick = () => downloadJson(ch, `${(ch.name || 'agente').toLowerCase().replace(/\s+/g, '_')}.json`);
  root.querySelector('#bio-save-btn').onclick = async () => {
    ch.name = root.querySelector('#bio-name').value.trim() || ch.name;
    ch.player = root.querySelector('#bio-player').value.trim();
    ch.age = root.querySelector('#bio-age').value.trim();
    ch.pp = Number(root.querySelector('#bio-pp').value) || 0;
    const avUrl = root.querySelector('#bio-avatar-url')?.value.trim() || '';
    ch.avatarUrl = avUrl;
    ch.notes = root.querySelector('#bio-notes').value;
    await saveActiveChar(false);
    renderSheet();
  };
  const avClr = root.querySelector('#bio-avatar-clear');
  if (avClr) {
    avClr.onclick = async () => {
      ch.avatarUrl = '';
      await saveActiveChar(true);
      renderSheet();
    };
  }
  const avFile = root.querySelector('#bio-avatar-file');
  if (avFile) {
    avFile.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = async () => {
          const canvas = document.createElement('canvas');
          const size = 160;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          ch.avatarUrl = canvas.toDataURL('image/jpeg', 0.8);
          await saveActiveChar(true);
          toast('Avatar atualizado!');
          renderSheet();
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    };
  }
}

// =========================================================================
// MODAL: PROGRESSÃO RÁPIDA DE NEX & CARDS DE UPGRADE (COM PODERES GERAIS)
