/**
 * js/rules.js — Módulo do C.R.I.S. // Ordem Paranormal RPG.
 */
import { D } from './state.js';

export function skillName(id) {
  return D.PERICIAS.find((p) => p.id === id)?.name || id;
}

// =========================================================================
// MOTOR DE REGRAS (OPRPG v1.3 + SOBREVIVENDO AO HORROR)


export function getNexStepCount(nex) {
  if (nex <= 5) return 0;
  if (nex >= 99) return 19;
  return Math.max(0, Math.floor(nex / 5) - 1);
}


export function getFivePercentSteps(nex) {
  if (nex <= 0) return 0;
  if (nex >= 99) return 20;
  return Math.floor(nex / 5);
}


export function getBasePeLimit(nex) {
  if (nex <= 5) return 1;
  if (nex >= 99) return 20;
  return Math.max(1, Math.floor(nex / 5));
}


export function getCatRoman(num) {
  if (num <= 0) return '0';
  if (num === 1) return 'I';
  if (num === 2) return 'II';
  if (num === 3) return 'III';
  return 'IV+';
}


export function getProfLabel(prof) {
  if (prof === 'simples') return 'Simples';
  if (prof === 'tatica') return 'Tática';
  if (prof === 'pesada') return 'Pesada';
  return '';
}


export function getRitualElementsList(ritual, char) {
  if (!ritual || ritual.element !== 'variavel') return ritual ? [ritual.element] : [];
  const raw = char && char.ritualElements && char.ritualElements[ritual.id];
  if (Array.isArray(raw)) return raw.filter(Boolean);
  if (typeof raw === 'string' && raw) return [raw];
  if ((char?.rituals || []).includes(ritual.id)) return ['sangue'];
  return [];
}


export function getRitualElement(ritual, char) {
  if (ritual.element !== 'variavel') return ritual.element;
  const list = getRitualElementsList(ritual, char);
  return list[0] || 'variavel';
}


function _charHasClassPower(char, pid) {
  if ((char?.classPowers || []).includes(pid)) return true;
  const raw = char?.customChoices?.expansao_conhecimento;
  const list = Array.isArray(raw) ? raw : (raw?.id ? [raw] : []);
  return list.some((x) => x?.id === pid);
}

export function resolveFlashbackOrigin(char) {
  const hasFb = _charHasClassPower(char, 'flashback') || (char?.generalPowers || []).includes('flashback');
  if (!hasFb) return null;
  const raw = String(char?.customChoices?.flashback || '').trim();
  if (!raw) return null;
  const low = raw.toLowerCase();
  return (D.ORIGENS || []).find((o) =>
    o.id === raw ||
    o.name.toLowerCase() === low ||
    `${o.name} (${o.power})`.toLowerCase() === low
  ) || null;
}

function _charHasOrigin(char, origId) {
  if (!char || !origId) return false;
  if (char.origemId === origId) return true;
  const fb = resolveFlashbackOrigin(char);
  return Boolean(fb && fb.id === origId);
}

function _charHasTrackAt(char, trackId, minNex = 10) {
  const nex = Number(char?.nex) || 0;
  if (char?.trackId === trackId && nex >= minNex) return true;
  if (minNex <= 10 && char?.versatility?.type === 'track_power' && char.versatility.trackId === trackId) return true;
  return false;
}

function _isGrenadeItem(item) {
  if (!item) return false;
  const nm = String(item.name || '').toLowerCase();
  const cid = String(item.catalogId || '').toLowerCase();
  return item.type === 'explosivo' || nm.includes('granada') || cid.includes('granada');
}

function _matchesMochilaUtilidades(item, char) {
  if (!_charHasClassPower(char, 'mochila_utilidades')) return false;
  const choice = String(char?.customChoices?.mochila_utilidades || '').trim().toLowerCase();
  if (!choice || !item) return false;
  return String(item.name || '').toLowerCase() === choice || String(item.catalogId || '').toLowerCase() === choice;
}

export function getItemFinalCategory(invItem, char) {
  const base = invItem.cat || 0;
  const modsCount = (invItem.mods || []).length;
  const maldCount = (invItem.maldicoes || []).length;
  const maldCat = maldCount > 0 ? 2 + (maldCount - 1) : 0;

  let reduction = 0;
  if (invItem.isFavorite && _charHasTrackAt(char, 'aniquilador', 10)) {
    const isMainTrack = char.trackId === 'aniquilador';
    if (isMainTrack && char.nex >= 99) reduction += 3;
    else if (isMainTrack && char.nex >= 40) reduction += 2;
    else reduction += 1;
  }
  if (_matchesMochilaUtilidades(invItem, char)) {
    reduction += 1;
  }
  if (_charHasClassPower(char, 'ferramentas_paranormais')) {
    const isParaItem = invItem.type === 'paranormal' || invItem.type === 'especial_amaldicoado' || (invItem.maldicoes || []).length > 0;
    if (isParaItem) {
      const firstPara = (char.inventory || []).find((i) => i.type === 'paranormal' || i.type === 'especial_amaldicoado' || (i.maldicoes || []).length > 0);
      if (firstPara && (firstPara === invItem || (firstPara.uid && firstPara.uid === invItem.uid))) {
        reduction += 1;
      }
    }
  }
  return Math.max(0, base + modsCount + maldCat - reduction);
}

