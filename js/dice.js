/**
 * js/dice.js — Módulo do C.R.I.S. // Ordem Paranormal RPG.
 */
import { getEquipSkillBonus } from './rules.js';
import { renderSheet } from './sheet.js';
import { FB, esc, state, uid } from './state.js';
import { getActiveChar, toast, updateSyncBadge } from './ui.js';

export function pushCampaignRoll(entry) {
  const ch = getActiveChar();
  const targetCampId = state.activeCampaignId || state.campaignPreviewCampId || (ch && (state.campaigns || []).find((c) => (c.agents || []).some((a) => a.id === ch.id))?.id);
  if (!targetCampId) return;
  const camp = (state.campaigns || []).find((c) => c.id === targetCampId);
  if (!camp) return;
  const actor = FB.getActor();
  const isGm = camp.gmUid === actor.uid;
  const payload = {
    id: entry.id,
    time: entry.time,
    actorName: actor.name,
    charName: ch ? ch.name : '',
    label: entry.label,
    formula: entry.formula,
    rolls: entry.rolls,
    total: entry.total,
    critNote: entry.critNote || '',
    secret: Boolean(isGm && state.secretRoll)
  };
  const nextRolls = [payload, ...(camp.rolls || [])].slice(0, 50);
  camp.rolls = nextRolls;
  const updater = FB.appendCampaignRoll
    ? FB.appendCampaignRoll(camp.id, payload, 50)
    : FB.updateCampaign(camp.id, { rolls: nextRolls });
  updater.then((updated) => {
    if (updated) {
      const idx = state.campaigns.findIndex((x) => x.id === camp.id);
      if (idx >= 0) state.campaigns[idx] = updated;
    }
  }).catch(() => {});
}


export function getConditionDicePenalty(ch, ctx = {}) {
  if (!ch || !ctx || (!ctx.attrKey && !ctx.skillId && !ctx.isAttack)) return { penalty: 0, reasons: [] };
  const conds = new Set(ch.conditions || []);
  if (conds.size === 0) return { penalty: 0, reasons: [] };
  let penalty = 0;
  const reasons = [];
  const attr = String(ctx.attrKey || '').toLowerCase();
  const isPhysAttr = ['agi', 'for', 'vig'].includes(attr);
  const isMentAttr = ['int', 'pre'].includes(attr);

  if (conds.has('apavorado')) { penalty -= 2; reasons.push('Apavorado (-2d20)'); }
  else if (conds.has('abalado')) { penalty -= 1; reasons.push('Abalado (-1d20)'); }

  if (isPhysAttr) {
    if (conds.has('debilitado') || conds.has('exausto')) {
      penalty -= 2;
      reasons.push(conds.has('exausto') ? 'Exausto (-2d20)' : 'Debilitado (-2d20)');
    } else if (conds.has('fraco') || conds.has('fatigado')) {
      penalty -= 1;
      reasons.push(conds.has('fatigado') ? 'Fatigado (-1d20)' : 'Fraco (-1d20)');
    }
    if (conds.has('cego') && (attr === 'agi' || attr === 'for')) {
      penalty -= 2;
      reasons.push('Cego (-2d20)');
    }
  }

  if (isMentAttr) {
    if (conds.has('esmorecido')) {
      penalty -= 2;
      reasons.push('Esmorecido (-2d20)');
    } else if (conds.has('frustrado')) {
      penalty -= 1;
      reasons.push('Frustrado (-1d20)');
    }
  }

  if (ctx.skillId === 'reflexos' && (conds.has('desprevenido') || conds.has('atordoado') || conds.has('agarrado') || conds.has('surpreendido'))) {
    penalty -= 1;
    reasons.push('Desprevenido (-1d20 Reflexos)');
  }
  if (conds.has('ofuscado') && (ctx.isAttack || ctx.skillId === 'percepcao')) {
    penalty -= 1;
    reasons.push('Ofuscado (-1d20)');
  }
  if (conds.has('fascinado') && ctx.skillId === 'percepcao') {
    penalty -= 2;
    reasons.push('Fascinado (-2d20)');
  }
  if (conds.has('surdo') && ctx.skillId === 'iniciativa') {
    penalty -= 2;
    reasons.push('Surdo (-2d20)');
  }
  if (conds.has('tremulo') && ctx.skillId === 'pontaria') {
    penalty -= 1;
    reasons.push('Trêmulo (-1d20)');
  }
  if ((conds.has('enredado') || conds.has('agarrado')) && ctx.isAttack) {
    penalty -= 1;
    reasons.push(conds.has('agarrado') ? 'Agarrado (-1d20)' : 'Enredado (-1d20)');
  }
  if (conds.has('caido') && ctx.isMeleeAttack) {
    penalty -= 2;
    reasons.push('Caído (-2d20 CaC)');
  }

  return { penalty, reasons };
}