export function getItemFinalSpaces(invItem, char) {
  let sp = Number(invItem?.spaces) || 0;
  const mods = invItem?.mods || [];
  if (mods.includes('discreta') && sp > 1) {
    sp = Math.max(1, sp - 1);
  }
  if (_matchesMochilaUtilidades(invItem, char)) {
    sp = Math.max(0, sp - 1);
  }
  if (_charHasTrackAt(char, 'granadeiro_blaster', 10) && _isGrenadeItem(invItem)) {
    const intVal = Math.max(0, Number(char?.attrs?.int) || 0);
    if (intVal > 0) {
      let grenIdx = 0;
      for (const it of char.inventory || []) {
        if (it === invItem || (it.uid && invItem.uid && it.uid === invItem.uid)) {
          if (grenIdx < intVal) {
            sp = Math.max(0.5, sp - 1);
          }
          break;
        }
        if (_isGrenadeItem(it)) grenIdx += Number(it.qty) || 1;
      }
    }
  }
  if ((char?.generalPowers || []).includes('sintonizacao_protecao') && invItem?.type === 'protecao') {
    sp = Math.max(0, sp - 1);
  }
  if ((char?.generalPowers || []).includes('pratica_materiais_ritualisticos')) {
    const cid = String(invItem?.catalogId || '').toLowerCase();
    const nm = String(invItem?.name || '').toLowerCase();
    if (cid === 'componentes_ritualisticos' || cid.includes('catalisador') || nm.includes('componente') || nm.includes('catalisador')) {
      sp = Math.round((sp / 2) * 100) / 100;
    }
  }
  return Math.max(0, Math.round(sp * 100) / 100);
}


export function syncMonstruosoAffinity(ch) {
  const isMon = ['monstruoso', 'monstruoso_es', 'monstruoso_oc'].includes(ch?.trackId);
  const monEl = ch?.customChoices?.monstruosoElement;
  if (isMon && monEl && (Number(ch.nex) || 0) >= 50) {
    if (ch.affinity !== monEl) {
      ch.affinity = monEl;
      return true;
    }
  }
  return false;
}


export function getCharacterProficiencies(char) {
  const cls = D.CLASSES[char.classId] || D.CLASSES.sobrevivente;
  const profs = new Set(cls.proficiencies || ['Armas simples']);
  const cp = new Set(char.classPowers || []);
  const gp = new Set(char.generalPowers || []);
  const expList = Array.isArray(char.customChoices?.expansao_conhecimento)
    ? char.customChoices.expansao_conhecimento
    : (char.customChoices?.expansao_conhecimento?.id ? [char.customChoices.expansao_conhecimento] : []);
  expList.forEach((ex) => { if (ex?.id) cp.add(ex.id); });
  if (cp.has('armamento_pesado') || ((cp.has('treinamento_militarizado') || gp.has('treinamento_militarizado')) && char.customChoices?.treinamento_militarizado === 'armas_pesadas')) profs.add('Armas pesadas');
  if (cp.has('protecao_pesada')) profs.add('Proteções pesadas');
  if (cp.has('balistica_avancada')) profs.add('Armas táticas de fogo');
  if (cp.has('ninja_urbano')) profs.add('Armas táticas CaC/disparo');
  if (cp.has('especialista_protecao_leve')) profs.add('Proteções leves');
  if (_charHasOrigin(char, 'operario')) profs.add('Ferramenta de Trabalho (1 arma)');
  return [...profs];
}


export function isProficientWithItem(char, item) {
  if (!item) return true;
  const profs = getCharacterProficiencies(char);
  const has = (kw) => profs.some((p) => p.toLowerCase().includes(kw.toLowerCase()));
  if (item.type === 'protecao') {
    if (item.catalogId === 'protecao_pesada' || item.subtype === 'pesada') return has('proteções pesadas');
    if (item.catalogId === 'protecao_leve' || item.subtype === 'leve') return has('proteções leves') || has('proteções pesadas');
    return true;
  }
  if (item.type === 'arma') {
    if (!item.prof || item.prof === 'simples') return true;
    if (item.prof === 'pesada') return has('armas pesadas');
    if (item.prof === 'tatica') {
      if (has('armas táticas') && !has('armas táticas de fogo') && !has('armas táticas cac')) return true;
      if (has('armas táticas')) return true;
      const isFirearm = item.subtype && (item.subtype.includes('fogo') || item.subtype.includes('arma_fogo'));
      return isFirearm ? has('armas táticas de fogo') : has('armas táticas cac');
    }
  }
  return true;
}