export function rollTurnConditions(ch) {
  if (!ch) return;
  const conds = new Set(ch.conditions || []);
  const active = ['sangrando', 'em_chamas', 'asfixiado'].filter((c) => conds.has(c));
  if (!active.length) {
    toast('Nenhuma condição de dano contínuo ativa.');
    return;
  }
  if (conds.has('sangrando')) {
    const vig = ch.attrs?.vig ?? 1;
    const fort = (ch.skills?.fortitude?.tier || 0) + (ch.skills?.fortitude?.other || 0) + getEquipSkillBonus(ch, 'fortitude');
    rollOrdemDice(vig, fort, 'Sangrando: Teste de Fortitude (DT 20)', 'Se falhar, perde 1d6 PV', 20, { attrKey: 'vig', skillId: 'fortitude', rollType: 'pericia' });
    rollDamageFormula('1d6', 'Sangrando (se falhar DT 20)');
  }
  if (conds.has('em_chamas')) {
    rollDamageFormula('1d6', 'Em Chamas (Fogo no início do turno)');
  }
  if (conds.has('asfixiado')) {
    rollDamageFormula('1d6', 'Asfixiado (sem fôlego)');
  }
}


export function rollOrdemDice(attrValue, bonus = 0, label = 'Teste', extraInfo = '', critMin = 20, rollCtx = null) {
  const numAttr = Number(attrValue);
  const baseAttr = Number.isFinite(numAttr) ? numAttr : 1;
  const condMod = rollCtx ? getConditionDicePenalty(getActiveChar(), rollCtx) : { penalty: 0, reasons: [] };
  const safeAttr = baseAttr + condMod.penalty;
  if (condMod.reasons.length) {
    extraInfo = extraInfo ? `${extraInfo} · ${condMod.reasons.join(', ')}` : condMod.reasons.join(', ');
  }
  const isDisadvantage = safeAttr <= 0;
  const diceCount = isDisadvantage ? 2 + Math.abs(Math.min(0, safeAttr)) : safeAttr;
  const rolls = [];
  for (let i = 0; i < diceCount; i++) {
    rolls.push(Math.floor(Math.random() * 20) + 1);
  }
  const chosen = isDisadvantage ? Math.min(...rolls) : Math.max(...rolls);
  const total = chosen + bonus;
  const isCrit = chosen >= (critMin || 20);
  const critNote = isCrit ? (chosen === 20 ? 'CRÍTICO NATURAL!' : `CRÍTICO (${chosen} ≥ ${critMin})!`) : chosen === 1 ? 'DESASTRE (1)' : '';

  const rollType = (rollCtx && rollCtx.rollType)
    ? rollCtx.rollType
    : (rollCtx && rollCtx.isAttack)
      ? 'ataque'
      : (rollCtx && (rollCtx.skillId || rollCtx.attrKey))
        ? 'pericia'
        : 'geral';
  const rollEntry = {
    id: uid('roll'),
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    rollType,
    label,
    formula: `${diceCount}d20${isDisadvantage ? 'kl1' : 'kh1'}${bonus >= 0 ? '+' + bonus : bonus}`,
    rolls,
    chosen,
    bonus,
    total,
    critNote,
    extraInfo
  };
  state.rollLog.unshift(rollEntry);
  if (state.rollLog.length > 25) state.rollLog.pop();
  pushCampaignRoll(rollEntry);
  renderDiceDrawer(true);
  return rollEntry;
}


export function rollDamageFormula(formula, label) {
  const m = String(formula || '1d4').trim().match(/^(\d+)d(\d+)([+-]\d+)?$/i);
  if (!m) {
    toast(`Fórmula de dano "${formula}" registrada no terminal.`);
    return;
  }
  const count = Math.min(30, parseInt(m[1], 10));
  const sides = parseInt(m[2], 10);
  const mod = m[3] ? parseInt(m[3], 10) : 0;
  const rolls = [];
  for (let i = 0; i < count; i++) rolls.push(Math.floor(Math.random() * sides) + 1);
  const total = rolls.reduce((a, b) => a + b, 0) + mod;

  const dmgEntry = {
    id: uid('dmg'),
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    rollType: String(label || '').toLowerCase().includes('ritual') ? 'ritual' : 'dano',
    label: `Dano: ${label}`,
    formula,
    rolls,
    chosen: rolls.reduce((a, b) => a + b, 0),
    bonus: mod,
    total,
    critNote: '',
    extraInfo: 'Rolagem de Dano'
  };
  state.rollLog.unshift(dmgEntry);
  if (state.rollLog.length > 25) state.rollLog.pop();
  pushCampaignRoll(dmgEntry);
  renderDiceDrawer(true);
  return dmgEntry;
}


export function weaponUsesAmmo(w) {
  if (!w || w.type !== 'arma') return false;
  const id = String(w.catalogId || w.id || '');
  const sub = String(w.subtype || '');
  const desc = String(w.desc || '').toLowerCase();
  if (desc.includes('sem munição') || desc.includes('sem municao')) return false;
  const noAmmoIds = new Set([
    'estilingue', 'shuriken', 'arpao_do_pescador', 'fuzil_alheio',
    'arcabuz_moretti', 'lancador_de_granadas', 'lancador_granadas_portatil',
    'lanca_chamas', 'lanca_nitrogenio'
  ]);
  if (noAmmoIds.has(id)) return false;
  if (sub.includes('cac')) return false;
  if (sub.includes('fogo') || sub.includes('disparo')) return true;
  return false;
}


export function getWeaponCombatProfile(w, ch, opts = {}) {
  const isRanged = (w.subtype && (w.subtype.includes('fogo') || w.subtype.includes('disparo'))) || (w.range && w.range !== '—' && w.range !== 'Corpo a corpo');
  const mods = w.mods || [];
  const malds = w.maldicoes || [];
  const descLow = String(w.desc || '').toLowerCase();
  const isMotosserra = w.catalogId === 'motosserra' || descLow.includes('6 no dado rola dado extra');
  const isDoubleBarrel = w.catalogId === 'espingarda_cano_duplo';
  const isAuto = descLow.includes('automática');
  const hasCompensador = mods.includes('compensador');

  let rawDmg = String(w.dmg || '1d4').trim();
  if (rawDmg.includes('/')) {
    const dmgParts = rawDmg.split('/');
    rawDmg = opts.twoHanded && dmgParts[1] ? dmgParts[1].trim() : dmgParts[0].trim();
  }
  if (isDoubleBarrel && opts.doubleBarrel) rawDmg = '6d6';
  if (w.catalogId === 'baioneta' && opts.fixedBayonet) rawDmg = '1d6';
  if (w.catalogId === 'dupla_obsessiva' && opts.frenzy) rawDmg = '1d6+2d4 Sangue';

  // Parse primary dice + optional secondary dice (e.g. "1d8+1d12 Sangue")
  const m = rawDmg.match(/^(\d+)d(\d+)(?:\+(\d+)d(\d+)\s*([A-Za-zÀ-ÿ]+)?)?([+-]\d+)?/i);
  let count = m ? parseInt(m[1], 10) : 1;
  const sides = m ? parseInt(m[2], 10) : 4;
  const secCount = m && m[3] ? parseInt(m[3], 10) : 0;
  const secSides = m && m[4] ? parseInt(m[4], 10) : 0;
  const secLabel = m && m[5] ? m[5] : '';
  let flat = m && m[6] ? parseInt(m[6], 10) : 0;

  if (mods.includes('calibre_grosso') || malds.includes('empuxo')) count += 1;
  if (isAuto && opts.burst) count += 1;
  if (mods.includes('cruel')) flat += 2;
  if (!isRanged) flat += Number(ch.attrs?.for ?? 0);

  let critStr = String(w.crit || '20/x2').trim();
  if (w.catalogId === 'dupla_obsessiva' && opts.frenzy) critStr = '18/x2';

  let critMin = 20;
  let critMult = 2;
  if (critStr.includes('/')) {
    const [left, right] = critStr.split('/');
    const lm = left.match(/(\d+)/);
    const rm = right.match(/(\d+)/);
    if (lm) critMin = parseInt(lm[1], 10) || 20;
    if (rm) critMult = parseInt(rm[1], 10) || 2;
  } else if (/x/i.test(critStr)) {
    const xm = critStr.match(/(\d+)/);
    if (xm) critMult = parseInt(xm[1], 10) || 2;
  } else {
    const mm = critStr.match(/(\d+)/);
    if (mm) critMin = parseInt(mm[1], 10) || 20;
  }
  if (mods.includes('perigosa') || mods.includes('mira_laser')) critMin = Math.max(2, critMin - 2);

  const ppList = ch.paranormalPowers || [];
  const golpeSorte = ppList.find((x) => x.id === 'golpe_sorte');
  if (golpeSorte) {
    critMin = Math.max(2, critMin - 1);
    const hasEnergiaAff = ch.affinity === 'energia' || (ch.trackId && ch.trackId.startsWith('monstruoso') && ch.customChoices?.monstruosoElement === 'energia' && ch.nex >= 50);
    if (golpeSorte.affinity && hasEnergiaAff) {
      critMult += 1;
    }
  }

  const effNex = ch.classId === 'sobrevivente' ? 0 : (ch.nex || 0);
  const hasGuerreiro10 = (ch.classId === 'combatente' && ch.trackId === 'guerreiro' && effNex >= 10) || (ch.versatility?.type === 'track_power' && ch.versatility.trackId === 'guerreiro');
  if (!isRanged && hasGuerreiro10) {
    critMin = Math.max(2, critMin - 2);
  }

  if (ch.classId === 'combatente' && ch.trackId === 'aniquilador' && effNex >= 99 && w.isFavorite) {
    critMin = Math.max(2, critMin - 2);
  }

  const cpSet = new Set(ch.classPowers || []);
  const gpSet = new Set(ch.generalPowers || []);
  const expListDice = Array.isArray(ch.customChoices?.expansao_conhecimento)
    ? ch.customChoices.expansao_conhecimento
    : (ch.customChoices?.expansao_conhecimento?.id ? [ch.customChoices.expansao_conhecimento] : []);
  expListDice.forEach((ex) => { if (ex?.id) cpSet.add(ex.id); });
  if (ch.classId === 'combatente' && ch.trackId === 'aniquilador' && effNex >= 40 && w.isFavorite) {
    critMult += 1;
  }
  if (ch.classId === 'combatente' && ch.trackId === 'aniquilador' && effNex >= 65 && w.isFavorite) {
    critMult += 1;
  }
  if (isRanged && cpSet.has('tiro_certeiro')) {
    flat += Number(ch.attrs?.agi ?? 0);
  }
  if (ch.origemId === 'operario' && ch.customChoices?.operario && w.name === ch.customChoices.operario) {
    flat += 1;
    critMin = Math.max(2, critMin - 1);
  }
  if (gpSet.has('ataque_furtivo') && ch.attrs?.agi) {
    // bônus situacional exibido no texto
  }
  if (isRanged && ch.classId === 'combatente' && ch.trackId === 'atirador_elite' && effNex >= 10) {
    flat += Number(ch.attrs?.int ?? 0);
  }

  const hasLancinante = malds.includes('lancinante');
  const hasErosiva = malds.includes('erosiva');
  const bang = isMotosserra ? '!' : '';
  const secSuffix = secCount ? `+${secCount}d${secSides}${secLabel ? ' ' + secLabel : ''}` : '';
  const baseLabel = `${count}d${sides}${bang}${secSuffix}${flat ? (flat > 0 ? `+${flat}` : flat) : ''}${hasLancinante ? '+1d8 S' : ''}${hasErosiva ? '+1d8 M' : ''}`;
  const critLabel = `${count * critMult}d${sides}${bang}${secSuffix}${flat ? (flat > 0 ? `+${flat}` : flat) : ''}${hasLancinante ? `+${critMult}d8 S` : ''}${hasErosiva ? '+1d8 M' : ''}`;

  return {
    isRanged,
    count,
    sides,
    secCount,
    secSides,
    secLabel,
    flat,
    critMin,
    critMult,
    baseLabel,
    critLabel,
    hasLancinante,
    hasErosiva,
    explodeMax: isMotosserra,
    attackDiceDelta: isMotosserra ? -1 : 0,
    isDoubleBarrel,
    isAuto,
    hasCompensador
  };
}