export function checkPowerRequirement(char, req) {
  if (!req) return true;
  if (typeof req === 'object' && req.element) {
    const count = (char.paranormalPowers || []).filter((p) => p.element === req.element).length;
    return count >= (req.count || 1);
  }
  const parts = String(req).split(/[,;]/).map((s) => s.trim()).filter(Boolean);
  const effNex = char.classId === 'sobrevivente' ? 0 : (char.nex || 0);
  for (const part of parts) {
    const low = part.toLowerCase();
    const attrM = part.match(/^(AGI|FOR|INT|PRE|VIG)\s+(\d+)$/i);
    if (attrM) {
      if ((char.attrs?.[attrM[1].toLowerCase()] ?? 1) < parseInt(attrM[2], 10)) return false;
      continue;
    }
    const nexM = part.match(/NEX\s+(\d+)%/i);
    if (nexM) {
      if (effNex < parseInt(nexM[1], 10)) return false;
      continue;
    }
    if (low.includes('especialista em elemento')) {
      const hasExpEl = (Array.isArray(char.customChoices?.expansao_conhecimento) ? char.customChoices.expansao_conhecimento : [char.customChoices?.expansao_conhecimento]).some((x) => x?.id === 'especialista_elemento');
      if (!(char.classPowers || []).includes('especialista_elemento') && !hasExpEl) return false;
      continue;
    }
    const vetM = part.match(/Veterano\s+em\s+(.+)/i);
    if (vetM) {
      const sk = D.PERICIAS.find((p) => p.name.toLowerCase() === vetM[1].trim().toLowerCase());
      if (sk && (char.skills?.[sk.id]?.tier || 0) < 10) return false;
      continue;
    }
    const trM = part.match(/Treinado\s+em\s+(.+)/i);
    if (trM) {
      const sk = D.PERICIAS.find((p) => p.name.toLowerCase() === trM[1].trim().toLowerCase());
      if (sk && (char.skills?.[sk.id]?.tier || 0) < 5) return false;
      continue;
    }
    const directSk = D.PERICIAS.find((p) => p.name.toLowerCase() === low);
    if (directSk && (char.skills?.[directSk.id]?.tier || 0) < 5) return false;
  }
  return true;
}


export function computeDerived(char) {
  const cls = D.CLASSES[char.classId] || D.CLASSES.combatente;
  const origem = D.ORIGENS.find((o) => o.id === char.origemId) || null;
  const track = (cls.tracks || []).find((t) => t.id === char.trackId) || null;
  const patente = D.PATENTES.find((p) => p.id === char.patenteId) || D.PATENTES[0];

  const attrs = char.attrs || { agi: 1, for: 1, int: 1, pre: 1, vig: 1 };
  const isSurvivor = char.classId === 'sobrevivente';
  const stage = Math.max(1, Math.min(5, Number(char.stage) || 1));
  const nex = isSurvivor ? 0 : Number(char.nex) || 0;
  const separateLevelNex = !isSurvivor && Boolean(char.separateLevelNex);
  const level = separateLevelNex
    ? Math.max(1, Math.min(20, Number(char.level) || 1))
    : (nex >= 99 ? 20 : Math.max(1, Math.floor(nex / 5)));
  const effNex = isSurvivor ? 0 : (separateLevelNex ? (level >= 20 ? 99 : level * 5) : nex);
  const levelSteps = getNexStepCount(effNex);
  const fiveSteps = getFivePercentSteps(effNex);
  const usePD = Boolean(char.usePD);
  const useAmmoCount = Boolean(char.useAmmoCount);

  const hasClassPower = (id) => (char.classPowers || []).includes(id);
  const hasGeneralPower = (id) => (char.generalPowers || []).includes(id);
  const getParanormalEntry = (id) => (char.paranormalPowers || []).find((p) => p.id === id);
  const hasParanormal = (id) => Boolean(getParanormalEntry(id));
  const monIds = ['monstruoso', 'monstruoso_es', 'monstruoso_oc'];
  const monViaVersatility = char.versatility?.type === 'track_power' && monIds.includes(char.versatility.trackId);
  const monTrackId = monIds.includes(char.trackId) ? char.trackId : (monViaVersatility ? char.versatility.trackId : null);
  const isMonstruoso = Boolean(monTrackId);
  const monEl = char.customChoices?.monstruosoElement || '';
  const monAttrMap = { sangue: 'for', morte: 'vig', conhecimento: 'int', energia: 'agi' };
  const monAttrKey = monEl && monAttrMap[monEl] ? monAttrMap[monEl] : null;
  const monSwapAttr = Boolean(char.customChoices?.monstruosoSwapAttr);
  const effectiveAffinity = isMonstruoso && monEl && nex >= 50 && (!char.affinity || char.affinity === 'none') ? monEl : char.affinity;
  const hasAffinity = (el) => effectiveAffinity === el;

  const validTranscended = (char.transcendedNex || []).filter((n) => n <= nex);
  const transcendedCount = validTranscended.length;

  // Racionalidade Inflexível / Monstruoso: troca opcional do atributo base de PE/PD
  let peAttrKey = hasGeneralPower('racionalidade_inflexivel') ? 'int' : 'pre';
  if (monAttrKey && monSwapAttr) {
    if (monTrackId === 'monstruoso' && effNex >= 40) peAttrKey = monAttrKey;
    else if ((monTrackId === 'monstruoso_es' || monTrackId === 'monstruoso_oc') && effNex >= 10) peAttrKey = monAttrKey;
  }
  const peAttr = attrs[peAttrKey] ?? attrs.pre;

  // Bônus de transição de Sobrevivente -> Classe
  const stTrans = char.survivorTransition || null;
  const transPv = stTrans ? Number(stTrans.pvBonus || 0) : 0;
  const transPe = stTrans ? Number(stTrans.peBonus || 0) : 0;
  const transSan = stTrans ? Number(stTrans.sanBonus || 0) : 0;

  // PV Máximo
  let pvMax = 0;
  const hasVitSofrida = char.classId === 'combatente' && hasClassPower('vitalidade_sofrida');
  const pvBaseEff = hasVitSofrida ? 24 : cls.pvBase;
  const pvPerEff = hasVitSofrida ? 6 : cls.pvPerNex;
  if (isSurvivor) {
    pvMax = cls.pvBase + attrs.vig + (stage - 1) * cls.pvPerNex;
    if (char.trackId === 'durao' && stage >= 2) pvMax += 4 + (stage >= 3 ? 2 : 0);
  } else if (char.classId === 'mundano' || effNex === 0) {
    pvMax = D.CLASSES.mundano.pvBase + attrs.vig;
  } else {
    pvMax = pvBaseEff + attrs.vig + levelSteps * (pvPerEff + attrs.vig) + transPv;
  }
  if (_charHasOrigin(char, 'desgarrado')) pvMax += fiveSteps * 1;
  if (_charHasOrigin(char, 'mergulhador')) pvMax += 5;
  if (_charHasTrackAt(char, 'tropa_choque', 10)) pvMax += fiveSteps * 1;
  if (hasParanormal('sangue_ferro') || hasParanormal('sangue_de_ferro')) pvMax += fiveSteps * 2;
  if (hasGeneralPower('vitalidade_reforcada')) pvMax += (isSurvivor ? stage : fiveSteps) * 1;
  if ((char.inventory || []).some((i) => i.catalogId === 'vitalidade')) pvMax += 15;
  if (_charHasOrigin(char, 'treinado_hell_hunters') && char.customChoices?.treinado_hell_hunters === 'luta_fortitude' && effNex >= 5) {
    pvMax += 2 + Math.floor(effNex / 10);
  }
  pvMax += Number(char.bonusPvMax || 0);
  pvMax = Math.max(1, pvMax);

  // PE Máximo & Pontos de Determinação (PD)
  let peMax = 0;
  let pdMax = 0;
  if (isSurvivor) {
    peMax = cls.peBase + peAttr + (stage - 1) * cls.pePerNex;
    pdMax = 4 + peAttr + (stage - 1) * 2;
  } else if (char.classId === 'mundano' || effNex === 0) {
    peMax = D.CLASSES.mundano.peBase + peAttr;
    pdMax = 4 + peAttr;
  } else {
    peMax = cls.peBase + peAttr + levelSteps * (cls.pePerNex + peAttr) + transPe;
    const pdBase = char.classId === 'combatente' ? 6 : char.classId === 'especialista' ? 8 : 10;
    const pdPer = char.classId === 'combatente' ? 3 : char.classId === 'especialista' ? 4 : 5;
    pdMax = pdBase + peAttr + levelSteps * (pdPer + peAttr) + transPe;
  }

  let extraEnergy = 0;
  if (_charHasOrigin(char, 'universitario')) {
    extraEnergy += 1;
    for (let n = 15; n <= effNex; n += 10) extraEnergy += 1;
  }
  if (hasClassPower('combatente_esforcado')) extraEnergy += fiveSteps;
  if (hasParanormal('potencial_aprimorado')) {
    const pp = getParanormalEntry('potencial_aprimorado');
    const mult = pp && pp.affinity && hasAffinity('morte') ? 2 : 1;
    extraEnergy += fiveSteps * mult;
  }
  if (hasGeneralPower('personalidade_esoterica')) extraEnergy += 3;
  if (hasGeneralPower('vontade_inabalavel')) extraEnergy += Math.floor(effNex / 10);
  if ((char.inventory || []).some((i) => i.catalogId === 'esforco_adicional')) extraEnergy += 5;
  if (_charHasOrigin(char, 'treinado_hell_hunters') && char.customChoices?.treinado_hell_hunters === 'pontaria_reflexos' && effNex >= 5) {
    extraEnergy += 1 + Math.floor(effNex / 10);
  }
  peMax = Math.max(1, peMax + extraEnergy + Number(char.bonusPeMax || 0));
  pdMax = Math.max(1, pdMax + extraEnergy + Number(char.bonusPdMax ?? 0));

  // SAN Máxima
  let sanMax = 0;
  if (isSurvivor) {
    sanMax = cls.sanBase + (stage - 1) * cls.sanPerNex;
  } else if (char.classId === 'mundano' || effNex === 0) {
    sanMax = D.CLASSES.mundano.sanBase;
  } else {
    const sanBaseEff = hasVitSofrida ? 11 : cls.sanBase;
    const sanPerEff = hasVitSofrida ? 2 : cls.sanPerNex;
    const baseSan = char.origemId === 'cultista_arrependido' ? Math.floor(sanBaseEff / 2) : sanBaseEff;
    const effectiveSanSteps = separateLevelNex ? levelSteps : Math.max(0, levelSteps - transcendedCount);
    sanMax = baseSan + effectiveSanSteps * sanPerEff + transSan;
  }
  if (_charHasOrigin(char, 'vitima') && !usePD) sanMax += fiveSteps * 1;
  sanMax += Number(char.bonusSanMax || 0);
  sanMax = Math.max(1, sanMax);

  // Limite de PE/PD por Turno
  const basePeLimit = isSurvivor ? 1 : getBasePeLimit(effNex);
  let peLimit = basePeLimit;
  if (_charHasOrigin(char, 'universitario')) peLimit += 1;
  if (hasParanormal('encarar_morte') || hasParanormal('encarar_a_morte')) {
    const em = getParanormalEntry('encarar_morte') || getParanormalEntry('encarar_a_morte');
    peLimit += em && em.affinity && hasAffinity('morte') ? 3 : 1;
  }
  peLimit = Math.max(1, peLimit + Number(char.bonusPeLimit || 0));

  // DT de Rituais
  const dtAttrKey = monTrackId === 'monstruoso_oc' && effNex >= 10 && monAttrKey && monSwapAttr ? monAttrKey : 'pre';
  let ritualDT = 10 + basePeLimit + (attrs[dtAttrKey] ?? attrs.pre);
  if (char.classId === 'ocultista' && char.trackId === 'graduado' && effNex >= 65) ritualDT += 5;
  if (char.trackId === 'monstruoso_oc' && effNex >= 65) ritualDT += 2;
  if ((char.inventory || []).some((i) => i.catalogId === 'potencia')) ritualDT += 1;
  if ((char.inventory || []).some((i) => i.catalogId === 'a_antena')) ritualDT += 3;

  // Capacidade de Carga
  let carryMax = attrs.for <= 0 ? 2 : 5 * attrs.for;
  if (_charHasTrackAt(char, 'tecnico', 10)) carryMax += Math.max(0, attrs.int);
  if (_charHasTrackAt(char, 'muambeiro', 10)) carryMax += 5;
  if (hasClassPower('mochileiro')) carryMax += 5;
  if (hasGeneralPower('inventario_organizado')) carryMax += Math.max(0, attrs.int);
  if ((char.inventory || []).some((i) => i.catalogId === 'mochila_militar')) carryMax += 2;

  const carryUsed = Math.round((char.inventory || []).reduce((sum, item) => sum + getItemFinalSpaces(item, char) * (Number(item.qty) || 1), 0) * 100) / 100;
  const overburdened = carryUsed > carryMax && carryUsed <= carryMax * 2;
  const overMaxCarry = carryUsed > carryMax * 2;

  // Defesa & Deslocamento
  let armorDef = 0;
  let shieldDef = 0;
  const sangueItemsCount = (char.inventory || []).filter((i) => (i.maldicoes || []).some((m) => findMaldObj(m)?.element === 'sangue') || ['armadura_couracas', 'dupla_obsessiva', 'camiseta_psikolera', 'larva_da_furia', 'rubra'].includes(i.catalogId)).length;
  for (const item of char.inventory || []) {
    if (!item.equipped) continue;
    if (item.catalogId === 'protecao_leve') armorDef = Math.max(armorDef, 5);
    if (item.catalogId === 'protecao_pesada') armorDef = Math.max(armorDef, 10);
    if (item.catalogId === 'armadura_couracas') armorDef = Math.max(armorDef, sangueItemsCount >= 2 ? 20 : 10);
    if (item.catalogId === 'escudo' || item.catalogId === 'escudo_balistico_led') shieldDef = Math.max(shieldDef, 2);
    if ((item.mods || []).includes('reforcada') && item.type === 'protecao') armorDef += 2;
  }
  if (hasClassPower('especialista_protecao_leve') && (char.inventory || []).some((i) => i.equipped && i.catalogId === 'protecao_leve')) {
    armorDef += 2;
  }
  const condSet = new Set(char.conditions || []);
  const isMachucado = (Number(char.pv ?? pvMax) || 0) <= Math.floor(pvMax / 2);
  let passiveDefBonus = 0;
  if (_charHasOrigin(char, 'policial')) passiveDefBonus += 2;
  if (hasClassPower('reflexos_defensivos')) passiveDefBonus += 2;
  if (hasParanormal('precognicao')) passiveDefBonus += 2;
  if (char.trackId === 'tropa_choque' && effNex >= 99 && isMachucado) passiveDefBonus += 5;
  if (hasParanormal('placas_sanguinolentas') && isMachucado) {
    const ps = getParanormalEntry('placas_sanguinolentas');
    passiveDefBonus += ps && ps.affinity && hasAffinity('sangue') ? 4 : 2;
  }
  const immuneDesprevenido = Boolean(
    (hasParanormal('precognicao') && getParanormalEntry('precognicao')?.affinity && hasAffinity('conhecimento')) ||
    (hasParanormal('instintos_sanguinarios') && getParanormalEntry('instintos_sanguinarios')?.affinity && hasAffinity('sangue'))
  );
  let defense = 10 + attrs.agi + armorDef + shieldDef + passiveDefBonus + Number(char.bonusDef || 0);
  if (overburdened || overMaxCarry) defense -= 5;
  if (condSet.has('indefeso') || condSet.has('paralisado') || condSet.has('inconsciente')) {
    defense -= 10;
  } else if ((condSet.has('desprevenido') && !immuneDesprevenido) || condSet.has('agarrado') || condSet.has('atordoado') || condSet.has('cego') || condSet.has('surpreendido')) {
    defense -= 5;
  }
  if (condSet.has('vulneravel') || condSet.has('enredado') || condSet.has('exausto') || condSet.has('fatigado')) {
    defense -= 2;
  }
  defense = Math.max(0, defense);

  let move = 9;
  if (hasGeneralPower('atletico')) move += 3;
  if (hasClassPower('correria_desesperada')) move += 3;
  if (monTrackId === 'monstruoso_es' && monEl === 'energia' && effNex >= 10) move += 6;
  if ((char.inventory || []).some((i) => i.equipped && i.catalogId === 'tenis_lepidos')) move += 3;
  if (overburdened || overMaxCarry) move -= 3;
  if (condSet.has('imovel') || condSet.has('agarrado') || condSet.has('paralisado') || condSet.has('petrificado') || condSet.has('inconsciente')) {
    move = 0;
  } else if (condSet.has('caido')) {
    move = 1.5;
  } else if (condSet.has('lento') || condSet.has('enredado') || condSet.has('cego') || condSet.has('exausto')) {
    move = Math.floor((move / 2) * 10) / 10;
  }

  const catCounts = { I: 0, II: 0, III: 0, IV: 0 };
  let cursedCount = 0;
  for (const item of char.inventory || []) {
    const qty = Number(item.qty) || 1;
    const cat = getItemFinalCategory(item, char);
    if (cat === 1) catCounts.I += qty;
    else if (cat === 2) catCounts.II += qty;
    else if (cat === 3) catCounts.III += qty;
    else if (cat >= 4) catCounts.IV += qty;
    if ((item.maldicoes || []).length > 0 || item.type === 'especial_amaldicoado') cursedCount += qty;
  }

  let maxRitualCircle = 0;
  if (char.classId === 'ocultista' && effNex >= 5) {
    if (effNex >= 85) maxRitualCircle = 4;
    else if (effNex >= 55) maxRitualCircle = 3;
    else if (effNex >= 25) maxRitualCircle = 2;
    else maxRitualCircle = 1;
  } else if (isSurvivor && char.trackId === 'esoterico' && stage >= 4) {
    maxRitualCircle = 1;
  } else if (hasParanormal('aprender_ritual')) {
    if (effNex >= 75) maxRitualCircle = 3;
    else if (effNex >= 45) maxRitualCircle = 2;
    else maxRitualCircle = 1;
  }

  // Recursos Extras de Trilha / Poderes / Itens (Possuído, etc.)
  const extraResources = [];
  if (char.classId === 'ocultista' && char.trackId === 'possuido') {
    const ppCount = Math.max(transcendedCount, (char.paranormalPowers || []).length);
    extraResources.push({
      id: 'possessao',
      name: 'PONTOS DE POSSESSÃO (POSSUÍDO)',
      max: 3 + 2 * ppCount,
      color: 'var(--el-medo)'
    });
  }
  if (hasParanormal('antecipar_vitalidade')) {
    const avEntry = getParanormalEntry('antecipar_vitalidade');
    const avMax = Math.max(1, attrs.vig + (avEntry && avEntry.affinity && hasAffinity('morte') ? 2 : 0));
    extraResources.push({
      id: 'antecipar_vit',
      name: 'CARGAS — ANTECIPAR VITALIDADE',
      max: avMax,
      color: 'var(--el-morte)'
    });
  }
  if ((char.inventory || []).some((i) => i.catalogId === 'repositorio_fracasso')) {
    extraResources.push({
      id: 'repo_fracasso',
      name: 'CARGAS — REPOSITÓRIO DO FRACASSO',
      max: 6,
      color: 'var(--el-conhecimento)'
    });
  }
  if ((char.sacrificePowers || []).includes('odio_suprimido')) {
    extraResources.push({
      id: 'odio_suprimido',
      name: 'MARCADORES — ÓDIO SUPRIMIDO',
      max: 20,
      color: 'var(--el-sangue)'
    });
  }

  // Resistências a Dano (RD) de Origens, Poderes, Itens, Maldições, Condições e Manuais
  const resistances = [];
  const addRd = (type, value, source) => {
    if (!value || value <= 0) return;
    resistances.push({ type, value: Number(value), source });
  };

  if (_charHasOrigin(char, 'experimento')) addRd('Físico/Geral', 2, 'Origem: Experimento');
  if (_charHasOrigin(char, 'transtornado_arrependido')) addRd('Sangue', 2, 'Origem: Transtornado Arrependido');
  if (_charHasOrigin(char, 'teorico') && attrs.int > 0) addRd('Mental', attrs.int, 'Origem: Teórico da Conspiração');
  if (_charHasOrigin(char, 'exorcizado') && char.customChoices?.exorcizado) {
    const el = char.customChoices.exorcizado;
    addRd(D.ELEMENTS[el]?.name || el, 10, 'Origem: Exorcizado');
  }

  if (char.trackId === 'monstruoso' && monEl && effNex >= 10) {
    const monRd = effNex >= 99 ? 20 : effNex >= 65 ? 15 : effNex >= 40 ? 10 : 5;
    addRd(D.ELEMENTS[monEl]?.name || monEl, monRd, 'Trilha: Monstruoso');
  }
  if (char.trackId === 'intuitivo' && effNex >= 65) {
    addRd('Mental', 10, 'Trilha: Intuitivo (Inabalável)');
    addRd('Paranormal', 10, 'Trilha: Intuitivo (Inabalável)');
  }
  if (char.trackId === 'tropa_choque' && effNex >= 99 && isMachucado) {
    addRd('Geral', 5, 'Trilha: Tropa de Choque (Inquebrável)');
  }
  if (hasParanormal('placas_sanguinolentas') && isMachucado) {
    const ps = getParanormalEntry('placas_sanguinolentas');
    const val = ps && ps.affinity && hasAffinity('sangue') ? 5 : 2;
    addRd('Físico', val, 'Placas Sanguinolentas');
  }
  if (hasGeneralPower('cicatrizes_expostas')) addRd('Físico', 1, 'Cicatrizes Expostas');
  if (hasClassPower('parede_de_carne')) addRd('Físico', 2, 'Parede de Carne');
  for (const pp of char.paranormalPowers || []) {
    if (pp.id === 'resistir_elemento') {
      const el = pp.choice || pp.element;
      const elName = D.ELEMENTS[el]?.name || 'Elemental';
      const val = pp.affinity && hasAffinity(el) ? 20 : 10;
      addRd(elName, val, 'Resistir a Elemento');
    }
  }

  for (const item of char.inventory || []) {
    if (!item.equipped) continue;
    if (item.catalogId === 'protecao_pesada') {
      let rdVal = (item.mods || []).includes('blindada') ? 5 : 2;
      if (hasClassPower('tanque_guerra')) rdVal += 2;
      addRd('Físico', rdVal, item.name);
    }
    if (item.catalogId === 'escudo_balistico_led') addRd('Balístico', 10, item.name);
    if (item.catalogId === 'traje_hazmat') addRd('Químico', 10, item.name);
    if (item.catalogId === 'casaco_lodo') addRd('Corte/Imp./Perf./Morte', 5, item.name);
    if (item.catalogId === 'mascara_sombras') addRd('Conhecimento', 10, item.name);
    if (item.catalogId === 'jaqueta_verissimo') addRd('Paranormal', 15, item.name);
    if (item.catalogId === 'joias_da_mente') addRd('Mental', 10, item.name);

    for (const mid of item.maldicoes || []) {
      if (mid === 'profetica') addRd('Conhecimento', 10, `${item.name} (Profética)`);
      else if (mid === 'voltaica') addRd('Energia', 10, `${item.name} (Voltaica)`);
      else if (mid === 'repulsiva') addRd('Morte', 10, `${item.name} (Repulsiva)`);
      else if (mid === 'regenerativa') addRd('Sangue', 10, `${item.name} (Regenerativa)`);
      else if (mid === 'cinetica') addRd('Geral', item.subtype === 'pesada' ? 5 : 2, `${item.name} (Cinética)`);
      else if (mid === 'escudo_mental') addRd('Mental', 10, `${item.name} (Escudo Mental)`);
      else if (mid === 'protecao_elemental') addRd('Elemental', 10, `${item.name} (Proteção Elemental)`);
    }
  }

  if (condSet.has('petrificado')) addRd('Geral', 10, 'Condição: Petrificado');

  for (const cr of char.customResistances || []) {
    if (cr && cr.type && Number(cr.value) > 0) {
      addRd(cr.type, Number(cr.value), cr.source || 'Manual');
    }
  }

  return {
    cls,
    origem,
    track,
    patente,
    isSurvivor,
    stage,
    nex,
    level,
    effNex,
    separateLevelNex,
    useAmmoCount,
    usePD,
    levelSteps,
    transcendedCount,
    pvMax,
    peMax,
    pdMax,
    sanMax,
    peLimit,
    basePeLimit,
    ritualDT,
    carryMax,
    carryUsed,
    overburdened,
    overMaxCarry,
    defense,
    move,
    catCounts,
    cursedCount,
    maxRitualCircle,
    extraResources,
    resistances,
    proficiencies: getCharacterProficiencies(char),
    isMonstruoso,
    monTrackId,
    monEl,
    monAttrKey,
    monSwapAttr,
    peAttrKey,
    dtAttrKey,
    effectiveAffinity
  };
}