export function rollWeaponDamage(w, ch, isCrit = false, opts = {}) {
  const prof = getWeaponCombatProfile(w, ch, opts);
  const diceCount = Math.min(40, isCrit ? prof.count * prof.critMult : prof.count);
  const rolls = [];
  let explodedCount = 0;

  if (prof.explodeMax) {
    let pending = diceCount;
    while (pending > 0 && rolls.length < 60) {
      const r = Math.floor(Math.random() * prof.sides) + 1;
      rolls.push(r);
      pending--;
      if (r === prof.sides && rolls.length < 60) {
        pending++;
        explodedCount++;
      }
    }
  } else {
    for (let i = 0; i < diceCount; i++) rolls.push(Math.floor(Math.random() * prof.sides) + 1);
  }

  let extraText = [];
  let extraSum = 0;

  if (explodedCount > 0) {
    extraText.push(`Explosão (${prof.sides}): +${explodedCount} dado(s)`);
  }

  if (prof.secCount > 0 && prof.secSides > 0) {
    const sRolls = [];
    for (let i = 0; i < prof.secCount; i++) sRolls.push(Math.floor(Math.random() * prof.secSides) + 1);
    const sSum = sRolls.reduce((a, b) => a + b, 0);
    extraSum += sSum;
    extraText.push(`${prof.secLabel || 'Extra'} [${sRolls.join(',')}]`);
  }

  if (prof.hasLancinante) {
    const lCount = isCrit ? prof.critMult : 1;
    const lRolls = [];
    for (let i = 0; i < lCount; i++) lRolls.push(Math.floor(Math.random() * 8) + 1);
    const lSum = lRolls.reduce((a, b) => a + b, 0);
    extraSum += lSum;
    extraText.push(`Sangue [${lRolls.join(',')}]`);
  }
  if (prof.hasErosiva) {
    const eRoll = Math.floor(Math.random() * 8) + 1;
    extraSum += eRoll;
    extraText.push(`Morte [${eRoll}]`);
  }

  const modeTag = opts.doubleBarrel ? ' (2 Canos)' : opts.burst ? ' (Rajada)' : opts.twoHanded ? ' (2 Mãos)' : opts.frenzy ? ' (Frenesi)' : opts.fixedBayonet ? ' (Fixada)' : '';
  const total = rolls.reduce((a, b) => a + b, 0) + prof.flat + extraSum;
  const wpnEntry = {
    id: uid('dmg'),
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    rollType: 'dano',
    label: `${isCrit ? '⚡ Crítico' : '💥 Dano'}: ${w.name}${modeTag}`,
    formula: isCrit ? prof.critLabel : prof.baseLabel,
    rolls,
    chosen: rolls.reduce((a, b) => a + b, 0),
    bonus: prof.flat + extraSum,
    total,
    critNote: isCrit ? `CRÍTICO ${prof.critMult}x` : '',
    extraInfo: extraText.length ? extraText.join(' · ') : (isCrit ? 'Acerto Crítico' : 'Rolagem de Dano')
  };
  state.rollLog.unshift(wpnEntry);
  if (state.rollLog.length > 25) state.rollLog.pop();
  pushCampaignRoll(wpnEntry);
  renderDiceDrawer(true);
}


export function renderDiceDrawer(autoOpen = false) {
  const drawer = document.getElementById('dice-drawer');
  const body = document.getElementById('dice-drawer-body');
  const countEl = document.getElementById('dice-drawer-count');
  const filterBar = document.getElementById('dice-drawer-filters');
  if (!drawer || !body) return;

  if (autoOpen) drawer.classList.remove('collapsed');
  countEl.textContent = String(state.rollLog.length);

  if (filterBar) {
    filterBar.querySelectorAll('[data-dice-filter]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.diceFilter === state.diceFilter);
      btn.onclick = () => {
        state.diceFilter = btn.dataset.diceFilter;
        window.addEventListener('online', () => {
    updateSyncBadge();
    toast('Conexão restabelecida.');
  });
  window.addEventListener('offline', () => {
    updateSyncBadge();
    toast('Modo offline ativo — alterações salvas localmente.');
  });

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = document.activeElement?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || document.activeElement?.isContentEditable) return;

    if (e.key === 'Escape') {
      const openModal = document.querySelector('.modal-backdrop.open');
      if (openModal) { openModal.classList.remove('open'); return; }
      const openPop = document.querySelector('.rules-popover:not(.hidden)');
      if (openPop) { openPop.classList.add('hidden'); return; }
      const drawer = document.getElementById('dice-drawer');
      if (drawer && !drawer.classList.contains('collapsed')) { drawer.classList.add('collapsed'); return; }
    }

    if (document.querySelector('.modal-backdrop.open')) return;

    if (e.key === 'r' || e.key === 'R') {
      const drawer = document.getElementById('dice-drawer');
      if (drawer) drawer.classList.toggle('collapsed');
      return;
    }

    if (state.view === 'sheet' && ['1', '2', '3', '4', '5'].includes(e.key)) {
      const tabs = ['overview', 'powers', 'inventory', 'rituals', 'bio'];
      state.sheetTab = tabs[Number(e.key) - 1];
      renderSheet();
    }
  });

  renderDiceDrawer(false);
      };
    });
  }

  const filtered = state.diceFilter === 'all'
    ? state.rollLog
    : state.rollLog.filter((r) => (r.rollType || 'geral') === state.diceFilter);

  if (state.rollLog.length === 0) {
    body.innerHTML = `<div class="muted" style="font-size:12px;">Clique em qualquer atributo, perícia ou ataque para rolar os dados.</div>`;
    return;
  }
  if (filtered.length === 0) {
    body.innerHTML = `<div class="muted" style="font-size:12px;">Nenhuma rolagem nesta categoria ainda.</div>`;
    return;
  }

  body.innerHTML = filtered
    .map(
      (r) => `
    <div class="roll-entry">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
        <strong>${esc(r.label)}</strong>
        <span class="roll-entry-total">${r.total}</span>
      </div>
      <div class="mono muted" style="font-size:11px;margin-top:2px;">
        ${esc(r.time || '')} · ${esc(r.formula)} → [${r.rolls.join(', ')}] ${r.critNote ? `· <span style="color:var(--accent)">${esc(r.critNote)}</span>` : ''}
      </div>
      ${r.extraInfo ? `<div class="muted" style="font-size:11px;margin-top:2px;">${esc(r.extraInfo)}</div>` : ''}
    </div>
  `
    )
    .join('');
}