export function formatPowerReq(req) {
  if (!req) return '';
  if (typeof req === 'string') return req;
  if (typeof req === 'object' && req.element) {
    const elName = D.ELEMENTS[req.element]?.name || req.element;
    return `${elName} ${req.count || 1}`;
  }
  return String(req);
}


export function getMatchingRdValue(resistances, dmgType) {
  const dt = String(dmgType || '').toLowerCase();
  const physicalTypes = ['balístico', 'corte', 'impacto', 'perfuração', 'físico', 'física'];
  const paranormalTypes = ['sangue', 'morte', 'conhecimento', 'energia'];
  let best = 0;
  for (const r of resistances || []) {
    const rt = String(r.type || '').toLowerCase();
    const val = Number(r.value) || 0;
    if (!val) continue;
    if (rt === dt || rt === 'geral' || rt === 'tudo') {
      best = Math.max(best, val);
    } else if ((rt.includes('físic') || rt.includes('fisic')) && physicalTypes.includes(dt)) {
      best = Math.max(best, val);
    } else if (rt.includes('paranormal') && paranormalTypes.includes(dt)) {
      best = Math.max(best, val);
    }
  }
  return best;
}


export function extractPeCost(desc) {
  const m = String(desc || '').match(/(\d+)\s*PE\b/i);
  return m ? parseInt(m[1], 10) : 0;
}


export function isRepeatablePower(pw) {
  return Boolean(pw && (pw.repeatable || (pw.desc || '').toLowerCase().includes('repetível')));
}


export const CONFIGURABLE_ACCESSORY_IDS = new Set(['kit_pericia', 'utensilio', 'vestimenta', 'componentes_ritualisticos', 'amarras_elemento', 'amuleto_sinalizador', 'emissor_pulsos', 'selo_paranormal']);


export function getEquipSkillBonus(char, skillId) {
  let bonus = 0;
  for (const item of char.inventory || []) {
    if (!item.equipped) continue;
    const isAprimorado = (item.mods || []).includes('aprimorado');
    const primaryVal = isAprimorado ? 5 : 2;
    if ((item.catalogId === 'utensilio' || item.catalogId === 'vestimenta') && item.skillId === skillId) {
      bonus += primaryVal;
    }
    if ((item.mods || []).includes('funcao_adicional') && item.secondarySkillId === skillId) {
      bonus += 2;
    }
  }
  const hasCp = (pid) => _charHasClassPower(char, pid);
  const hasGp = (pid) => (char.generalPowers || []).includes(pid);
  const ppEntry = (pid) => (char.paranormalPowers || []).find((x) => x.id === pid);
  const hasPp = (pid) => Boolean(ppEntry(pid));
  const hasPpAff = (pid, el) => {
    const e = ppEntry(pid);
    return Boolean(e && e.affinity && (Number(char.nex) || 0) >= 50 && char.affinity === el);
  };
  const nex = Number(char.nex) || 0;
  const skillTier = Number(char.skills?.[skillId]?.tier) || 0;

  if ((hasCp('treinamento_militarizado') || hasGp('treinamento_militarizado')) && char.customChoices?.treinamento_militarizado === 'tatica_iniciativa') {
    if (skillId === 'tatica' || skillId === 'iniciativa') bonus += 2;
  }
  // Origens com bônus passivo fixo
  if (_charHasOrigin(char, 'diplomata') && skillId === 'diplomacia') bonus += 2;
  if (_charHasOrigin(char, 'profetizado') && skillId === 'vontade') bonus += 2;

  // Trilhas com bônus passivo fixo
  if (_charHasTrackAt(char, 'operacoes_especiais', 10) && skillId === 'iniciativa') bonus += 5;
  if (char.trackId === 'infiltrador' && nex >= 40 && (skillId === 'atletismo' || skillId === 'crime')) bonus += 5;
  if (char.trackId === 'agente_secreto' && nex >= 40 && (skillId === 'diplomacia' || skillId === 'enganacao')) bonus += 2;

  // Poderes de Classe & Gerais com bônus passivo fixo
  if (hasCp('reflexos_defensivos') && ['fortitude', 'reflexos', 'vontade'].includes(skillId)) bonus += 2;
  if (hasCp('profissao_perigo') && (skillId === 'reflexos' || skillId === 'acrobacia')) bonus += 2;
  if (hasGp('corpo_fechado') && skillId === 'fortitude') bonus += 2;
  if (hasGp('adaptacao_climatica') && skillId === 'fortitude') bonus += 2;
  if (hasGp('muito_sorrateiro') && skillId === 'furtividade') bonus += 3;
  if (hasGp('observador') && skillId === 'intuicao') bonus += Math.max(0, Number(char.attrs?.int) || 0);

  // Poderes Gerais de "Treinado / +2 se já treinado"
  const trainedPlus2Map = {
    acrobatico: 'acrobacia',
    as_do_volante: 'pilotagem',
    dedos_ageis: 'crime',
    detector_de_mentiras: 'intuicao',
    especialista_emergencias: 'medicina',
    informado: 'atualidades',
    interrogador: 'intimidacao',
    mentiroso_nato: 'enganacao',
    observador: 'investigacao',
    pai_de_pet: 'adestramento',
    palavras_de_devocao: 'religiao',
    pensamento_tatico: 'tatica',
    persuasivo: 'diplomacia',
    pesquisador_cientifico: 'ciencias',
    proativo: 'iniciativa',
    rato_de_computador: 'tecnologia',
    resposta_rapida: 'reflexos',
    talentoso: 'artes',
    teimosia_obstinada: 'vontade',
    tenacidade: 'fortitude',
    sentidos_agucados: 'percepcao',
    sobrevivencialista: 'sobrevivencia',
    sorrateiro: 'furtividade',
    instintos_urbanos: 'crime',
    apaixonado_por_veiculos: 'pilotagem',
    direcao_defensiva: 'pilotagem'
  };
  if (skillTier >= 5) {
    for (const [gpId, sk] of Object.entries(trainedPlus2Map)) {
      if (sk === skillId && hasGp(gpId)) bonus += 2;
    }
  }

  // Poderes Paranormais com bônus passivo fixo
  if (hasPp('precognicao') && ['fortitude', 'reflexos', 'vontade'].includes(skillId)) bonus += 2;
  if (hasPp('sensitivo') && ['diplomacia', 'intimidacao', 'intuicao'].includes(skillId)) bonus += 5;
  if (hasPp('visao_oculto') && skillId === 'percepcao') bonus += 5;
  if (hasPp('espreitar_da_besta') && skillId === 'furtividade') bonus += hasPpAff('espreitar_da_besta', 'sangue') ? 10 : 5;
  if (hasPpAff('sangue_ferro', 'sangue') && skillId === 'fortitude') bonus += 5;
  if (hasPpAff('campo_protetor', 'energia') && skillId === 'reflexos') bonus += 5;
  if (hasPpAff('conhecimento_direcao_precognitiva', 'conhecimento') && skillId === 'iniciativa') bonus += 5;
  if (hasPpAff('zona_dos_sussurros', 'conhecimento') && skillId === 'percepcao') bonus += 2;
  if (hasPp('paralinguistica_ampliada') && (skillId === 'diplomacia' || skillId === 'intuicao')) bonus += 2;

  return bonus;
}


export function hasKitForSkill(char, skillId) {
  return (char.inventory || []).some((item) => {
    if (item.catalogId === 'kit_pericia' && item.skillId === skillId) return true;
    if ((item.mods || []).includes('instrumental') && (item.skillId === skillId || !item.skillId)) return true;
    return false;
  });
}


export function findModName(id) {
  for (const group of Object.values(D.MODIFICACOES)) {
    const f = group.find((m) => m.id === id);
    if (f) return f.name;
  }
  return null;
}


export function findMaldObj(id) {
  for (const group of Object.values(D.MALDICOES)) {
    const f = group.find((m) => m.id === id);
    if (f) return f;
  }
  return null;
}

// =========================================================================
// MODAL: CONFIGURAR ITEM (KIT DE PERÍCIA, UTENSÍLIO, VESTIMENTA)