export function rollMultiDice({ count = 1, sides = 20, mod = 0, mode = 'sum', label = '' } = {}) {
  const safeCount = Math.max(1, Math.min(30, parseInt(count, 10) || 1));
  const safeSides = Math.max(2, Math.min(1000, parseInt(sides, 10) || 20));
  const safeMod = Number.isFinite(Number(mod)) ? parseInt(mod, 10) : 0;
  const rolls = [];
  for (let i = 0; i < safeCount; i++) {
    rolls.push(Math.floor(Math.random() * safeSides) + 1);
  }
  let chosen = 0;
  let modeTag = '';
  if (mode === 'kh1') {
    chosen = Math.max(...rolls);
    modeTag = 'kh1';
  } else if (mode === 'kl1') {
    chosen = Math.min(...rolls);
    modeTag = 'kl1';
  } else {
    chosen = rolls.reduce((a, b) => a + b, 0);
  }
  const total = chosen + safeMod;
  const modStr = safeMod > 0 ? `+${safeMod}` : safeMod < 0 ? `${safeMod}` : '';
  const formula = `${safeCount}d${safeSides}${modeTag}${modStr}`;
  let critNote = '';
  if (safeSides === 20 && mode !== 'sum') {
    if (chosen === 20) critNote = 'CRÍTICO NATURAL (20)!';
    else if (chosen === 1) critNote = 'DESASTRE (1)';
  } else if (safeSides === 20 && safeCount === 1) {
    if (rolls[0] === 20) critNote = 'CRÍTICO NATURAL (20)!';
    else if (rolls[0] === 1) critNote = 'DESASTRE (1)';
  }
  const entry = {
    id: uid('roll'),
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    rollType: 'geral',
    label: label || `Rolagem Livre (${formula})`,
    formula,
    rolls,
    chosen,
    bonus: safeMod,
    total,
    critNote,
    extraInfo: mode === 'kh1' ? 'Maior resultado' : mode === 'kl1' ? 'Menor resultado' : (safeCount > 1 ? `Soma: ${rolls.join(' + ')}${modStr ? ' ' + modStr : ''}` : '')
  };
  state.rollLog.unshift(entry);
  if (state.rollLog.length > 25) state.rollLog.pop();
  pushCampaignRoll(entry);
  renderDiceDrawer(true);
  return entry;
}


export function rollCustomFormula(expr, label = '') {
  const clean = String(expr || '').replace(/\s+/g, '');
  if (!clean) {
    toast('Digite uma fórmula válida (ex: 2d6+1d8+4).', 'error');
    return null;
  }
  const tokenRe = /([+-]?)(?:(\d*)d(\d+)|(\d+))/gi;
  let match;
  let matchedLen = 0;
  let total = 0;
  const allRolls = [];
  const breakdown = [];
  while ((match = tokenRe.exec(clean)) !== null) {
    if (match.index !== matchedLen) break;
    matchedLen += match[0].length;
    const sign = match[1] === '-' ? -1 : 1;
    if (match[3]) {
      const cnt = Math.max(1, Math.min(30, match[2] ? parseInt(match[2], 10) : 1));
      const sides = Math.max(2, Math.min(1000, parseInt(match[3], 10)));
      const sub = [];
      for (let i = 0; i < cnt; i++) sub.push(Math.floor(Math.random() * sides) + 1);
      const subSum = sub.reduce((a, b) => a + b, 0) * sign;
      total += subSum;
      allRolls.push(...sub);
      breakdown.push(`${sign < 0 ? '-' : ''}${cnt}d${sides}[${sub.join(',')}]`);
    } else if (match[4]) {
      const val = parseInt(match[4], 10) * sign;
      total += val;
      breakdown.push(`${val >= 0 ? '+' + val : val}`);
    }
  }
  if (matchedLen !== clean.length || breakdown.length === 0) {
    toast(`Fórmula inválida: "${expr}". Use formatos como 2d6+1d8+4.`, 'error');
    return null;
  }
  const entry = {
    id: uid('roll'),
    time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    rollType: 'geral',
    label: label || `Rolagem (${clean})`,
    formula: clean,
    rolls: allRolls.length ? allRolls : [total],
    chosen: total,
    bonus: 0,
    total,
    critNote: '',
    extraInfo: breakdown.join(' ')
  };
  state.rollLog.unshift(entry);
  if (state.rollLog.length > 25) state.rollLog.pop();
  pushCampaignRoll(entry);
  renderDiceDrawer(true);
  return entry;
}


export function openFreeDiceRollerModal() {
  const modal = document.getElementById('modal-interlude');
  const body = document.getElementById('modal-interlude-body');
  if (!modal || !body) return;

  const DIE_TYPES = [4, 6, 8, 10, 12, 20, 100];
  let selectedSides = 20;
  let qty = 1;
  let mod = 0;
  let mode = 'kh1'; // 'sum' | 'kh1' | 'kl1'
  let lastResult = null;

  const formatFormula = () => {
    const mTag = mode === 'kh1' && qty > 1 ? ' (maior)' : mode === 'kl1' && qty > 1 ? ' (menor)' : '';
    const modStr = mod > 0 ? ` + ${mod}` : mod < 0 ? ` - ${Math.abs(mod)}` : '';
    return `${qty}d${selectedSides}${modStr}${mTag}`;
  };

  const renderModal = () => {
    body.innerHTML = `
      <div class="modal-header">
        <div>
          <h3 class="modal-title">Rolador de Dados</h3>
          <div class="tiny muted">Escolha o dado, quantidade, modificador ou digite uma fórmula combinada.</div>
        </div>
        <button class="btn btn-icon" id="close-free-dice" aria-label="Fechar">✕</button>
      </div>
      <div class="modal-body" style="display:grid;gap:14px;">
        <div>
          <label class="field-label">Tipo de Dado</label>
          <div class="free-dice-grid">
            ${DIE_TYPES.map((s) => `
              <button type="button" class="die-chip ${selectedSides === s ? 'active' : ''}" data-die-sides="${s}">d${s}</button>
            `).join('')}
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
          <div>
            <label class="field-label">Quantidade</label>
            <div class="free-dice-stepper">
              <button type="button" class="btn btn-xs" id="fd-qty-dec">−</button>
              <input type="number" id="fd-qty-input" min="1" max="30" value="${qty}" />
              <button type="button" class="btn btn-xs" id="fd-qty-inc">+</button>
            </div>
            <div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;">
              ${[1, 2, 3, 4, 6].map((n) => `<button type="button" class="btn btn-xs ${qty === n ? 'btn-primary' : ''}" data-fd-qty="${n}">${n}x</button>`).join('')}
            </div>
          </div>
          <div>
            <label class="field-label">Modificador</label>
            <div class="free-dice-stepper">
              <button type="button" class="btn btn-xs" id="fd-mod-dec">−</button>
              <input type="number" id="fd-mod-input" min="-50" max="50" value="${mod}" />
              <button type="button" class="btn btn-xs" id="fd-mod-inc">+</button>
            </div>
            <div style="display:flex;gap:4px;margin-top:6px;flex-wrap:wrap;">
              ${[-5, 0, 2, 5, 10].map((m) => `<button type="button" class="btn btn-xs ${mod === m ? 'btn-primary' : ''}" data-fd-mod="${m}">${m > 0 ? '+' + m : m}</button>`).join('')}
            </div>
          </div>
        </div>

        <div>
          <label class="field-label">Modo de Apuração</label>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button type="button" class="btn btn-sm ${mode === 'sum' ? 'btn-primary' : ''}" data-fd-mode="sum">Somar Todos</button>
            <button type="button" class="btn btn-sm ${mode === 'kh1' ? 'btn-primary' : ''}" data-fd-mode="kh1">Maior Dado (Ordem)</button>
            <button type="button" class="btn btn-sm ${mode === 'kl1' ? 'btn-primary' : ''}" data-fd-mode="kl1">Menor Dado (Desvant.)</button>
          </div>
        </div>

        <button type="button" class="btn btn-primary" id="fd-roll-btn" style="width:100%;padding:10px 14px;font-size:0.95rem;">
          Rolar ${formatFormula()}
        </button>

        ${lastResult ? `
          <div class="free-dice-result">
            <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">
              <span class="tiny muted">${esc(lastResult.formula)}${lastResult.extraInfo ? ' · ' + esc(lastResult.extraInfo) : ''}</span>
              ${lastResult.critNote ? `<span class="tag tag-danger">${esc(lastResult.critNote)}</span>` : ''}
            </div>
            <div style="display:flex;align-items:baseline;justify-content:space-between;gap:12px;margin-top:4px;">
              <div class="free-dice-rolls">[ ${lastResult.rolls.join(' , ')} ]</div>
              <div class="free-dice-total">${lastResult.total}</div>
            </div>
          </div>
        ` : ''}

        <div style="border-top:1px dashed var(--border-subtle);padding-top:12px;">
          <label class="field-label">Fórmula Combinada (múltiplos dados)</label>
          <div style="display:flex;gap:8px;">
            <input type="text" id="fd-custom-expr" placeholder="Ex: 2d6 + 1d8 + 4" style="flex:1;" />
            <button type="button" class="btn btn-sm" id="fd-custom-roll">Rolar Fórmula</button>
          </div>
          <div style="display:flex;gap:5px;flex-wrap:wrap;margin-top:8px;">
            ${['1d20', '2d6', '3d6', '2d8+3', '1d100', '2d6+1d8'].map((f) => `
              <button type="button" class="btn btn-xs" data-fd-quick="${f}">${f}</button>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    body.querySelector('#close-free-dice').onclick = () => modal.classList.remove('open');

    body.querySelectorAll('[data-die-sides]').forEach((btn) => {
      btn.onclick = () => {
        selectedSides = Number(btn.dataset.dieSides);
        // Auto-select intuitive mode: sum for damage/percentile dice, keep-highest for d20
        mode = selectedSides === 20 ? 'kh1' : 'sum';
        renderModal();
      };
    });

    body.querySelector('#fd-qty-dec').onclick = () => { qty = Math.max(1, qty - 1); renderModal(); };
    body.querySelector('#fd-qty-inc').onclick = () => { qty = Math.min(30, qty + 1); renderModal(); };
    body.querySelector('#fd-qty-input').onchange = (e) => {
      qty = Math.max(1, Math.min(30, parseInt(e.target.value, 10) || 1));
      renderModal();
    };
    body.querySelectorAll('[data-fd-qty]').forEach((btn) => {
      btn.onclick = () => { qty = Number(btn.dataset.fdQty); renderModal(); };
    });

    body.querySelector('#fd-mod-dec').onclick = () => { mod = Math.max(-50, mod - 1); renderModal(); };
    body.querySelector('#fd-mod-inc').onclick = () => { mod = Math.min(50, mod + 1); renderModal(); };
    body.querySelector('#fd-mod-input').onchange = (e) => {
      mod = Math.max(-50, Math.min(50, parseInt(e.target.value, 10) || 0));
      renderModal();
    };
    body.querySelectorAll('[data-fd-mod]').forEach((btn) => {
      btn.onclick = () => { mod = Number(btn.dataset.fdMod); renderModal(); };
    });

    body.querySelectorAll('[data-fd-mode]').forEach((btn) => {
      btn.onclick = () => { mode = btn.dataset.fdMode; renderModal(); };
    });

    body.querySelector('#fd-roll-btn').onclick = () => {
      const effectiveMode = qty === 1 ? 'sum' : mode;
      lastResult = rollMultiDice({ count: qty, sides: selectedSides, mod, mode: effectiveMode });
      renderModal();
    };

    const customInput = body.querySelector('#fd-custom-expr');
    const runCustom = () => {
      const res = rollCustomFormula(customInput.value);
      if (res) {
        lastResult = res;
        renderModal();
      }
    };
    body.querySelector('#fd-custom-roll').onclick = runCustom;
    customInput.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); runCustom(); } };

    body.querySelectorAll('[data-fd-quick]').forEach((btn) => {
      btn.onclick = () => {
        const res = rollCustomFormula(btn.dataset.fdQuick);
        if (res) {
          lastResult = res;
          renderModal();
        }
      };
    });
  };

  renderModal();
  modal.classList.add('open');
}
