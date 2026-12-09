/**
 * app.js — C.R.I.S. // Ordem Paranormal RPG (v1.3 + Sobrevivendo ao Horror)
 * Motor de Regras completo: Classes Base + Mundano + Sobrevivente (Estágios 1-5 + Treinamento Especial),
 * Modo Padrão (PE+SAN) e Modo PD (Jogando sem Sanidade), Poderes Gerais, Trilhas, Rituais e Oficina.
 */

(function () {
  'use strict';

  const D = window.OP_DATA;
  const FB = window.OrdemFirebase;

  // =========================================================================
  // ESTADO GLOBAL
  // =========================================================================
  const state = {
    view: 'library', // 'library' | 'creator' | 'sheet'
    sheetTab: 'overview', // 'overview' | 'powers' | 'inventory' | 'rituals' | 'bio'
    characters: [],
    customCreatures: [],
    campaigns: [],
    activeCampaignId: null,
    pendingCampInvite: null,
    campaignUnsub: null,
    subscribedCampaignId: null,
    campaignPreviewAgent: null,
    campaignPreviewCampId: null,
    secretRoll: false,
    activeId: null,
    rollLog: [],
    diceFilter: 'all',
    filters: {
      libQuery: '',
      libClass: 'all',
      skillQuery: '',
      condQuery: '',
      condCat: 'all',
      catalogQuery: '',
      catalogType: 'all',
      ritualView: 'mine', // 'mine' | 'all'
      ritualCircle: 'all',
      ritualElement: 'all',
      ritualQuery: '',
      ppElement: 'all',
      gpQuery: '',
      powersOwnedOnly: true,
      showCatalog: false,
      powersView: 'all',
      crQuery: '',
      crSource: 'all',
      crElement: 'all',
      crGroup: 'element'
    },
    creator: null
  };

  function uid(prefix = 'id') {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function skillName(id) {
    return D.PERICIAS.find((p) => p.id === id)?.name || id;
  }

  // =========================================================================
  // MOTOR DE REGRAS (OPRPG v1.3 + SOBREVIVENDO AO HORROR)
  // =========================================================================
  function getNexStepCount(nex) {
    if (nex <= 5) return 0;
    if (nex >= 99) return 19;
    return Math.max(0, Math.floor(nex / 5) - 1);
  }

  function getFivePercentSteps(nex) {
    if (nex <= 0) return 0;
    if (nex >= 99) return 20;
    return Math.floor(nex / 5);
  }

  function getBasePeLimit(nex) {
    if (nex <= 5) return 1;
    if (nex >= 99) return 20;
    return Math.max(1, Math.floor(nex / 5));
  }

  function getCatRoman(num) {
    if (num <= 0) return '0';
    if (num === 1) return 'I';
    if (num === 2) return 'II';
    if (num === 3) return 'III';
    return 'IV+';
  }

  function getProfLabel(prof) {
    if (prof === 'simples') return 'Simples';
    if (prof === 'tatica') return 'Tática';
    if (prof === 'pesada') return 'Pesada';
    return '';
  }

  function getRitualElementsList(ritual, char) {
    if (!ritual || ritual.element !== 'variavel') return ritual ? [ritual.element] : [];
    const raw = char && char.ritualElements && char.ritualElements[ritual.id];
    if (Array.isArray(raw)) return raw.filter(Boolean);
    if (typeof raw === 'string' && raw) return [raw];
    if ((char?.rituals || []).includes(ritual.id)) return ['sangue'];
    return [];
  }

  function getRitualElement(ritual, char) {
    if (ritual.element !== 'variavel') return ritual.element;
    const list = getRitualElementsList(ritual, char);
    return list[0] || 'variavel';
  }

  function getItemFinalCategory(invItem, char) {
    const base = invItem.cat || 0;
    const modsCount = (invItem.mods || []).length;
    const maldCount = (invItem.maldicoes || []).length;
    const maldCat = maldCount > 0 ? 2 + (maldCount - 1) : 0;

    let reduction = 0;
    if (invItem.isFavorite && char.classId === 'combatente' && char.trackId === 'aniquilador') {
      if (char.nex >= 99) reduction = 3;
      else if (char.nex >= 40) reduction = 2;
      else if (char.nex >= 10) reduction = 1;
    }
    return Math.max(0, base + modsCount + maldCat - reduction);
  }

  function syncMonstruosoAffinity(ch) {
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

  function getCharacterProficiencies(char) {
    const cls = D.CLASSES[char.classId] || D.CLASSES.sobrevivente;
    const profs = new Set(cls.proficiencies || ['Armas simples']);
    const cp = new Set(char.classPowers || []);
    const gp = new Set(char.generalPowers || []);
    if (char.customChoices?.expansao_conhecimento?.id) cp.add(char.customChoices.expansao_conhecimento.id);
    if (cp.has('armamento_pesado') || ((cp.has('treinamento_militarizado') || gp.has('treinamento_militarizado')) && char.customChoices?.treinamento_militarizado === 'armas_pesadas')) profs.add('Armas pesadas');
    if (cp.has('protecao_pesada')) profs.add('Proteções pesadas');
    if (cp.has('balistica_avancada')) profs.add('Armas táticas de fogo');
    if (cp.has('ninja_urbano')) profs.add('Armas táticas CaC/disparo');
    if (cp.has('especialista_protecao_leve')) profs.add('Proteções leves');
    if (char.origemId === 'operario') profs.add('Ferramenta de Trabalho (1 arma)');
    return [...profs];
  }

  function isProficientWithItem(char, item) {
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

  function checkPowerRequirement(char, req) {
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
        if (!(char.classPowers || []).includes('especialista_elemento') && char.customChoices?.expansao_conhecimento?.id !== 'especialista_elemento') return false;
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

  function computeDerived(char) {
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
    if (char.origemId === 'desgarrado') pvMax += fiveSteps * 1;
    if (char.origemId === 'mergulhador') pvMax += 5;
    if (char.classId === 'combatente' && char.trackId === 'tropa_de_choque' && effNex >= 10) pvMax += fiveSteps * 1;
    if (hasParanormal('sangue_de_ferro')) pvMax += fiveSteps * 2;
    if (hasGeneralPower('vitalidade_reforcada')) pvMax += (isSurvivor ? stage : fiveSteps) * 1;
    if ((char.inventory || []).some((i) => i.catalogId === 'vitalidade')) pvMax += 15;
    if (char.origemId === 'treinado_hell_hunters' && char.customChoices?.treinado_hell_hunters === 'luta_fortitude' && effNex >= 5) {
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
    if (char.origemId === 'universitario') {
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
    if (char.origemId === 'treinado_hell_hunters' && char.customChoices?.treinado_hell_hunters === 'pontaria_reflexos' && effNex >= 5) {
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
    if (char.origemId === 'vitima' && !usePD) sanMax += fiveSteps * 1;
    sanMax += Number(char.bonusSanMax || 0);
    sanMax = Math.max(1, sanMax);

    // Limite de PE/PD por Turno
    const basePeLimit = isSurvivor ? 1 : getBasePeLimit(effNex);
    let peLimit = basePeLimit;
    if (char.origemId === 'universitario') peLimit += 1;
    if (hasParanormal('encarar_a_morte')) {
      const em = getParanormalEntry('encarar_a_morte');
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
    if (char.classId === 'especialista' && char.trackId === 'tecnico' && effNex >= 10) carryMax += Math.max(0, attrs.int);
    if (char.classId === 'especialista' && char.trackId === 'muambeiro' && effNex >= 10) carryMax += 5;
    if (hasClassPower('mochileiro')) carryMax += 5;
    if (hasGeneralPower('inventario_organizado')) carryMax += Math.max(0, attrs.int);
    if ((char.inventory || []).some((i) => i.catalogId === 'mochila_militar')) carryMax += 2;

    const carryUsed = (char.inventory || []).reduce((sum, item) => sum + (Number(item.spaces) || 0) * (Number(item.qty) || 1), 0);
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
    let defense = 10 + attrs.agi + armorDef + shieldDef + Number(char.bonusDef || 0);
    if (overburdened || overMaxCarry) defense -= 5;
    if (condSet.has('indefeso') || condSet.has('paralisado') || condSet.has('inconsciente')) {
      defense -= 10;
    } else if (condSet.has('desprevenido') || condSet.has('agarrado') || condSet.has('atordoado') || condSet.has('cego') || condSet.has('surpreendido')) {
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

    if (char.origemId === 'experimento') addRd('Físico/Geral', 2, 'Origem: Experimento');
    if (char.origemId === 'transtornado_arrependido') addRd('Sangue', 2, 'Origem: Transtornado Arrependido');
    if (char.origemId === 'teorico' && attrs.int > 0) addRd('Mental', attrs.int, 'Origem: Teórico da Conspiração');
    if (char.origemId === 'exorcizado' && char.customChoices?.exorcizado) {
      const el = char.customChoices.exorcizado;
      addRd(D.ELEMENTS[el]?.name || el, 10, 'Origem: Exorcizado');
    }

    if (char.trackId === 'monstruoso' && monEl && effNex >= 10) {
      const monRd = effNex >= 99 ? 20 : effNex >= 65 ? 15 : effNex >= 40 ? 10 : 5;
      addRd(D.ELEMENTS[monEl]?.name || monEl, monRd, 'Trilha: Monstruoso');
    }
    if (hasGeneralPower('cicatrizes_expostas')) addRd('Físico', 1, 'Cicatrizes Expostas');
    if (hasClassPower('parede_de_carne')) addRd('Físico', 2, 'Parede de Carne');
    for (const pp of char.paranormalPowers || []) {
      if (pp.id === 'resistir_elemento') {
        const el = pp.choice || pp.element;
        const elName = D.ELEMENTS[el]?.name || 'Elemental';
        const val = pp.affinity && hasAffinity(el) ? 15 : 10;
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

  // =========================================================================
  // ROLAGEM DE DADOS (INCLUINDO ATRIBUTOS NEGATIVOS)
  // =========================================================================
  function pushCampaignRoll(entry) {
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
    const nextRolls = [payload, ...(camp.rolls || [])].slice(0, 25);
    camp.rolls = nextRolls;
    FB.updateCampaign(camp.id, { rolls: nextRolls }).then((updated) => {
      if (updated) {
        const idx = state.campaigns.findIndex((x) => x.id === camp.id);
        if (idx >= 0) state.campaigns[idx] = updated;
      }
    }).catch(() => {});
  }

  function getConditionDicePenalty(ch, ctx = {}) {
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

  function rollTurnConditions(ch) {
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

  function rollOrdemDice(attrValue, bonus = 0, label = 'Teste', extraInfo = '', critMin = 20, rollCtx = null) {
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

  function rollDamageFormula(formula, label) {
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

  function weaponUsesAmmo(w) {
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

  function getWeaponCombatProfile(w, ch, opts = {}) {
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
    if (ch.customChoices?.expansao_conhecimento?.id) cpSet.add(ch.customChoices.expansao_conhecimento.id);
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

  function rollWeaponDamage(w, ch, isCrit = false, opts = {}) {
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

  function renderDiceDrawer(autoOpen = false) {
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

  // =========================================================================
  // TOASTS & CONFIRMAÇÃO
  // =========================================================================
  function toast(msg) {
    const stack = document.getElementById('toast-stack');
    if (!stack) return;
    const el = document.createElement('div');
    el.className = 'toast-item';
    el.textContent = msg;
    stack.appendChild(el);
    setTimeout(() => {
      el.remove();
    }, 3400);
  }

  function openConfirmModal(title, message, onConfirm) {
    const modal = document.getElementById('modal-confirm');
    const body = document.getElementById('modal-confirm-body');
    body.innerHTML = `
      <div class="modal-header">
        <h2>${esc(title)}</h2>
        <button class="btn btn-sm" id="confirm-close-x">✕</button>
      </div>
      <p style="margin:0 0 18px;color:var(--text-secondary);">${esc(message)}</p>
      <div style="display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn" id="confirm-cancel">Cancelar</button>
        <button class="btn btn-danger" id="confirm-ok">Confirmar</button>
      </div>
    `;
    modal.classList.add('open');
    const close = () => modal.classList.remove('open');
    body.querySelector('#confirm-close-x').onclick = close;
    body.querySelector('#confirm-cancel').onclick = close;
    body.querySelector('#confirm-ok').onclick = () => {
      close();
      onConfirm();
    };
  }
  function openChoiceModal({ title, subtitle = '', options = [], maxSelect = 1, initial = [], onConfirm }) {
    const modal = document.getElementById('modal-confirm');
    const body = document.getElementById('modal-confirm-body');
    let selected = Array.isArray(initial) ? [...initial] : initial ? [initial] : [];
    modal.querySelector('.modal-dialog').style.maxWidth = '560px';

    function renderModal() {
      body.innerHTML = `
        <div class="modal-header">
          <div>
            <h2 style="margin:0;font-size:17px;">${esc(title)}</h2>
            ${subtitle ? `<div class="muted" style="font-size:12px;margin-top:4px;">${esc(subtitle)}</div>` : ''}
          </div>
          <button class="btn btn-sm" id="chm-cancel">✕</button>
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
          <span class="muted" style="font-size:12px;">${maxSelect > 1 ? `Selecione até ${maxSelect} opção(ões)` : 'Selecione 1 opção'}</span>
          <span class="tag ${selected.length === maxSelect ? 'tag-accent' : 'tag-warn'}">${selected.length} / ${maxSelect}</span>
        </div>
        <div style="max-height:320px;overflow-y:auto;display:grid;gap:6px;margin-bottom:14px;">
          ${options.map((opt) => {
            const isSel = selected.includes(opt.value);
            return `
              <button type="button" class="upgrade-choice-card ${isSel ? 'selected' : ''}" data-chm-opt="${esc(opt.value)}" style="text-align:left;padding:9px 12px;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                  <strong>${esc(opt.label)}</strong>
                  ${opt.tag ? `<span class="tag">${esc(opt.tag)}</span>` : ''}
                </div>
                ${opt.desc ? `<div class="muted" style="font-size:11.5px;margin-top:3px;">${esc(opt.desc)}</div>` : ''}
              </button>
            `;
          }).join('')}
        </div>
        <div style="display:flex;justify-content:flex-end;gap:8px;">
          <button class="btn" id="chm-close-btn">Cancelar</button>
          <button class="btn btn-primary" id="chm-confirm" ${selected.length === 0 ? 'disabled' : ''}>Confirmar Escolha</button>
        </div>
      `;

      body.querySelector('#chm-cancel').onclick = closeM;
      body.querySelector('#chm-close-btn').onclick = closeM;
      body.querySelectorAll('[data-chm-opt]').forEach((b) => {
        b.onclick = () => {
          const val = b.dataset.chmOpt;
          if (maxSelect === 1) {
            selected = [val];
          } else if (selected.includes(val)) {
            selected = selected.filter((x) => x !== val);
          } else if (selected.length < maxSelect) {
            selected.push(val);
          } else {
            toast(`Máximo de ${maxSelect} escolhas.`);
          }
          renderModal();
        };
      });
      body.querySelector('#chm-confirm').onclick = () => {
        const res = [...selected];
        closeM();
        onConfirm(maxSelect === 1 ? res[0] : res);
      };
    }

    function closeM() {
      modal.classList.remove('open');
      modal.querySelector('.modal-dialog').style.maxWidth = '440px';
    }

    renderModal();
    modal.classList.add('open');
  }


  // =========================================================================
  // PERSISTÊNCIA & AGENTES INICIAIS
  // =========================================================================
  function makeEmptySkills() {
    const skills = {};
    for (const p of D.PERICIAS) skills[p.id] = { tier: 0, other: 0 };
    return skills;
  }

  function createSampleAgents() {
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

  function getActiveChar() {
    if (state.campaignPreviewAgent && state.activeId === state.campaignPreviewAgent.id) {
      return state.campaignPreviewAgent;
    }
    return state.characters.find((c) => c.id === state.activeId) || null;
  }

  async function saveActiveChar(silent = false) {
    const ch = getActiveChar();
    if (!ch) return;
    if (state.campaignPreviewAgent && state.activeId === state.campaignPreviewAgent.id && state.campaignPreviewCampId) {
      const camp = (state.campaigns || []).find((c) => c.id === state.campaignPreviewCampId);
      if (camp) {
        const nextAgents = (camp.agents || []).map((a) => (a.id === ch.id ? { ...ch, syncedAt: Date.now() } : a));
        const updated = await FB.updateCampaign(camp.id, { agents: nextAgents });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
      }
      updateThemeForActive();
      if (!silent) toast('Ficha atualizada na campanha.');
      return;
    }
    await FB.saveCharacter(ch);
    if (FB.syncAgentToCampaigns) await FB.syncAgentToCampaigns(ch);
    updateThemeForActive();
    if (!silent) toast('Dossiê salvo.');
  }

  function formatPowerReq(req) {
    if (!req) return '';
    if (typeof req === 'string') return req;
    if (typeof req === 'object' && req.element) {
      const elName = D.ELEMENTS[req.element]?.name || req.element;
      return `${elName} ${req.count || 1}`;
    }
    return String(req);
  }

  const SITE_THEME_KEY = 'ordem_site_theme_v1';

  function getSiteTheme() {
    try {
      const raw = window.localStorage?.getItem(SITE_THEME_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* ignore */ }
    return { mode: 'none', customColor: '#38bdf8' };
  }

  function saveSiteTheme(themeObj) {
    try {
      window.localStorage?.setItem(SITE_THEME_KEY, JSON.stringify(themeObj));
    } catch (e) { /* ignore */ }
  }

  function hexToRgbTuple(hex) {
    const m = String(hex || '').trim().match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
    if (!m) return [56, 189, 248];
    return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
  }

  function applyThemeSpec(spec) {
    const body = document.body;
    const clearCustom = () => {
      ['--accent', '--accent-soft', '--accent-glow', '--border-subtle', '--border-strong'].forEach((v) => body.style.removeProperty(v));
    };
    if (!spec || spec.mode === 'none') {
      clearCustom();
      body.setAttribute('data-affinity', 'none');
      return;
    }
    if (spec.mode === 'custom' && spec.customColor) {
      body.setAttribute('data-affinity', 'none');
      const [r, g, b] = hexToRgbTuple(spec.customColor);
      body.style.setProperty('--accent', spec.customColor);
      body.style.setProperty('--accent-soft', `rgba(${r}, ${g}, ${b}, 0.16)`);
      body.style.setProperty('--accent-glow', `rgba(${r}, ${g}, ${b}, 0.42)`);
      body.style.setProperty('--border-subtle', `rgba(${r}, ${g}, ${b}, 0.24)`);
      body.style.setProperty('--border-strong', `rgba(${r}, ${g}, ${b}, 0.48)`);
      return;
    }
    clearCustom();
    body.setAttribute('data-affinity', spec.mode);
  }

  function updateThemeForActive() {
    const ch = getActiveChar();
    if (state.view === 'sheet' && ch) {
      if (ch.customTheme && ch.customTheme.mode && ch.customTheme.mode !== 'auto') {
        applyThemeSpec(ch.customTheme);
        return;
      }
      const isMon = ['monstruoso', 'monstruoso_es', 'monstruoso_oc'].includes(ch.trackId);
      const monEl = ch?.customChoices?.monstruosoElement;
      if (isMon && monEl) {
        applyThemeSpec({ mode: monEl });
        return;
      }
      if (ch.nex >= 50 && ch.affinity && ch.affinity !== 'none') {
        applyThemeSpec({ mode: ch.affinity });
        return;
      }
    }
    applyThemeSpec(getSiteTheme());
  }

  function openThemeModal(scope = 'site') {
    const modal = document.getElementById('modal-theme');
    const body = document.getElementById('modal-theme-body');
    const ch = scope === 'sheet' ? getActiveChar() : null;
    if (scope === 'sheet' && !ch) return;

    const current = scope === 'sheet'
      ? (ch.customTheme || { mode: 'auto', customColor: '#38bdf8' })
      : getSiteTheme();

    const presets = [
      ...(scope === 'sheet' ? [{ id: 'auto', name: 'Automático (Afinidade / Site)', color: '#94a3b8' }] : []),
      { id: 'none', name: 'Azul Tático (Padrão)', color: '#38bdf8' },
      { id: 'sangue', name: 'Sangue (Carmesim)', color: '#f87171' },
      { id: 'morte', name: 'Morte (Cinza/Prata)', color: '#e2e8f0' },
      { id: 'conhecimento', name: 'Conhecimento (Dourado)', color: '#facc15' },
      { id: 'energia', name: 'Energia (Violeta)', color: '#c084fc' },
      { id: 'esmeralda', name: 'Esmeralda', color: '#34d399' },
      { id: 'ciano', name: 'Ciano', color: '#22d3ee' }
    ];

    body.innerHTML = `
      <div class="modal-header">
        <div>
          <h2 style="margin:0;font-size:17px;">🎨 ${scope === 'sheet' ? `Cor da Ficha: ${esc(ch.name)}` : 'Cor / Tema do Site'}</h2>
          <p class="muted" style="font-size:12px;margin:4px 0 0;">
            ${scope === 'sheet' ? 'Personalize apenas esta ficha ou deixe no automático.' : 'Altera a paleta global do terminal em todas as telas.'}
          </p>
        </div>
        <button class="btn btn-sm" id="thm-close">✕</button>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:12px 0;">
        ${presets.map((p) => `
          <button class="btn btn-sm ${current.mode === p.id ? 'btn-primary' : ''}" data-thm-preset="${p.id}" style="justify-content:flex-start;gap:8px;">
            <span style="width:12px;height:12px;border-radius:50%;background:${p.color};display:inline-block;flex-shrink:0;"></span>
            <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(p.name)}</span>
          </button>
        `).join('')}
      </div>
      <div style="display:flex;align-items:center;gap:10px;padding:10px;border:1px solid var(--border-subtle);border-radius:var(--radius-md);background:var(--bg-card);">
        <label class="muted" style="font-size:12.5px;flex:1;">Cor Personalizada (Hex):</label>
        <input type="color" id="thm-custom-color" value="${esc(current.customColor || '#38bdf8')}" style="width:44px;height:32px;padding:2px;cursor:pointer;" />
        <button class="btn btn-xs btn-accent-outline" id="thm-apply-custom">Aplicar Cor</button>
      </div>
    `;

    modal.classList.add('open');
    const closeThm = () => modal.classList.remove('open');
    body.querySelector('#thm-close').onclick = closeThm;

    const applyChoice = async (spec) => {
      if (scope === 'sheet') {
        ch.customTheme = spec.mode === 'auto' ? null : spec;
        await saveActiveChar(true);
        updateThemeForActive();
        toast('Cor da ficha atualizada!');
      } else {
        saveSiteTheme(spec);
        updateThemeForActive();
        toast('Tema do site atualizado!');
      }
      closeThm();
    };

    body.querySelectorAll('[data-thm-preset]').forEach((b) => {
      b.onclick = () => applyChoice({ mode: b.dataset.thmPreset, customColor: current.customColor || '#38bdf8' });
    });
    body.querySelector('#thm-apply-custom').onclick = () => {
      const hex = body.querySelector('#thm-custom-color').value || '#38bdf8';
      applyChoice({ mode: 'custom', customColor: hex });
    };
  }

  function updateSyncBadge() {
    const st = FB.getStatus();
    const dot = document.getElementById('sync-dot');
    const lbl = document.getElementById('sync-label');
    const btn = document.getElementById('btn-firebase-cfg');
    if (!dot || !lbl) return;
    const isOnline = navigator.onLine !== false;
    dot.classList.remove('online', 'offline');
    if (btn) btn.classList.remove('is-offline');

    if (!isOnline) {
      dot.classList.add('offline');
      if (btn) btn.classList.add('is-offline');
      lbl.textContent = 'Offline · Local';
      if (btn) btn.title = 'Sem conexão com a internet — alterações salvas localmente';
      return;
    }

    if (st.mode === 'firebase' && st.user) {
      dot.classList.add('online');
      lbl.textContent = `Online · ${st.user.displayName.split(' ')[0]}`;
      if (btn) btn.title = 'Sincronizado na nuvem (Firebase)';
    } else if (st.mode === 'firebase') {
      lbl.textContent = 'Entrar · Nuvem';
      if (btn) btn.title = 'Conectado — clique para entrar com Google';
    } else {
      lbl.textContent = 'Online · Local';
      if (btn) btn.title = 'Modo local ativo (configurar Firebase)';
    }
  }

  // =========================================================================
  // NAVEGAÇÃO
  // =========================================================================
  function setView(viewName) {
    if (viewName !== 'sheet' && state.campaignPreviewAgent) {
      if (state.activeId === state.campaignPreviewAgent.id) {
        state.activeId = state.characters[0]?.id || null;
      }
      state.campaignPreviewAgent = null;
      state.campaignPreviewCampId = null;
    }
    state.view = viewName;
    document.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.getElementById('view-library').classList.toggle('hidden', viewName !== 'library');
    document.getElementById('view-creator').classList.toggle('hidden', viewName !== 'creator');
    document.getElementById('view-sheet').classList.toggle('hidden', viewName !== 'sheet');
    document.getElementById('view-creatures').classList.toggle('hidden', viewName !== 'creatures');
    document.getElementById('view-campaigns').classList.toggle('hidden', viewName !== 'campaigns');

    document.getElementById('nav-sheet').disabled = !getActiveChar();
    updateThemeForActive();

    if (viewName === 'library') renderLibrary();
    else if (viewName === 'creator') renderCreator();
    else if (viewName === 'sheet') renderSheet();
    else if (viewName === 'creatures') renderCreatures();
    else if (viewName === 'campaigns') renderCampaigns();
    if (viewName !== 'campaigns' && state.campaignUnsub) {
      state.campaignUnsub();
      state.campaignUnsub = null;
      state.subscribedCampaignId = null;
    }
  }

  // =========================================================================
  // VIEW 1: BIBLIOTECA DE AGENTES
  // =========================================================================
  function renderLibrary() {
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
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn" id="lib-export-backup" title="Exportar todas as fichas, criaturas e campanhas em JSON">💾 Backup</button>
          <label class="btn" style="cursor:pointer;" title="Restaurar um arquivo de backup completo (.json)">
            📦 Restaurar
            <input type="file" id="lib-import-backup" accept=".json" style="display:none;" />
          </label>
          <label class="btn" style="cursor:pointer;">
            📥 Importar Ficha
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


    const expBackupBtn = container.querySelector('#lib-export-backup');
    if (expBackupBtn) {
      expBackupBtn.onclick = () => {
        const payload = {
          app: 'C.R.I.S. // Ordem Paranormal',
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

  function renderAvatarThumb(c, size = 40) {
    if (!c || !c.avatarUrl) return '';
    return `<img src="${esc(c.avatarUrl)}" alt="${esc(c.name || 'Agente')}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:2px solid var(--accent);flex-shrink:0;" />`;
  }

  function renderAgentCard(c) {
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

  function downloadJson(obj, filename) {
    const blob = new Blob([JSON.stringify(obj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  // =========================================================================
  // VIEW 2: GUIA DE CRIAÇÃO PASSO A PASSO (INCLUINDO SOBREVIVENTE, MUNDANO E PD)
  // =========================================================================
  function initCreatorState() {
    state.creator = {
      step: 1,
      name: '',
      player: '',
      age: '',
      classId: 'sobrevivente',
      stage: 1,
      nex: 0,
      level: 1,
      usePD: false,
      useAmmoCount: false,
      separateLevelNex: false,
      origemId: D.ORIGENS[0].id,
      patenteId: 'recruta',
      attrs: { agi: 1, for: 1, int: 1, pre: 1, vig: 1 },
      fixedChoices: { combat: 'luta', resist: 'fortitude' },
      selectedSkills: [],
      selectedRituals: [],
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

  function getCreatorSkillBreakdown(cr) {
    const cls = D.CLASSES[cr.classId];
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

    const freeLimit = cls.baseSkillsCount + Math.max(0, cr.attrs.int) + duplicateBonus;
    cr.selectedSkills = (cr.selectedSkills || []).filter((s) => !grantedSet.has(s)).slice(0, freeLimit);

    return { cls, origem, origemSkills, mandatorySkills, grantedSet, duplicateBonus, freeLimit };
  }

  function renderCreator() {
    if (!state.creator) initCreatorState();
    const cr = state.creator;
    const container = document.getElementById('view-creator');
    const sb = getCreatorSkillBreakdown(cr);

    const isLowPool = cr.classId === 'mundano' || cr.classId === 'sobrevivente';
    const maxPool = isLowPool ? 3 : 4;
    const sumAttrs = Object.values(cr.attrs).reduce((a, b) => a + b, 0);
    const pointsLeft = 5 + maxPool - sumAttrs;

    const hasLevelStep = cr.classId !== 'mundano' && cr.classId !== 'sobrevivente' && (cr.nex || 0) > 5;
    const totalSteps = hasLevelStep ? 5 : 4;
    if (cr.step > totalSteps) cr.step = totalSteps;

    const stepsMeta = hasLevelStep
      ? [
          { num: 1, title: 'Conceito & Origem', sub: 'Identidade e origens' },
          { num: 2, title: 'Atributos', sub: 'AGI, FOR, INT, PRE, VIG' },
          { num: 3, title: 'Classe, NEX & Perícias', sub: 'Trilha e perícias' },
          { num: 4, title: 'Escolhas de Nível', sub: `Evoluções até NEX ${cr.nex}%` },
          { num: 5, title: 'Rituais, PD & Revisão', sub: 'Finalizar dossiê' }
        ]
      : [
          { num: 1, title: 'Conceito & Origem', sub: 'Identidade e origens' },
          { num: 2, title: 'Atributos', sub: 'AGI, FOR, INT, PRE, VIG' },
          { num: 3, title: 'Classe, NEX & Perícias', sub: 'Sobrevivente, Mundano ou Agente' },
          { num: 4, title: 'Rituais, PD & Revisão', sub: 'Finalizar dossiê' }
        ];

    container.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <h2 class="panel-title">📁 Guia de Criação — Passo a Passo (OPRPG + Sobrevivendo ao Horror)</h2>
          <button class="btn btn-sm" id="cr-cancel">← Voltar à Biblioteca</button>
        </div>

        <div class="wizard-stepper">
          ${stepsMeta
            .map(
              (s) => `
            <button class="wizard-step ${cr.step === s.num ? 'active' : cr.step > s.num ? 'done' : ''}" data-wiz-step="${s.num}">
              <span class="wizard-step-num">${cr.step > s.num ? '✓' : s.num}</span>
              <div>
                <div style="font-weight:700;font-size:13px;">${esc(s.title)}</div>
                <div class="muted" style="font-size:11px;">${esc(s.sub)}</div>
              </div>
            </button>
          `
            )
            .join('')}
        </div>

        <div id="wizard-step-body"></div>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:18px;padding-top:14px;border-top:1px solid var(--border-subtle);">
          <button class="btn" id="wiz-prev" ${cr.step === 1 ? 'disabled' : ''}>← Passo Anterior</button>
          <div style="display:flex;gap:8px;">
            ${
              cr.step < totalSteps
                ? `<button class="btn btn-primary" id="wiz-next">Próximo Passo →</button>`
                : `<button class="btn btn-primary" id="cr-submit">⚡ Gerar Ficha e Abrir Dossiê</button>`
            }
          </div>
        </div>
      </div>
    `;

    container.querySelector('#cr-cancel').onclick = () => setView('library');
    container.querySelectorAll('[data-wiz-step]').forEach((b) => {
      b.onclick = () => {
        cr.step = Number(b.dataset.wizStep);
        renderCreator();
      };
    });
    container.querySelector('#wiz-prev').onclick = () => {
      if (cr.step > 1) {
        cr.step -= 1;
        renderCreator();
      }
    };
    const nextBtn = container.querySelector('#wiz-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        if (cr.step < totalSteps) {
          cr.step += 1;
          renderCreator();
        }
      };
    }

    const stepBody = container.querySelector('#wizard-step-body');

    if (cr.step === 1) {
      stepBody.innerHTML = `
        <div class="wizard-guide-box" style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
          <span><strong>Passo 1 — Conceito & Origem:</strong> Escolha entre todas as <strong>${D.ORIGENS.length} origens</strong> (Livro Básico + Sobrevivendo ao Horror).</span>
          <button class="btn btn-xs btn-accent-outline" id="cr-random-draft">🎲 Gerar Rascunho</button>
        </div>
        <div class="creator-grid">
          <div style="display:grid;gap:10px;">
            <div>
              <label class="field-label">Nome do Personagem *</label>
              <input type="text" id="cr-name" value="${esc(cr.name)}" placeholder="Ex: Joui Jouki" />
            </div>
            <div style="display:grid;grid-template-columns:1fr 110px;gap:8px;">
              <div>
                <label class="field-label">Jogador</label>
                <input type="text" id="cr-player" value="${esc(cr.player)}" placeholder="Seu nome" />
              </div>
              <div>
                <label class="field-label">Idade</label>
                <input type="text" id="cr-age" value="${esc(cr.age)}" placeholder="25" />
              </div>
            </div>
            <div>
              <label class="field-label">Origem (${D.ORIGENS.length} disponíveis)</label>
              <select id="cr-origem">
                ${D.ORIGENS.map((o) => `<option value="${o.id}" ${cr.origemId === o.id ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}
              </select>
            </div>
          </div>

          <div>
            ${
              sb.origem
                ? `<div class="ability-card" style="margin-top:0;">
                     <div class="ability-card-head">
                       <h4>Poder da Origem: ${esc(sb.origem.power)}</h4>
                       <span class="tag tag-accent">${sb.origemSkills.map((s) => esc(skillName(s))).join(' + ') || 'À escolha'}</span>
                     </div>
                     <p>${esc(sb.origem.desc)}</p>
                     ${['cultista_arrependido', 'ferido_por_ritual', 'amnesico', 'operario', 'experimento', 'exorcizado', 'treinado_hell_hunters'].includes(cr.origemId)
                       ? `<div style="margin-top:8px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                            <span class="mono" style="font-size:11.5px;color:var(--accent);">
                              ${cr.origemId === 'cultista_arrependido' ? `Poder: ${cr.cultistaPowerId ? esc(D.PARANORMAL_POWERS.find(p => p.id === cr.cultistaPowerId)?.name || cr.cultistaPowerId) : 'Não escolhido'}` : ''}
                              ${cr.origemId === 'ferido_por_ritual' ? `Elemento: ${esc(D.ELEMENTS[cr.feridoElement || 'sangue']?.name)}${cr.feridoRitualId ? ` · Ritual: ${esc(D.RITUAIS.find(r => r.id === cr.feridoRitualId)?.name || '')}` : ''}` : ''}
                              ${cr.origemId === 'amnesico' ? `Perícias: ${cr.amnesicoSkills.length ? cr.amnesicoSkills.map(skillName).join(', ') : 'Nenhuma escolhida'}` : ''}
                              ${cr.origemId === 'operario' ? `Arma: ${cr.customChoices?.operario ? esc(cr.customChoices.operario) : 'Não escolhida'}` : ''}
                              ${cr.origemId === 'experimento' ? `Perícia +2: ${cr.customChoices?.experimento ? esc(skillName(cr.customChoices.experimento)) : 'Não escolhida'}` : ''}
                              ${cr.origemId === 'exorcizado' ? `Elemento (RD 10): ${cr.customChoices?.exorcizado ? esc(D.ELEMENTS[cr.customChoices.exorcizado]?.name || cr.customChoices.exorcizado) : 'Não escolhido'}` : ''}
                              ${cr.origemId === 'treinado_hell_hunters' ? `Foco: ${cr.customChoices?.treinado_hell_hunters === 'luta_fortitude' ? 'Luta e Fortitude (+PV)' : cr.customChoices?.treinado_hell_hunters === 'pontaria_reflexos' ? 'Pontaria e Reflexos (+PE)' : 'Não escolhido'}` : ''}
                            </span>
                            <button class="btn btn-xs btn-accent-outline" id="cr-origin-choice-btn">⚙ Configurar Escolha</button>
                          </div>`
                       : ''}
                   </div>`
                : ''
            }
          </div>
        </div>
      `;
      stepBody.querySelector('#cr-name').oninput = (e) => (cr.name = e.target.value);
      stepBody.querySelector('#cr-player').oninput = (e) => (cr.player = e.target.value);
      stepBody.querySelector('#cr-age').oninput = (e) => (cr.age = e.target.value);
      function promptCreatorOriginChoice(oid) {
        if (oid === 'cultista_arrependido') {
          openChoiceModal({
            title: 'Traços do Outro Lado — Poder Paranormal Inicial',
            subtitle: 'Cultista Arrependido começa com 1 Poder Paranormal à escolha.',
            options: D.PARANORMAL_POWERS.filter((p) => !p.req && p.id !== 'aprender_ritual').map((p) => ({
              value: p.id, label: p.name, tag: D.ELEMENTS[p.element]?.name || p.element, desc: p.desc
            })),
            maxSelect: 1,
            initial: cr.cultistaPowerId ? [cr.cultistaPowerId] : [],
            onConfirm: (val) => { cr.cultistaPowerId = val; renderCreator(); }
          });
        } else if (oid === 'amnesico') {
          openChoiceModal({
            title: 'Amnésico — 2 Perícias Iniciais',
            subtitle: 'Escolha 2 perícias concedidas pela origem (a critério do mestre).',
            options: D.PERICIAS.map((p) => ({ value: p.id, label: p.name, tag: p.attr })),
            maxSelect: 2,
            initial: cr.amnesicoSkills || [],
            onConfirm: (vals) => { cr.amnesicoSkills = vals; renderCreator(); }
          });
        } else if (oid === 'ferido_por_ritual') {
          openChoiceModal({
            title: 'Ferido por Ritual — Elemento da Mácula',
            subtitle: 'Define a perícia de resistência (Sangue=Fortitude, Morte/Conhecimento=Vontade, Energia=Reflexos) e o ritual de 1º círculo.',
            options: ['sangue', 'morte', 'conhecimento', 'energia'].map((el) => ({
              value: el, label: D.ELEMENTS[el].name, tag: el === 'sangue' ? 'Fortitude' : el === 'energia' ? 'Reflexos' : 'Vontade', desc: D.ELEMENTS[el].motto
            })),
            maxSelect: 1,
            initial: [cr.feridoElement || 'sangue'],
            onConfirm: (el) => {
              cr.feridoElement = el;
              const rOpts = D.RITUAIS.filter((r) => r.circle === 1 && r.element === el);
              if (rOpts.length > 0) {
                openChoiceModal({
                  title: `Mácula Ritualística — Ritual de ${D.ELEMENTS[el].name} (1º Círculo)`,
                  subtitle: 'Escolha o ritual de 1º círculo aprendido gratuitamente (1x/cena sem custo).',
                  options: rOpts.map((r) => ({ value: r.id, label: r.name, tag: `${r.exec} · ${r.range}`, desc: r.desc })),
                  maxSelect: 1,
                  initial: cr.feridoRitualId ? [cr.feridoRitualId] : [],
                  onConfirm: (rid) => { cr.feridoRitualId = rid; renderCreator(); }
                });
              } else {
                renderCreator();
              }
            }
          });
        } else if (oid === 'operario') {
          openChoiceModal({
            title: 'Operário — Ferramenta de Trabalho',
            subtitle: 'Escolha uma arma simples ou tática (+1 ataque, dano e margem de ameaça).',
            options: D.ITEMS_CATALOG.filter((i) => i.type === 'arma' && (i.prof === 'simples' || i.prof === 'tatica')).map((w) => ({
              value: w.name, label: w.name, tag: getProfLabel(w.prof), desc: `${w.dmg || ''} (${w.crit || ''})`
            })),
            maxSelect: 1,
            initial: cr.customChoices?.operario ? [cr.customChoices.operario] : [],
            onConfirm: (val) => { cr.customChoices.operario = val; renderCreator(); }
          });
        } else if (oid === 'experimento') {
          openChoiceModal({
            title: 'Experimento — Mutação (+2 em Perícia)',
            subtitle: 'Escolha uma perícia baseada em FOR, AGI ou VIG para receber +2.',
            options: D.PERICIAS.filter((p) => ['FOR', 'AGI', 'VIG'].includes(p.attr)).map((p) => ({
              value: p.id, label: p.name, tag: p.attr
            })),
            maxSelect: 1,
            initial: cr.customChoices?.experimento ? [cr.customChoices.experimento] : [],
            onConfirm: (val) => { cr.customChoices.experimento = val; renderCreator(); }
          });
        } else if (oid === 'exorcizado') {
          openChoiceModal({
            title: 'Exorcizado — Elemento da Cicatriz (RD 10)',
            subtitle: 'Escolha o elemento ao qual você recebeu Resistência a Dano 10 após sobreviver à possessão.',
            options: ['sangue', 'morte', 'conhecimento', 'energia'].map((el) => ({
              value: el, label: D.ELEMENTS[el].name, tag: 'RD 10', desc: D.ELEMENTS[el].motto
            })),
            maxSelect: 1,
            initial: cr.customChoices?.exorcizado ? [cr.customChoices.exorcizado] : [],
            onConfirm: (val) => { if (!cr.customChoices) cr.customChoices = {}; cr.customChoices.exorcizado = val; renderCreator(); }
          });
        } else if (oid === 'treinado_hell_hunters') {
          openChoiceModal({
            title: 'Treinado pela Hell Hunters — Foco de Treinamento',
            subtitle: 'Escolha o par de perícias e o bônus correspondente de Resistência do Treinamento.',
            options: [
              { value: 'luta_fortitude', label: 'Luta e Fortitude', tag: '+PV', desc: 'Recebe +2 PV no NEX 5% e +1 PV a cada 10% de NEX.' },
              { value: 'pontaria_reflexos', label: 'Pontaria e Reflexos', tag: '+PE', desc: 'Recebe +1 PE no NEX 5% e +1 PE a cada 10% de NEX.' }
            ],
            maxSelect: 1,
            initial: cr.customChoices?.treinado_hell_hunters ? [cr.customChoices.treinado_hell_hunters] : [],
            onConfirm: (val) => { if (!cr.customChoices) cr.customChoices = {}; cr.customChoices.treinado_hell_hunters = val; renderCreator(); }
          });
        }
      }

      const randBtn = stepBody.querySelector('#cr-random-draft');
      if (randBtn) {
        randBtn.onclick = () => {
          const names = ['Arthur Silva', 'Beatriz Costa', 'Caio Mendes', 'Diana Nogueira', 'Eduardo Rocha', 'Fernanda Lima', 'Gabriel Teixeira', 'Helena Duarte'];
          const origs = D.ORIGENS.filter((o) => !['amnesico', 'treinado_hell_hunters', 'ferido_por_ritual', 'cultista_arrependido'].includes(o.id));
          cr.name = names[Math.floor(Math.random() * names.length)];
          cr.age = String(20 + Math.floor(Math.random() * 18));
          cr.origemId = origs[Math.floor(Math.random() * origs.length)].id;
          if (cr.classId === 'sobrevivente' || cr.classId === 'mundano') {
            cr.classId = ['combatente', 'especialista', 'ocultista'][Math.floor(Math.random() * 3)];
            if (cr.nex === 0) cr.nex = 5;
          }
          const pool = cr.classId === 'mundano' || cr.classId === 'sobrevivente' ? 3 : 4;
          const keys = ['agi', 'for', 'int', 'pre', 'vig'];
          cr.attrs = { agi: 1, for: 1, int: 1, pre: 1, vig: 1 };
          let left = pool;
          while (left > 0) {
            const k = keys[Math.floor(Math.random() * keys.length)];
            if (cr.attrs[k] < 3) { cr.attrs[k] += 1; left -= 1; }
          }
          const sbNow = getCreatorSkillBreakdown(cr);
          const avail = D.PERICIAS.map((p) => p.id).filter((id) => !sbNow.grantedSet.has(id));
          avail.sort(() => Math.random() - 0.5);
          cr.selectedSkills = avail.slice(0, sbNow.freeLimit);
          if (cr.classId === 'ocultista' && cr.selectedRituals.length === 0) {
            const c1 = D.RITUAIS.filter((r) => r.circle === 1).sort(() => Math.random() - 0.5);
            cr.selectedRituals = c1.slice(0, 3).map((r) => r.id);
          }
          toast('Rascunho aleatório preenchido!');
          renderCreator();
        };
      }

      stepBody.querySelector('#cr-origem').onchange = (e) => {
        cr.origemId = e.target.value;
        renderCreator();
        promptCreatorOriginChoice(cr.origemId);
      };
      const origChoiceBtn = stepBody.querySelector('#cr-origin-choice-btn');
      if (origChoiceBtn) origChoiceBtn.onclick = () => promptCreatorOriginChoice(cr.origemId);
    } else if (cr.step === 2) {
      stepBody.innerHTML = `
        <div class="wizard-guide-box">
          <strong>Passo 2 — Atributos:</strong> Todos começam com <strong>1</strong>. Você recebe <strong>+${maxPool} pontos</strong> (${
        isLowPool ? '3 para Sobrevivente/Mundano NEX 0%' : '4 para Agentes NEX 5%+'
      }) até o máx. inicial de <strong>3</strong> (pode reduzir 1 atributo para 0 para ganhar +1 ponto).
        </div>
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
          <span class="muted">Ajuste os pontos ou altere a classe no Passo 3.</span>
          <span class="tag ${pointsLeft === 0 ? 'tag-accent' : pointsLeft < 0 ? 'tag-danger' : 'tag-warn'}">
            Pontos Restantes: ${pointsLeft}
          </span>
        </div>
        <div class="attr-creator-grid">
          ${['agi', 'for', 'int', 'pre', 'vig']
            .map(
              (k) => `
            <div class="attr-box">
              <span class="attr-code">${k.toUpperCase()}</span>
              <span class="attr-val">${cr.attrs[k]}</span>
              <div class="attr-controls">
                <button class="btn btn-xs" data-cr-attr-dec="${k}">-</button>
                <button class="btn btn-xs" data-cr-attr-inc="${k}">+</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      `;
      stepBody.querySelectorAll('[data-cr-attr-inc]').forEach((btn) => {
        btn.onclick = () => {
          const k = btn.dataset.crAttrInc;
          if (cr.attrs[k] < 3 && pointsLeft > 0) {
            cr.attrs[k] += 1;
            renderCreator();
          }
        };
      });
      stepBody.querySelectorAll('[data-cr-attr-dec]').forEach((btn) => {
        btn.onclick = () => {
          const k = btn.dataset.crAttrDec;
          const zerosCount = Object.values(cr.attrs).filter((v) => v === 0).length;
          const minAllowed = cr.attrs[k] === 1 && zerosCount >= 1 ? 1 : 0;
          if (cr.attrs[k] > minAllowed) {
            cr.attrs[k] -= 1;
            renderCreator();
          }
        };
      });
    } else if (cr.step === 3) {
      stepBody.innerHTML = `
        <div class="wizard-guide-box">
          <strong>Passo 3 — Classe, NEX/Estágio & Perícias:</strong> Escolha <strong>Sobrevivente</strong> (Estágios 1–5, pode evoluir para Combatente/Especialista/Ocultista a qualquer momento via Treinamento Especial!), <strong>Mundano (NEX 0%)</strong> ou uma das 3 classes de agente.
        </div>

        <div class="upgrade-cards-grid" style="margin-bottom:16px;">
          ${Object.values(D.CLASSES)
            .map((c) => {
              const selected = cr.classId === c.id;
              return `
                <div class="upgrade-choice-card ${selected ? 'selected' : ''}" data-pick-class="${c.id}">
                  <div style="display:flex;justify-content:space-between;align-items:center;">
                    <strong>${esc(c.name)}</strong>
                    <span class="tag">${c.id === 'sobrevivente' ? 'Estágios 1-5' : c.id === 'mundano' ? 'NEX 0%' : 'NEX 5%+'}</span>
                  </div>
                  <div class="mono muted" style="font-size:11px;">
                    PV ${c.pvBase}+VIG · PE ${c.peBase}+PRE · SAN ${c.sanBase}
                  </div>
                  <div style="font-size:11.5px;color:var(--text-secondary);">
                    <strong>${esc(c.baseAbility.name)}:</strong> ${esc(c.baseAbility.desc)}
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>

        <div class="creator-grid">
          <div class="panel" style="background:var(--bg-card);">
            <h4 style="margin-top:0;">${cr.classId === 'sobrevivente' ? 'Estágio Inicial' : 'NEX & Perícias Obrigatórias'}</h4>
            ${
              cr.classId === 'sobrevivente'
                ? `<div style="margin-bottom:12px;">
                     <label class="field-label">Estágio Inicial</label>
                     <select id="cr-stage">
                       ${[1, 2, 3, 4, 5].map((st) => `<option value="${st}" ${cr.stage === st ? 'selected' : ''}>Estágio ${st} (NEX 0%)</option>`).join('')}
                     </select>
                   </div>`
                : `<div style="margin-bottom:12px;">
                     <label class="field-label">NEX Inicial</label>
                     <select id="cr-nex" ${cr.classId === 'mundano' ? 'disabled' : ''}>
                       ${D.NEX_STEPS.filter((n) => (cr.classId === 'mundano' ? n === 0 : n >= 5))
                         .map((n) => `<option value="${n}" ${cr.nex === n ? 'selected' : ''}>NEX ${n}%</option>`)
                         .join('')}
                     </select>
                     ${cr.nex >= 10 && sb.cls.tracks?.length ? `
                       <label class="field-label" style="margin-top:8px;">Trilha (NEX 10%+)</label>
                       <select id="cr-track">
                         <option value="">-- Escolher Trilha --</option>
                         ${sb.cls.tracks.map((t) => `<option value="${t.id}" ${cr.trackId === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}
                       </select>
                     ` : ''}
                     ${['monstruoso', 'monstruoso_es', 'monstruoso_oc'].includes(cr.trackId) ? `
                       <label class="field-label" style="margin-top:8px;">Elemento do Monstruoso</label>
                       <select id="cr-mon-el">
                         ${['sangue', 'morte', 'conhecimento', 'energia'].map((el) => `<option value="${el}" ${cr.monstruosoElement === el ? 'selected' : ''}>${esc(D.ELEMENTS[el].name)}</option>`).join('')}
                       </select>
                     ` : ''}
                     ${cr.nex >= 50 && !['monstruoso', 'monstruoso_es', 'monstruoso_oc'].includes(cr.trackId) ? `
                       <label class="field-label" style="margin-top:8px;">Afinidade Elemental (NEX 50%+)</label>
                       <select id="cr-affinity">
                         <option value="none" ${cr.affinity === 'none' ? 'selected' : ''}>Nenhuma / Escolher depois</option>
                         ${['conhecimento', 'energia', 'morte', 'sangue'].map((el) => `<option value="${el}" ${cr.affinity === el ? 'selected' : ''}>${esc(D.ELEMENTS[el].name)}</option>`).join('')}
                       </select>
                     ` : ''}
                   </div>`
            }

            <div class="ability-card">
              <div class="ability-card-head">
                <h4>Origem (${esc(sb.origem?.name || '')})</h4>
                <span class="tag">${sb.origemSkills.map((s) => esc(skillName(s))).join(' + ')}</span>
              </div>
              <p>Concedidas automaticamente.</p>
            </div>

            ${
              cr.classId === 'combatente'
                ? `<div class="ability-card">
                     <h4 style="margin-bottom:8px;">Perícias Obrigatórias de Combatente</h4>
                     <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
                       <div>
                         <label class="field-label">Combate</label>
                         <select id="cr-fix-combat">
                           <option value="luta" ${cr.fixedChoices.combat === 'luta' ? 'selected' : ''}>Luta</option>
                           <option value="pontaria" ${cr.fixedChoices.combat === 'pontaria' ? 'selected' : ''}>Pontaria</option>
                         </select>
                       </div>
                       <div>
                         <label class="field-label">Resistência</label>
                         <select id="cr-fix-resist">
                           <option value="fortitude" ${cr.fixedChoices.resist === 'fortitude' ? 'selected' : ''}>Fortitude</option>
                           <option value="reflexos" ${cr.fixedChoices.resist === 'reflexos' ? 'selected' : ''}>Reflexos</option>
                         </select>
                       </div>
                     </div>
                   </div>`
                : cr.classId === 'ocultista'
                  ? `<div class="ability-card">
                       <div class="ability-card-head">
                         <h4>Perícias Obrigatórias de Ocultista</h4>
                         <span class="tag tag-accent">Ocultismo + Vontade</span>
                       </div>
                       <p>Aplicadas automaticamente.</p>
                     </div>`
                  : ''
            }
            ${sb.duplicateBonus > 0 ? `<div class="tag tag-accent">+${sb.duplicateBonus} perícia livre extra por sobreposição!</div>` : ''}
          </div>

          <div class="panel" style="background:var(--bg-card);">
            <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
              <h4 style="margin:0;">Perícias Livres (${sb.cls.baseSkillsCount} da classe + ${Math.max(0, cr.attrs.int)} INT${sb.duplicateBonus ? ` + ${sb.duplicateBonus}` : ''})</h4>
              <span class="tag ${cr.selectedSkills.length === sb.freeLimit ? 'tag-accent' : 'tag-warn'}">
                ${cr.selectedSkills.length} / ${sb.freeLimit}
              </span>
            </div>
            <div style="max-height:260px;overflow-y:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(145px,1fr));gap:6px;padding:2px;">
              ${D.PERICIAS.map((p) => {
                const locked = sb.grantedSet.has(p.id);
                const checked = locked || cr.selectedSkills.includes(p.id);
                return `
                  <label style="display:flex;align-items:center;gap:6px;background:var(--bg-panel);padding:6px 8px;border-radius:6px;border:1px solid ${checked ? 'var(--accent)' : 'var(--border-subtle)'};cursor:${locked ? 'default' : 'pointer'};font-size:12px;">
                    <input type="checkbox" data-cr-skill="${p.id}" ${checked ? 'checked' : ''} ${locked ? 'disabled' : ''} style="width:auto;" />
                    <span>${esc(p.name)}${locked ? ' ★' : ''}</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        </div>
      `;

      function openCreatorBonusAttrModal() {
        const modal = document.getElementById('modal-confirm');
        const body = document.getElementById('modal-confirm-body');
        modal.querySelector('.modal-dialog').style.maxWidth = '540px';
        function draw() {
          const sum = Object.values(cr.attrs).reduce((a, b) => a + b, 0);
          const rem = 5 + 4 - sum;
          body.innerHTML = `
            <div class="modal-header">
              <div>
                <h2 style="margin:0;font-size:17px;">⚡ Ponto de Atributo Adicional (${esc(D.CLASSES[cr.classId]?.name)})</h2>
                <div class="muted" style="font-size:12px;margin-top:4px;">Classes de Agente recebem 4 pontos iniciais (até máx. 3 por atributo). Distribua o ponto extra sem voltar ao Passo 2:</div>
              </div>
              <button class="btn btn-sm" id="cab-close">✕</button>
            </div>
            <div style="display:flex;justify-content:flex-end;margin-bottom:10px;">
              <span class="tag ${rem === 0 ? 'tag-accent' : 'tag-warn'}">Pontos Restantes: ${rem}</span>
            </div>
            <div class="attr-creator-grid" style="margin-bottom:16px;">
              ${['agi', 'for', 'int', 'pre', 'vig'].map((k) => `
                <div class="attr-box">
                  <span class="attr-code">${k.toUpperCase()}</span>
                  <span class="attr-val">${cr.attrs[k]}</span>
                  <div class="attr-controls">
                    <button class="btn btn-xs" data-cab-dec="${k}">-</button>
                    <button class="btn btn-xs" data-cab-inc="${k}">+</button>
                  </div>
                </div>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:flex-end;">
              <button class="btn btn-primary" id="cab-done">Confirmar Atributos</button>
            </div>
          `;
          const closeCab = () => {
            modal.classList.remove('open');
            modal.querySelector('.modal-dialog').style.maxWidth = '440px';
            renderCreator();
          };
          body.querySelector('#cab-close').onclick = closeCab;
          body.querySelector('#cab-done').onclick = closeCab;
          body.querySelectorAll('[data-cab-inc]').forEach((b) => {
            b.onclick = () => {
              const k = b.dataset.cabInc;
              if (cr.attrs[k] < 3 && rem > 0) { cr.attrs[k] += 1; draw(); }
            };
          });
          body.querySelectorAll('[data-cab-dec]').forEach((b) => {
            b.onclick = () => {
              const k = b.dataset.cabDec;
              const zeros = Object.values(cr.attrs).filter((v) => v === 0).length;
              const minA = cr.attrs[k] === 1 && zeros >= 1 ? 1 : 0;
              if (cr.attrs[k] > minA) { cr.attrs[k] -= 1; draw(); }
            };
          });
        }
        draw();
        modal.classList.add('open');
      }

      stepBody.querySelectorAll('[data-pick-class]').forEach((card) => {
        card.onclick = () => {
          const prevCls = cr.classId;
          cr.classId = card.dataset.pickClass;
          if (cr.classId === 'mundano' || cr.classId === 'sobrevivente') {
            cr.nex = 0;
            let excess = Object.values(cr.attrs).reduce((a, b) => a + b, 0) - 8;
            for (const k of ['vig', 'pre', 'int', 'for', 'agi']) {
              while (excess > 0 && cr.attrs[k] > 1) {
                cr.attrs[k] -= 1;
                excess -= 1;
              }
            }
            renderCreator();
          } else {
            if (cr.nex === 0) cr.nex = 5;
            const rem = 5 + 4 - Object.values(cr.attrs).reduce((a, b) => a + b, 0);
            renderCreator();
            if (rem > 0 && (prevCls === 'sobrevivente' || prevCls === 'mundano' || prevCls !== cr.classId)) {
              openCreatorBonusAttrModal();
            }
          }
        };
      });

      const stSel = stepBody.querySelector('#cr-stage');
      if (stSel) stSel.onchange = (e) => { cr.stage = Number(e.target.value); renderCreator(); };
      const nexSel = stepBody.querySelector('#cr-nex');
      if (nexSel) nexSel.onchange = (e) => { cr.nex = Number(e.target.value); renderCreator(); };
      const trSel = stepBody.querySelector('#cr-track');
      if (trSel) trSel.onchange = (e) => { cr.trackId = e.target.value; renderCreator(); };
      const monElSel = stepBody.querySelector('#cr-mon-el');
      if (monElSel) monElSel.onchange = (e) => { cr.monstruosoElement = e.target.value; renderCreator(); };
      const affSel = stepBody.querySelector('#cr-affinity');
      if (affSel) affSel.onchange = (e) => { cr.affinity = e.target.value; };

      const fc = stepBody.querySelector('#cr-fix-combat');
      if (fc) fc.onchange = (e) => { cr.fixedChoices.combat = e.target.value; renderCreator(); };
      const fr = stepBody.querySelector('#cr-fix-resist');
      if (fr) fr.onchange = (e) => { cr.fixedChoices.resist = e.target.value; renderCreator(); };

      stepBody.querySelectorAll('[data-cr-skill]').forEach((chk) => {
        chk.onchange = () => {
          const sid = chk.dataset.crSkill;
          if (chk.checked) {
            if (cr.selectedSkills.length >= sb.freeLimit) {
              chk.checked = false;
              toast(`Limite de ${sb.freeLimit} perícias livres atingido.`);
              return;
            }
            cr.selectedSkills.push(sid);
          } else {
            cr.selectedSkills = cr.selectedSkills.filter((x) => x !== sid);
          }
          renderCreator();
        };
      });
    } else if (hasLevelStep && cr.step === 4) {
      const maxAttrUps = [20, 50, 80, 95].filter((n) => n <= cr.nex).length;
      const usedAttrUps = Object.values(cr.bonusAttrs || {}).reduce((a, b) => a + b, 0);
      const maxPowerPicks = [15, 30, 45, 60, 75, 90].filter((n) => n <= cr.nex).length;
      const usedPowerPicks = (cr.creatorClassPowers || []).length + (cr.creatorGeneralPowers || []).length + (cr.creatorParanormalPowers || []).length;

      const totalInt = (cr.attrs.int || 0) + (cr.bonusAttrs?.int || 0);
      const grauLimit = (sb.cls.grauTreinamentoBase || 2) + Math.max(0, totalInt);
      const allTrained = [...new Set([...sb.grantedSet, ...(cr.selectedSkills || [])])];
      if (!cr.veteranSkills) cr.veteranSkills = [];
      if (!cr.expertSkills) cr.expertSkills = [];
      cr.veteranSkills = cr.veteranSkills.filter((s) => allTrained.includes(s)).slice(0, grauLimit);
      cr.expertSkills = cr.expertSkills.filter((s) => allTrained.includes(s)).slice(0, grauLimit);

      const otherTracks = (sb.cls.tracks || []).filter((t) => t.id !== cr.trackId && t.abilities && t.abilities['10']);

      stepBody.innerHTML = `
        <div class="wizard-guide-box">
          <strong>Passo 4 — Escolhas de Nível (NEX ${cr.nex}%):</strong> Como este agente começa acima de NEX 5%, faça aqui os aumentos de atributo, poderes, grau de treinamento e versatilidade acumulados.
        </div>

        <div class="creator-grid">
          <div style="display:flex;flex-direction:column;gap:14px;">
            ${maxAttrUps > 0 ? `
              <div class="panel" style="background:var(--bg-card);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <h4 style="margin:0;">📈 Aumentos de Atributo (NEX 20/50/80/95%)</h4>
                  <span class="tag ${usedAttrUps === maxAttrUps ? 'tag-accent' : 'tag-warn'}">${usedAttrUps} / ${maxAttrUps}</span>
                </div>
                <div class="pentagram-attrs">
                  ${['agi', 'for', 'int', 'pre', 'vig'].map((k) => {
                    const baseV = cr.attrs[k] ?? 1;
                    const bonV = cr.bonusAttrs?.[k] || 0;
                    const totV = baseV + bonV;
                    return `
                      <div class="attr-card-sheet">
                        <span class="code">${k.toUpperCase()}</span>
                        <span class="val" style="font-size:18px;cursor:default;">${totV}</span>
                        <div class="attr-controls">
                          <button class="btn btn-xs" data-lvl-attr="${k}" data-d="-1" ${bonV <= 0 ? 'disabled' : ''}>-</button>
                          <button class="btn btn-xs" data-lvl-attr="${k}" data-d="1" ${usedAttrUps >= maxAttrUps || totV >= 5 ? 'disabled' : ''}>+</button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : `<div class="panel" style="background:var(--bg-card);"><p class="muted" style="margin:0;font-size:12.5px;">Aumentos de atributo começam em NEX 20%.</p></div>`}

            ${cr.nex >= 35 ? `
              <div class="panel" style="background:var(--bg-card);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <h4 style="margin:0;">🎓 Grau de Treinamento — Veterano (+10)</h4>
                  <span class="tag ${cr.veteranSkills.length === grauLimit ? 'tag-accent' : 'tag-warn'}">${cr.veteranSkills.length} / ${grauLimit}</span>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;max-height:140px;overflow-y:auto;">
                  ${allTrained.map((sid) => {
                    const active = cr.veteranSkills.includes(sid);
                    return `<button class="filter-pill ${active ? 'active' : ''}" data-lvl-vet="${sid}">${esc(skillName(sid))}</button>`;
                  }).join('')}
                </div>
                ${cr.nex >= 70 ? `
                  <div style="display:flex;justify-content:space-between;align-items:center;margin:12px 0 8px;">
                    <h4 style="margin:0;">🏆 Grau de Treinamento — Expert (+15)</h4>
                    <span class="tag ${cr.expertSkills.length === grauLimit ? 'tag-accent' : 'tag-warn'}">${cr.expertSkills.length} / ${grauLimit}</span>
                  </div>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;max-height:140px;overflow-y:auto;">
                    ${allTrained.map((sid) => {
                      const active = cr.expertSkills.includes(sid);
                      return `<button class="filter-pill ${active ? 'active' : ''}" data-lvl-exp="${sid}">${esc(skillName(sid))}</button>`;
                    }).join('')}
                  </div>
                ` : ''}
              </div>
            ` : ''}
          </div>

          <div style="display:flex;flex-direction:column;gap:14px;">
            ${maxPowerPicks > 0 ? `
              <div class="panel" style="background:var(--bg-card);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <h4 style="margin:0;">⚔ Poderes de Marco (15/30/45/60/75/90%)</h4>
                  <span class="tag ${usedPowerPicks === maxPowerPicks ? 'tag-accent' : 'tag-warn'}">${usedPowerPicks} / ${maxPowerPicks}</span>
                </div>
                <div style="display:grid;gap:8px;margin-bottom:10px;">
                  <div style="display:flex;gap:6px;">
                    <select id="lvl-cp-sel" style="flex:1;">
                      <option value="">-- Poder de ${esc(sb.cls.name)} --</option>
                      ${(sb.cls.powers || []).map((pw) => `<option value="${pw.id}">${esc(pw.name)}</option>`).join('')}
                    </select>
                    <button class="btn btn-xs btn-primary" id="lvl-cp-add">+ Classe</button>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <select id="lvl-gp-sel" style="flex:1;">
                      <option value="">-- Poder Geral --</option>
                      ${(D.GENERAL_POWERS || []).map((gp) => `<option value="${gp.id}">${esc(gp.name)}</option>`).join('')}
                    </select>
                    <button class="btn btn-xs btn-primary" id="lvl-gp-add">+ Geral</button>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <select id="lvl-pp-sel" style="flex:1;">
                      <option value="">-- Poder Paranormal (Transcender) --</option>
                      ${D.PARANORMAL_POWERS.map((pp) => `<option value="${pp.id}">${esc(pp.name)} (${esc(pp.element)})</option>`).join('')}
                    </select>
                    <button class="btn btn-xs btn-primary" id="lvl-pp-add" style="background:#a855f7;border-color:#a855f7;">+ Paranormal</button>
                  </div>
                  <div id="lvl-pw-preview" class="muted" style="font-size:11.5px;"></div>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${(cr.creatorClassPowers || []).map((pid, idx) => `<span class="tag tag-accent">${esc((sb.cls.powers || []).find((x) => x.id === pid)?.name || pid)} <button class="btn btn-xs" style="padding:0 4px;margin-left:3px;" data-lvl-rem="cp:${idx}">✕</button></span>`).join('')}
                  ${(cr.creatorGeneralPowers || []).map((pid, idx) => `<span class="tag">${esc((D.GENERAL_POWERS || []).find((x) => x.id === pid)?.name || pid)} <button class="btn btn-xs" style="padding:0 4px;margin-left:3px;" data-lvl-rem="gp:${idx}">✕</button></span>`).join('')}
                  ${(cr.creatorParanormalPowers || []).map((pid, idx) => `<span class="tag" style="border-color:#a855f7;color:#c084fc;">✦ ${esc(D.PARANORMAL_POWERS.find((x) => x.id === pid)?.name || pid)} <button class="btn btn-xs" style="padding:0 4px;margin-left:3px;" data-lvl-rem="pp:${idx}">✕</button></span>`).join('')}
                </div>
              </div>
            ` : `<div class="panel" style="background:var(--bg-card);"><p class="muted" style="margin:0;font-size:12.5px;">Poderes de marco começam em NEX 15%.</p></div>`}

            ${cr.nex >= 50 ? `
              <div class="panel" style="background:var(--bg-card);">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                  <h4 style="margin:0;">✦ Versatilidade (NEX 50%)</h4>
                  <span class="tag tag-accent">${cr.versatility ? esc(cr.versatility.abilityName) : 'Opcional'}</span>
                </div>
                <div style="display:grid;gap:8px;">
                  <div style="display:flex;gap:6px;">
                    <select id="lvl-vers-cp" style="flex:1;">
                      <option value="">-- Poder de Classe --</option>
                      ${(sb.cls.powers || []).map((pw) => `<option value="${pw.id}">${esc(pw.name)}</option>`).join('')}
                    </select>
                    <button class="btn btn-xs btn-primary" id="lvl-vers-cp-btn">Escolher</button>
                  </div>
                  <div style="display:flex;gap:6px;">
                    <select id="lvl-vers-tr" style="flex:1;">
                      <option value="">-- Poder de Outra Trilha (10%) --</option>
                      ${otherTracks.map((t) => `<option value="${t.id}" ${cr.versatility?.trackId === t.id ? 'selected' : ''}>${esc(t.name)} — ${esc(t.abilities['10'].name)}</option>`).join('')}
                    </select>
                    <button class="btn btn-xs btn-primary" id="lvl-vers-tr-btn">Escolher</button>
                  </div>
                </div>
              </div>
            ` : ''}
          </div>
        </div>
      `;

      stepBody.querySelectorAll('[data-lvl-attr]').forEach((b) => {
        b.onclick = () => {
          const k = b.dataset.lvlAttr;
          const dVal = Number(b.dataset.d);
          if (!cr.bonusAttrs) cr.bonusAttrs = { agi: 0, for: 0, int: 0, pre: 0, vig: 0 };
          cr.bonusAttrs[k] = Math.max(0, (cr.bonusAttrs[k] || 0) + dVal);
          renderCreator();
        };
      });

      stepBody.querySelectorAll('[data-lvl-vet]').forEach((b) => {
        b.onclick = () => {
          const sid = b.dataset.lvlVet;
          if (cr.veteranSkills.includes(sid)) cr.veteranSkills = cr.veteranSkills.filter((x) => x !== sid);
          else if (cr.veteranSkills.length < grauLimit) cr.veteranSkills.push(sid);
          else return toast(`Limite de ${grauLimit} perícias para Veterano.`);
          renderCreator();
        };
      });

      stepBody.querySelectorAll('[data-lvl-exp]').forEach((b) => {
        b.onclick = () => {
          const sid = b.dataset.lvlExp;
          if (cr.expertSkills.includes(sid)) cr.expertSkills = cr.expertSkills.filter((x) => x !== sid);
          else if (cr.expertSkills.length < grauLimit) cr.expertSkills.push(sid);
          else return toast(`Limite de ${grauLimit} perícias para Expert.`);
          renderCreator();
        };
      });

      const prevBox = stepBody.querySelector('#lvl-pw-preview');
      const cpS = stepBody.querySelector('#lvl-cp-sel');
      const gpS = stepBody.querySelector('#lvl-gp-sel');
      const ppS = stepBody.querySelector('#lvl-pp-sel');
      if (cpS && prevBox) cpS.onchange = () => { const p = (sb.cls.powers || []).find((x) => x.id === cpS.value); prevBox.textContent = p ? p.desc : ''; };
      if (gpS && prevBox) gpS.onchange = () => { const p = (D.GENERAL_POWERS || []).find((x) => x.id === gpS.value); prevBox.textContent = p ? p.desc : ''; };
      if (ppS && prevBox) ppS.onchange = () => { const p = D.PARANORMAL_POWERS.find((x) => x.id === ppS.value); prevBox.textContent = p ? p.desc : ''; };

      const addLvlPw = (kind, selEl) => {
        const val = selEl?.value;
        if (!val) return toast('Selecione um poder.');
        if (usedPowerPicks >= maxPowerPicks) return toast(`Limite de ${maxPowerPicks} poderes atingido.`);
        if (kind === 'cp') cr.creatorClassPowers.push(val);
        else if (kind === 'gp') cr.creatorGeneralPowers.push(val);
        else cr.creatorParanormalPowers.push(val);
        renderCreator();
      };
      const cpAdd = stepBody.querySelector('#lvl-cp-add');
      if (cpAdd) cpAdd.onclick = () => addLvlPw('cp', cpS);
      const gpAdd = stepBody.querySelector('#lvl-gp-add');
      if (gpAdd) gpAdd.onclick = () => addLvlPw('gp', gpS);
      const ppAdd = stepBody.querySelector('#lvl-pp-add');
      if (ppAdd) ppAdd.onclick = () => addLvlPw('pp', ppS);

      stepBody.querySelectorAll('[data-lvl-rem]').forEach((b) => {
        b.onclick = () => {
          const [k, idxStr] = b.dataset.lvlRem.split(':');
          const idx = Number(idxStr);
          if (k === 'cp') cr.creatorClassPowers.splice(idx, 1);
          else if (k === 'gp') cr.creatorGeneralPowers.splice(idx, 1);
          else cr.creatorParanormalPowers.splice(idx, 1);
          renderCreator();
        };
      });

      const vCpBtn = stepBody.querySelector('#lvl-vers-cp-btn');
      if (vCpBtn) {
        vCpBtn.onclick = () => {
          const pid = stepBody.querySelector('#lvl-vers-cp')?.value;
          const pw = (sb.cls.powers || []).find((x) => x.id === pid);
          if (!pw) return toast('Selecione um poder de classe.');
          cr.versatility = { type: 'class_power', id: pid, abilityName: pw.name, abilityDesc: pw.desc };
          toast(`Versatilidade: ${pw.name}`);
          renderCreator();
        };
      }
      const vTrBtn = stepBody.querySelector('#lvl-vers-tr-btn');
      if (vTrBtn) {
        vTrBtn.onclick = () => {
          const tid = stepBody.querySelector('#lvl-vers-tr')?.value;
          const tr = (sb.cls.tracks || []).find((x) => x.id === tid);
          if (!tr || !tr.abilities?.['10']) return toast('Selecione uma trilha.');
          cr.versatility = { type: 'track_power', trackId: tr.id, trackName: tr.name, abilityName: tr.abilities['10'].name, abilityDesc: tr.abilities['10'].desc };
          toast(`Versatilidade: ${tr.abilities['10'].name}`);
          renderCreator();
        };
      }
    } else if (cr.step === totalSteps) {
      const circle1Rituals = D.RITUAIS.filter((r) => r.circle === 1);
      const isOcultista = cr.classId === 'ocultista';
      const hasAmaldicoarArma = cr.selectedRituals.includes('amaldiçoar_arma');

      stepBody.innerHTML = `
        <div class="wizard-guide-box">
          <strong>Passo 4 — Regra de Pontos de Determinação (PD), Rituais & Revisão:</strong> Escolha se a mesa usa o sistema padrão (<strong>PE + Sanidade</strong>) ou a regra alternativa de <em>Sobrevivendo ao Horror</em> (<strong>Pontos de Determinação — PD</strong>).
        </div>

        <div class="creator-grid">
          <div class="panel" style="background:var(--bg-card);">
            <h4 style="margin-top:0;">Resumo do Personagem</h4>
            <div style="display:grid;gap:6px;font-size:13px;">
              <div><strong>Nome:</strong> ${esc(cr.name.trim() || 'Agente Sem Nome')}</div>
              <div><strong>Classe:</strong> ${esc(sb.cls.name)} · ${cr.classId === 'sobrevivente' ? `Estágio ${cr.stage} (NEX 0%)` : `NEX ${cr.nex}%`}</div>
              <div><strong>Origem:</strong> ${esc(sb.origem?.name || '')}</div>
              <div><strong>Atributos:</strong> AGI ${cr.attrs.agi} · FOR ${cr.attrs.for} · INT ${cr.attrs.int} · PRE ${cr.attrs.pre} · VIG ${cr.attrs.vig}</div>
              <div><strong>Perícias Treinadas:</strong> ${[...sb.grantedSet, ...cr.selectedSkills].map((s) => esc(skillName(s))).join(', ')}</div>
            </div>

            <div style="margin-top:12px;display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div>
                <label class="field-label">Sistema de Energia/Mente</label>
                <select id="cr-use-pd">
                  <option value="0" ${!cr.usePD ? 'selected' : ''}>Padrão (PE + Sanidade)</option>
                  <option value="1" ${cr.usePD ? 'selected' : ''}>Jogando sem Sanidade (PD)</option>
                </select>
              </div>
              <div>
                <label class="field-label">Patente Inicial</label>
                <select id="cr-patente">
                  ${D.PATENTES.map((p) => `<option value="${p.id}" ${cr.patenteId === p.id ? 'selected' : ''}>${esc(p.name)}</option>`).join('')}
                </select>
              </div>
              <div>
                <label class="field-label">Contagem de Munição (OPRPG p. 62)</label>
                <select id="cr-use-ammo">
                  <option value="0" ${!cr.useAmmoCount ? 'selected' : ''}>Padrão (Duração por Cena)</option>
                  <option value="1" ${cr.useAmmoCount ? 'selected' : ''}>Contagem de Munição (Balas)</option>
                </select>
              </div>
              <div>
                <label class="field-label">Progressão (SAH p. 98)</label>
                <select id="cr-sep-nex">
                  <option value="0" ${!cr.separateLevelNex ? 'selected' : ''}>Padrão (NEX Unificado)</option>
                  <option value="1" ${cr.separateLevelNex ? 'selected' : ''}>Separar Nível e NEX</option>
                </select>
              </div>
            </div>
          </div>

          ${
            isOcultista
              ? `<div class="panel" style="background:var(--bg-card);">
                   <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
                     <h4 style="margin:0;">Rituais Iniciais (1º Círculo)</h4>
                     <span class="tag ${cr.selectedRituals.length === 3 ? 'tag-accent' : 'tag-warn'}">${cr.selectedRituals.length} / 3</span>
                   </div>
                   ${
                     hasAmaldicoarArma
                       ? `<div style="margin-bottom:10px;padding:8px;background:var(--bg-panel);border:1px solid var(--accent);border-radius:6px;">
                            <label class="field-label">Elemento de "Amaldiçoar Arma"</label>
                            <select id="cr-amald-el">
                              ${['conhecimento', 'energia', 'morte', 'sangue']
                                .map((el) => `<option value="${el}" ${cr.amaldicoarElement === el ? 'selected' : ''}>${esc(D.ELEMENTS[el].name)}</option>`)
                                .join('')}
                            </select>
                          </div>`
                       : ''
                   }
                   <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px;align-items:center;">
                     <input type="text" id="cr-rit-search" placeholder="Buscar ritual de 1º círculo..." value="${esc(cr.ritSearch || '')}" style="flex:1;min-width:160px;padding:6px 10px;font-size:12.5px;" />
                     <div style="display:flex;gap:4px;flex-wrap:wrap;">
                       ${['all', 'conhecimento', 'energia', 'morte', 'sangue', 'medo'].map((el) => `<button type="button" class="filter-pill ${(cr.ritElFilter || 'all') === el ? 'active' : ''}" data-cr-rit-el="${el}">${el === 'all' ? 'Todos' : esc(D.ELEMENTS[el].name)}</button>`).join('')}
                     </div>
                   </div>
                   <div class="ritual-picker-grid" id="cr-rit-grid" style="max-height:270px;">
                     ${circle1Rituals
                       .filter((r) => {
                         const mE = (cr.ritElFilter || 'all') === 'all' || r.element === cr.ritElFilter || r.element === 'variavel';
                         const q = (cr.ritSearch || '').trim().toLowerCase();
                         const mQ = !q || r.name.toLowerCase().includes(q) || (r.desc || '').toLowerCase().includes(q);
                         return mE && mQ;
                       })
                       .map((r) => {
                         const checked = cr.selectedRituals.includes(r.id);
                         const elObj = D.ELEMENTS[r.element] || { name: 'Variável', color: 'var(--accent)' };
                         return `
                           <button type="button" class="ritual-pick-card ${checked ? 'selected' : ''}" style="--el-color:${elObj.color};" data-cr-ritual-card="${r.id}">
                             <div class="ritual-pick-head">
                               <strong>${checked ? '✓ ' : ''}${esc(r.name)}</strong>
                               <span class="tag" style="color:${elObj.color};border-color:${elObj.color};font-size:10px;">${esc(elObj.name)}</span>
                             </div>
                             <div class="mono muted" style="font-size:10.5px;text-align:left;">${esc(r.exec)} · ${esc(r.range)}</div>
                             <div class="muted" style="font-size:11.5px;text-align:left;">${esc((r.desc || '').slice(0, 95))}${(r.desc || '').length > 95 ? '…' : ''}</div>
                           </button>
                         `;
                       })
                       .join('')}
                   </div>
                 </div>`
              : `<div class="panel" style="background:var(--bg-card);display:flex;align-items:center;justify-content:center;text-align:center;">
                   <div>
                     <h4 style="margin-top:0;">Pronto para Operação</h4>
                     <p class="muted" style="font-size:12.5px;">${
                       cr.classId === 'sobrevivente'
                         ? 'Você pode evoluir seus Estágios (1 a 5) ou usar Treinamento Especial na ficha para mudar para Combatente, Especialista ou Ocultista a qualquer momento!'
                         : 'Você poderá adicionar equipamentos, poderes gerais, melhorias e evoluir seu NEX diretamente na ficha.'
                     }</p>
                   </div>
                 </div>`
          }
        </div>
      `;

      stepBody.querySelector('#cr-use-pd').onchange = (e) => (cr.usePD = e.target.value === '1');
      stepBody.querySelector('#cr-patente').onchange = (e) => (cr.patenteId = e.target.value);
      stepBody.querySelector('#cr-use-ammo').onchange = (e) => (cr.useAmmoCount = e.target.value === '1');
      stepBody.querySelector('#cr-sep-nex').onchange = (e) => (cr.separateLevelNex = e.target.value === '1');
      const amEl = stepBody.querySelector('#cr-amald-el');
      if (amEl) amEl.onchange = (e) => (cr.amaldicoarElement = e.target.value);

      const crRitSearch = stepBody.querySelector('#cr-rit-search');
      if (crRitSearch) {
        crRitSearch.oninput = (e) => {
          cr.ritSearch = e.target.value;
          const q = (cr.ritSearch || '').trim().toLowerCase();
          const grid = stepBody.querySelector('#cr-rit-grid');
          if (!grid) return;
          grid.querySelectorAll('[data-cr-ritual-card]').forEach((btn) => {
            const r = D.RITUAIS.find((x) => x.id === btn.dataset.crRitualCard);
            if (!r) return;
            const mE = (cr.ritElFilter || 'all') === 'all' || r.element === cr.ritElFilter || r.element === 'variavel';
            const mQ = !q || r.name.toLowerCase().includes(q) || (r.desc || '').toLowerCase().includes(q);
            btn.style.display = (mE && mQ) ? '' : 'none';
          });
        };
      }
      stepBody.querySelectorAll('[data-cr-rit-el]').forEach((b) => {
        b.onclick = () => {
          cr.ritElFilter = b.dataset.crRitEl;
          renderCreator();
        };
      });
      stepBody.querySelectorAll('[data-cr-ritual-card]').forEach((btn) => {
        btn.onclick = () => {
          const rid = btn.dataset.crRitualCard;
          if (cr.selectedRituals.includes(rid)) {
            cr.selectedRituals = cr.selectedRituals.filter((x) => x !== rid);
          } else {
            if (cr.selectedRituals.length >= 3) {
              toast('Ocultista começa com 3 rituais de 1º círculo.');
              return;
            }
            cr.selectedRituals.push(rid);
          }
          renderCreator();
        };
      });
    }

    const submitBtn = container.querySelector('#cr-submit');
    if (submitBtn) {
      submitBtn.onclick = async () => {
        const finalName = cr.name.trim() || 'Agente Sem Nome';
        const skills = makeEmptySkills();
        for (const s of sb.grantedSet) skills[s].tier = 5;
        for (const s of cr.selectedSkills) skills[s].tier = 5;
        if (hasLevelStep) {
          for (const s of cr.veteranSkills || []) if (skills[s]) skills[s].tier = Math.max(skills[s].tier, 10);
          for (const s of cr.expertSkills || []) if (skills[s]) skills[s].tier = Math.max(skills[s].tier, 15);
        }

        const ritualElements = {};
        if (cr.selectedRituals.includes('amaldiçoar_arma')) {
          ritualElements['amaldiçoar_arma'] = [cr.amaldicoarElement || 'sangue'];
        }

        const finalAttrs = { ...cr.attrs };
        if (hasLevelStep && cr.bonusAttrs) {
          for (const k of ['agi', 'for', 'int', 'pre', 'vig']) {
            finalAttrs[k] = Math.min(5, (finalAttrs[k] ?? 1) + (cr.bonusAttrs[k] || 0));
          }
        }

        const isMonCr = ['monstruoso', 'monstruoso_es', 'monstruoso_oc'].includes(cr.trackId);
        const finalChoices = { ...(cr.customChoices || {}) };
        if (isMonCr) finalChoices.monstruosoElement = cr.monstruosoElement || 'sangue';

        const finalAffinity = cr.nex >= 50
          ? (isMonCr ? (cr.monstruosoElement || 'sangue') : (cr.affinity || 'none'))
          : 'none';

        const finalClassPowers = hasLevelStep ? [...(cr.creatorClassPowers || [])] : [];
        if (hasLevelStep && cr.versatility?.type === 'class_power' && cr.versatility.id && !finalClassPowers.includes(cr.versatility.id)) {
          finalClassPowers.push(cr.versatility.id);
        }

        const finalParanormal = cr.origemId === 'cultista_arrependido' && cr.cultistaPowerId
          ? [{ id: cr.cultistaPowerId, element: D.PARANORMAL_POWERS.find((p) => p.id === cr.cultistaPowerId)?.element || 'medo', affinity: false }]
          : [];
        const finalTranscendNex = [];
        if (hasLevelStep) {
          const ppMilestones = [15, 30, 45, 60, 75, 90].filter((n) => n <= cr.nex);
          (cr.creatorParanormalPowers || []).forEach((pid, idx) => {
            const pObj = D.PARANORMAL_POWERS.find((p) => p.id === pid);
            finalParanormal.push({ id: pid, element: pObj?.element || 'medo', affinity: false });
            if (ppMilestones[idx]) finalTranscendNex.push(ppMilestones[idx]);
          });
        }

        const newChar = {
          id: uid('agent'),
          name: finalName,
          player: cr.player.trim() || 'Jogador',
          age: cr.age.trim() || '',
          classId: cr.classId,
          stage: cr.classId === 'sobrevivente' ? cr.stage : 1,
          trackId: (cr.nex >= 10 || (cr.classId === 'sobrevivente' && cr.stage >= 2)) ? (cr.trackId || '') : '',
          origemId: cr.origemId,
          patenteId: cr.patenteId,
          pp: D.PATENTES.find((p) => p.id === cr.patenteId)?.minPP || 0,
          nex: cr.classId === 'mundano' || cr.classId === 'sobrevivente' ? 0 : cr.nex,
          level: cr.classId === 'mundano' || cr.classId === 'sobrevivente' ? 1 : Math.max(1, Math.floor((cr.nex || 5) / 5)),
          usePD: Boolean(cr.usePD),
          useAmmoCount: Boolean(cr.useAmmoCount),
          separateLevelNex: Boolean(cr.separateLevelNex),
          affinity: finalAffinity,
          attrs: finalAttrs,
          skills,
          classPowers: finalClassPowers,
          generalPowers: hasLevelStep ? [...(cr.creatorGeneralPowers || [])] : [],
          versatility: hasLevelStep && cr.nex >= 50 ? cr.versatility : null,
          sacrificePowers: [],
          paranormalPowers: finalParanormal,
          transcendedNex: finalTranscendNex,
          rituals: (() => {
            const rList = cr.classId === 'ocultista' ? [...cr.selectedRituals] : [];
            if (cr.origemId === 'ferido_por_ritual' && cr.feridoRitualId && !rList.includes(cr.feridoRitualId)) {
              rList.push(cr.feridoRitualId);
            }
            return rList;
          })(),
          ritualElements,
          customChoices: finalChoices,
          conditions: [],
          customResistances: [],
          inventory: [],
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
        toast(`"${newChar.name}" criado!`);
        state.sheetTab = 'overview';
        setView('sheet');
      };
    }
  }

  // =========================================================================
  // VIEW 3: FICHA / DOSSIÊ COMPLETO
  // =========================================================================
  function renderSheet() {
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

    container.innerHTML = `
      <section class="sheet-header">
        <div class="identity-block">
          <div class="identity-title-row">
            <div style="display:flex;align-items:center;gap:10px;">${renderAvatarThumb(ch, 46)}<h2 class="identity-name">${esc(ch.name)}</h2></div>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <div class="rules-popover-wrap">
                <button class="btn btn-sm" id="sh-more-btn" title="Mais ações da ficha">⋯</button>
                <div class="rules-popover hidden" id="sh-more-popover" style="width:190px;">
                  <button class="more-pop-btn" id="sh-sheet-theme">🎨 Cor da Ficha</button>
                  <button class="more-pop-btn" id="sh-export-json">📤 Exportar JSON</button>
                  <button class="more-pop-btn" id="sh-print-pdf">🖨 Imprimir / PDF</button>
                </div>
              </div>
              <button class="btn btn-sm btn-accent-outline" id="sh-save-btn">💾 Salvar</button>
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
                       ${d.level < 20 ? `<button class="btn btn-primary btn-sm" id="sh-advance-level">⚡ Nível ${d.level + 1}</button>` : `<span class="tag tag-accent">NÍVEL MÁX (20)</span>`}
                       <button class="btn btn-accent-outline btn-sm" id="sh-open-upgrades">Cards do Nível ${d.level}</button>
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
                       ${nextNexVal !== null ? `<button class="btn btn-primary btn-sm" id="sh-advance-nex">⚡ Avançar para ${nextNexVal}%</button>` : `<span class="tag tag-accent">NEX MÁXIMO (99%)</span>`}
                       <button class="btn btn-accent-outline btn-sm" id="sh-open-upgrades">Cards de Upgrade</button>
                     </div>
                   </div>`
          }
          <div class="sheet-sub-actions">
            <button class="btn btn-sm" id="sh-interlude" title="Ações de Interlúdio (Dormir, Relaxar, Alimentar-se)">🌙 Interlúdio</button>
            <div class="rules-popover-wrap">
              <button class="btn btn-sm ${(d.usePD || d.useAmmoCount || d.separateLevelNex) ? 'btn-accent-outline' : ''}" id="sh-rules-btn" title="Configurar Regras Opcionais">
                ⚙ Regras Opcionais${(() => { const n = (d.usePD ? 1 : 0) + (d.useAmmoCount ? 1 : 0) + (d.separateLevelNex ? 1 : 0); return n ? ` (${n})` : ''; })()} ▾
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
                       <strong style="color:#fca5a5;font-size:12.5px;">💀 MORRENDO (0 PV) — Rodadas: ${dyingRounds}/3</strong>
                       ${dyingRounds >= 3 ? `<div style="color:#f87171;font-size:11px;font-weight:700;">☠ Limite de 3 rodadas atingido!</div>` : ''}
                     </div>
                     <div style="display:flex;gap:4px;align-items:center;">
                       ${[1, 2, 3].map((n) => `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid #ef4444;background:${dyingRounds >= n ? '#ef4444' : 'transparent'};"></span>`).join('')}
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
              ? renderVitalRow('pd', 'PONTOS DE DETERMINAÇÃO (PD)', pdCur, d.pdMax, 'var(--pe-color)', isEnlouquecendo ? 'is-danger' : isPerturbado ? 'is-warn' : '')
              : `${renderVitalRow('pe', 'PONTOS DE ESFORÇO (PE)', peCur, d.peMax, 'var(--pe-color)')}
                 ${renderVitalRow('san', 'SANIDADE (SAN)', sanCur, d.sanMax, 'var(--san-color)', isEnlouquecendo ? 'is-danger' : isPerturbado ? 'is-warn' : '')}`
          }
          ${
            isEnlouquecendo
              ? `<div class="vital-row" style="padding:8px 10px;border:1px solid rgba(168,85,247,0.5);border-radius:8px;background:rgba(168,85,247,0.1);margin-bottom:8px;">
                   <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                     <div>
                       <strong style="color:#d8b4fe;font-size:12.5px;">🧠 ${d.usePD ? '0 PD' : 'ENLOUQUECENDO (0 SAN)'} — Rodadas: ${insaneRounds}/3</strong>
                       ${insaneRounds >= 3 ? `<div style="color:#c084fc;font-size:11px;font-weight:700;">🌀 Limite de 3 rodadas atingido!</div>` : ''}
                     </div>
                     <div style="display:flex;gap:4px;align-items:center;">
                       ${[1, 2, 3].map((n) => `<span style="display:inline-block;width:14px;height:14px;border-radius:50%;border:1px solid #a855f7;background:${insaneRounds >= n ? '#a855f7' : 'transparent'};"></span>`).join('')}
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
                <div class="vital-bar-track" id="vital-track-${key}">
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
              <span class="field-label" style="margin:0;">🛡 Resistências a Dano (RD)</span>
              <div style="display:flex;gap:5px;">
                <button class="btn btn-xs btn-danger" id="sh-apply-dmg" title="Aplicar dano descontando RD automaticamente">🩸 Sofrer Dano</button>
                <button class="btn btn-xs" id="sh-edit-rd" title="Adicionar ou remover resistências manuais">✎ Editar</button>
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
        <span class="quick-macro-title">⚡ Turno Rápido</span>
        ${(ch.quickMacros || []).map((m, idx) => `
          <button type="button" class="quick-macro-chip" data-run-macro="${idx}" title="Executar ${esc(m.label)}">
            <span>${m.type === 'weapon' ? '⚔' : m.type === 'ritual' ? '✦' : '🎯'} ${esc(m.label)}</span>
          </button>
        `).join('')}
        ${(ch.quickMacros || []).length === 0 ? `<span class="muted" style="font-size:11.5px;">Fixe armas, perícias ou rituais para rolar com 1 clique</span>` : ''}
        <button type="button" class="btn btn-xs btn-accent-outline" id="sh-edit-macros" style="margin-left:auto;">★ Fixar Atalhos (${(ch.quickMacros || []).length}/6)</button>
      </div>

      ${(ch.activeRituals || []).length > 0 ? `
        <div class="active-rituals-bar" id="active-rituals-bar">
          <span class="quick-macro-title" style="color:#c084fc;">✦ Rituais Ativos (${ch.activeRituals.length})</span>
          ${ch.activeRituals.map((ar, idx) => {
            const elColor = D.ELEMENTS[ar.element]?.color || '#c084fc';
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

      <div class="sheet-tabs">
        <button class="sheet-tab ${state.sheetTab === 'overview' ? 'active' : ''}" data-tab="overview">Atributos, Perícias & Combate</button>
        <button class="sheet-tab ${state.sheetTab === 'powers' ? 'active' : ''}" data-tab="powers">Habilidades, Poderes Gerais & Transcender</button>
        <button class="sheet-tab ${state.sheetTab === 'inventory' ? 'active' : ''}" data-tab="inventory">Inventário, Catálogo & Oficina</button>
        <button class="sheet-tab ${state.sheetTab === 'rituals' ? 'active' : ''}" data-tab="rituals">Rituais & Grimório</button>
        <button class="sheet-tab ${state.sheetTab === 'bio' ? 'active' : ''}" data-tab="bio">Dossiê & Notas</button>
      </div>

      <div id="sheet-tab-content"></div>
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
    const shThemeBtn = container.querySelector('#sh-sheet-theme');
    if (shThemeBtn) shThemeBtn.onclick = () => openThemeModal('sheet');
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
        ch.level = newLvl;
        const newD = computeDerived(ch);
        if (newLvl > oldLvl) {
          ch.pv = newD.pvMax;
          ch.pe = newD.peMax;
          ch.san = newD.sanMax;
          ch.pd = newD.pdMax;
        }
        await saveActiveChar(true);
        renderSheet();
        if (newLvl > oldLvl) openNexUpgradeModal(newD.effNex);
      };
    }

    const advLvlBtn = container.querySelector('#sh-advance-level');
    if (advLvlBtn) {
      advLvlBtn.onclick = async () => {
        ch.level = Math.min(20, d.level + 1);
        const newD = computeDerived(ch);
        ch.pv = newD.pvMax;
        ch.pe = newD.peMax;
        ch.san = newD.sanMax;
        ch.pd = newD.pdMax;
        await saveActiveChar(true);
        renderSheet();
        openNexUpgradeModal(newD.effNex);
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
        ch.nex = newNex;
        if (newNex === 0) ch.classId = 'mundano';
        if (syncMonstruosoAffinity(ch)) toast(`Afinidade automática de Monstruoso ativada (${D.ELEMENTS[ch.affinity]?.name})!`);
        const newD = computeDerived(ch);
        if (newNex > oldNex) {
          ch.pv = newD.pvMax;
          ch.pe = newD.peMax;
          ch.san = newD.sanMax;
          ch.pd = newD.pdMax;
        }
        await saveActiveChar(true);
        renderSheet();
        if (newNex > oldNex) openNexUpgradeModal(newNex);
      };
    }

    const advBtn = container.querySelector('#sh-advance-nex');
    if (advBtn) {
      advBtn.onclick = async () => {
        ch.nex = nextNexVal;
        if (syncMonstruosoAffinity(ch)) toast(`Afinidade automática de Monstruoso ativada (${D.ELEMENTS[ch.affinity]?.name})!`);
        const newD = computeDerived(ch);
        ch.pv = newD.pvMax;
        ch.pe = newD.peMax;
        ch.san = newD.sanMax;
        ch.pd = newD.pdMax;
        await saveActiveChar(true);
        renderSheet();
        openNexUpgradeModal(nextNexVal);
      };
    }

    const upBtn = container.querySelector('#sh-open-upgrades');
    if (upBtn) upBtn.onclick = () => openNexUpgradeModal(d.effNex);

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

  function executeQuickMacro(ch, macro) {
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

  function openQuickMacroPickerModal(ch) {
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

  function renderVitalRow(key, label, cur, max, color, statusClass = '') {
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
        <div class="vital-bar-track">
          <div class="vital-bar-fill" style="width:${pct}%;background:${color};"></div>
        </div>
      </div>
    `;
  }

  // =========================================================================
  // MODAIS DE SOBREVIVENTE (ESTÁGIOS & TREINAMENTO ESPECIAL PARA OUTRA CLASSE)
  // =========================================================================
  function openSurvivorStageModal(stage) {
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

  function openSurvivorTransitionModal() {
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
        ch.survivorHistory = { fromStage: ch.stage || 1, fromTrack: ch.trackId || '' };
        ch.classId = targetCls;
        ch.trackId = '';
        ch.nex = 5;

        if (targetCls === 'combatente') {
          ch.survivorTransition = { pvBonus: 8, peBonus: 0, sanBonus: 0 };
          ch.skills.luta.tier = Math.max(5, ch.skills.luta.tier || 0);
          ch.skills.fortitude.tier = Math.max(5, ch.skills.fortitude.tier || 0);
        } else if (targetCls === 'especialista') {
          ch.survivorTransition = { pvBonus: 4, peBonus: 1, sanBonus: 4 };
        } else if (targetCls === 'ocultista') {
          ch.survivorTransition = { pvBonus: 0, peBonus: 2, sanBonus: 8 };
          ch.skills.ocultismo.tier = Math.max(5, ch.skills.ocultismo.tier || 0);
          ch.skills.vontade.tier = Math.max(5, ch.skills.vontade.tier || 0);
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
        if (targetCls === 'ocultista') openNexUpgradeModal(5);
      };
    });
  }


  function getMatchingRdValue(resistances, dmgType) {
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

  function openApplyDamageModal() {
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
      prevEl.innerHTML = `Dano bruto: <strong>${raw}</strong> · RD (${esc(typeSel.value)}): <strong>${rd}</strong> → <strong style="color:#f87171;">Dano Final: ${fin}</strong>` +
        (isMassive ? `<div style="margin-top:6px;color:#fca5a5;font-size:12px;font-weight:600;">⚠ DANO MASSIVO (≥ ${massiveThreshold} PV)! Exige Fortitude DT 15 ou cai a 0 PV (Morrendo).</div>` : '');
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
            <h2 style="margin:0;font-size:17px;color:#fca5a5;">⚠ Dano Massivo (${fin} PV ≥ ${massiveThreshold})</h2>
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
          body.querySelector('#dm-roll-res').innerHTML = `Resultado: <strong>${last.total}</strong> (${esc(last.formula)} → [${last.rolls.join(', ')}]) · <strong style="color:${ok ? 'var(--success)' : '#f87171'};">${ok ? 'PASSOU (DT 15)!' : 'FALHOU (DT 15)! Clique em "Falhou" para cair a 0 PV.'}</strong>`;
        }
      };
    };
  }

  function openInterludeModal() {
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
  // =========================================================================
  function renderOverviewTab(root, ch, d) {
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
                <strong style="color:#fca5a5;">${esc(c.name)}</strong> <span class="muted">(${esc(c.cat)})</span>:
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
  // =========================================================================
  function extractPeCost(desc) {
    const m = String(desc || '').match(/(\d+)\s*PE\b/i);
    return m ? parseInt(m[1], 10) : 0;
  }

  function isRepeatablePower(pw) {
    return Boolean(pw && (pw.repeatable || (pw.desc || '').toLowerCase().includes('repetível')));
  }

  function openMonstruosoElementModal(ch, onDone) {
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
        await saveActiveChar(true);
        updateThemeForActive();
        renderSheet();
        if (typeof onDone === 'function') onDone();
      }
    });
  }

  function promptPowerChoice(ch, id, onDone, isAppend = false) {
    if (!ch.customChoices) ch.customChoices = {};
    if (id === 'flashback') {
      openChoiceModal({
        title: 'Flashback — Segunda Origem',
        subtitle: 'Escolha a segunda origem cujo poder você recebe:',
        options: D.ORIGENS.map((o) => ({ value: o.name + ' (' + o.power + ')', label: o.name, tag: o.power, desc: o.desc })),
        maxSelect: 1,
        initial: ch.customChoices.flashback ? [ch.customChoices.flashback] : [],
        onConfirm: async (val) => { ch.customChoices.flashback = val; await saveActiveChar(true); onDone(); }
      });
    } else if (id === 'perito_base') {
      const maxP = 2;
      openChoiceModal({
        title: 'Perito — Escolher Perícias',
        subtitle: 'Escolha 2 perícias (exceto Luta e Pontaria) para usar Perito:',
        options: D.PERICIAS.filter((p) => p.id !== 'luta' && p.id !== 'pontaria').map((p) => ({ value: p.id, label: p.name, tag: p.attr })),
        maxSelect: maxP,
        initial: (ch.customChoices.perito || []).slice(0, 2),
        onConfirm: async (vals) => { ch.customChoices.perito = vals; await saveActiveChar(true); onDone(); }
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
          await saveActiveChar(true);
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
          await saveActiveChar(true);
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
        onConfirm: async (val) => { ch.customChoices.acostumado_maldicao = val; await saveActiveChar(true); onDone(); }
      });
    } else if (id === 'parceiro') {
      openChoiceModal({
        title: 'Parceiro — Tipo de Aliado',
        subtitle: 'Escolha o tipo do seu parceiro aliado fiel:',
        options: ['Combatente', 'Médico', 'Investigador', 'Ocultista', 'Atirador', 'Guardião', 'Informante'].map((t) => ({ value: t, label: t })),
        maxSelect: 1,
        initial: ch.customChoices.parceiro ? [ch.customChoices.parceiro] : [],
        onConfirm: async (val) => { ch.customChoices.parceiro = val; await saveActiveChar(true); onDone(); }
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
      const curExp = ch.customChoices.expansao_conhecimento;
      const curVal = curExp && curExp.classId && curExp.id ? `${curExp.classId}:${curExp.id}` : '';
      openChoiceModal({
        title: 'Expansão de Conhecimento — Poder de Outra Classe',
        subtitle: 'Escolha 1 poder de classe que não pertença à sua classe atual:',
        options: otherClassOpts,
        maxSelect: 1,
        initial: curVal ? [curVal] : [],
        onConfirm: async (val) => {
          const [cid, pid] = String(val).split(':');
          const cObj = D.CLASSES[cid];
          const pwObj = (cObj?.powers || []).find((x) => x.id === pid);
          if (pwObj) {
            ch.customChoices.expansao_conhecimento = {
              id: pwObj.id,
              classId: cid,
              className: cObj.name,
              name: pwObj.name,
              desc: pwObj.desc
            };
            await saveActiveChar(true);
            toast(`Expansão de Conhecimento: "${pwObj.name}" (${cObj.name})!`);
            if (['flashback', 'treinamento_militarizado', 'mochila_utilidades', 'treinamento_pericia', 'acostumado_maldicao', 'especialista_elemento', 'ritual_predileto', 'foco_em_pericia', 'parceiro', 'habilidade_aprimorada'].includes(pwObj.id)) {
              promptPowerChoice(ch, pwObj.id, onDone, true);
              return;
            }
          }
          onDone();
        }
      });
    } else if (id === 'resistir_elemento') {
      const resList = (ch.paranormalPowers || []).filter((x) => x.id === 'resistir_elemento');
      const targetEntry = isAppend ? resList[resList.length - 1] : resList[0];
      openChoiceModal({
        title: 'Resistir a Elemento — Escolher Elemento',
        subtitle: 'Escolha o elemento contra o qual você recebe RD 10 (15 com afinidade):',
        options: ['conhecimento', 'energia', 'morte', 'sangue'].map((el) => ({ value: el, label: D.ELEMENTS[el].name, desc: D.ELEMENTS[el].motto })),
        maxSelect: 1,
        initial: targetEntry?.choice ? [targetEntry.choice] : [],
        onConfirm: async (val) => {
          if (targetEntry) targetEntry.choice = val;
          ch.customChoices.resistir_elemento = (ch.paranormalPowers || [])
            .filter((x) => x.id === 'resistir_elemento' && x.choice)
            .map((x) => D.ELEMENTS[x.choice]?.name || x.choice);
          await saveActiveChar(true);
          toast(`Resistência elemental definida: ${D.ELEMENTS[val]?.name || val}!`);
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
        onConfirm: async (val) => { ch.customChoices.especialista_elemento = val; await saveActiveChar(true); onDone(); }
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
        onConfirm: async (val) => { ch.customChoices.ritual_predileto = val; await saveActiveChar(true); onDone(); }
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
        onConfirm: async (val) => { ch.customChoices.habilidade_aprimorada = val; await saveActiveChar(true); onDone(); }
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
        onConfirm: async (val) => { ch.customChoices.treinamento_militarizado = val; await saveActiveChar(true); toast('Treinamento Militarizado configurado!'); onDone(); }
      });
    } else if (id === 'mochila_utilidades') {
      const nonWeapons = D.ITEMS_CATALOG.filter((it) => it.type !== 'arma');
      openChoiceModal({
        title: 'Mochila de Utilidades — Item Favorito',
        subtitle: 'Escolha 1 item (exceto armas) para contar como 1 categoria abaixo e ocupar 1 espaço a menos:',
        options: nonWeapons.map((it) => ({ value: it.name, label: it.name, tag: `Cat ${getCatRoman(it.cat)} · ${it.weight} esp.` })),
        maxSelect: 1,
        initial: ch.customChoices.mochila_utilidades ? [ch.customChoices.mochila_utilidades] : [],
        onConfirm: async (val) => { ch.customChoices.mochila_utilidades = val; await saveActiveChar(true); onDone(); }
      });
    } else if (id === 'a_favorita') {
      const wpns = D.ITEMS_CATALOG.filter((it) => it.type === 'arma');
      openChoiceModal({
        title: 'A Favorita (Aniquilador) — Arma Favorita',
        subtitle: 'Escolha sua arma favorita (categoria reduzida em I):',
        options: wpns.map((it) => ({ value: it.name, label: it.name, tag: `Cat ${getCatRoman(it.cat)} · ${it.dmg || '—'}` })),
        maxSelect: 1,
        initial: ch.customChoices.a_favorita ? [ch.customChoices.a_favorita] : [],
        onConfirm: async (val) => { ch.customChoices.a_favorita = val; await saveActiveChar(true); onDone(); }
      });
    } else if (id === 'operario') {
      const wpns = D.ITEMS_CATALOG.filter((it) => it.type === 'arma' && it.prof !== 'pesada');
      openChoiceModal({
        title: 'Operário — Ferramenta de Trabalho',
        subtitle: 'Escolha 1 arma simples ou tática (+1 ataque, dano e margem de ameaça):',
        options: wpns.map((it) => ({ value: it.name, label: it.name, tag: it.dmg || '—' })),
        maxSelect: 1,
        initial: ch.customChoices.operario ? [ch.customChoices.operario] : [],
        onConfirm: async (val) => { ch.customChoices.operario = val; await saveActiveChar(true); onDone(); }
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
        onConfirm: async (val) => { ch.customChoices.engenheiro = val; await saveActiveChar(true); onDone(); }
      });
    }
  }

  function renderPowersTab(root, ch, d) {
    const cls = d.cls;
    const tracks = cls.tracks || [];
    const pView = state.filters.powersView || 'all';
    const cc = ch.customChoices || {};
    const cpSet = new Set(ch.classPowers || []);
    if (cc.expansao_conhecimento?.id) cpSet.add(cc.expansao_conhecimento.id);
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
    if (ppList.some((x) => x.id === 'expansao_conhecimento') && !cc.expansao_conhecimento?.name) pendingChoices.push({ id: 'expansao_conhecimento', name: 'Expansão de Conhecimento' });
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
              </div>
            </div>
            <p>${esc(d.origem.desc)}</p>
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
                <span class="tag tag-accent">${esc(ch.versatility.type === 'track_power' ? `Trilha: ${ch.versatility.trackName}` : 'Poder de Classe')}</span>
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
        if (pp.id === 'expansao_conhecimento' && cc.expansao_conhecimento) {
          const ex = cc.expansao_conhecimento;
          extraNote = `<div class="mono" style="font-size:11px;color:var(--accent);margin-top:4px;">Poder: <strong>${esc(ex.name)}</strong> (${esc(ex.className)})</div>`;
        } else if (pp.id === 'resistir_elemento') {
          const els = ppList.filter((x) => x.id === 'resistir_elemento' && x.choice).map((x) => D.ELEMENTS[x.choice]?.name || x.choice);
          if (els.length) extraNote = `<div class="mono" style="font-size:11px;color:var(--accent);margin-top:4px;">Elementos: ${esc(els.join(', '))}</div>`;
        } else if (pp.id === 'aprender_ritual' && ownedObj.ritualId) {
          const rNames = ppList.filter((x) => x.id === 'aprender_ritual' && x.ritualId).map((x) => D.RITUAIS.find((r) => r.id === x.ritualId)?.name).filter(Boolean);
          if (rNames.length) extraNote = `<div class="mono" style="font-size:11px;color:var(--accent);margin-top:4px;">Rituais: ${esc(rNames.join(', '))}</div>`;
        }
        cards.push(`
          <div class="ability-card" style="--el-color:${elObj.color};border-left:3px solid ${elObj.color};">
            <div class="ability-card-head">
              <h4>✦ ${esc(pp.name)}${ownedCount > 1 ? ` <span class="tag tag-accent">${ownedCount}x</span>` : ''}</h4>
              <div style="display:flex;gap:5px;align-items:center;flex-wrap:wrap;">
                <span class="tag" style="color:${elObj.color};border-color:${elObj.color};">${esc(elObj.name)}</span>
                ${['expansao_conhecimento', 'resistir_elemento'].includes(pp.id) ? `<button class="btn btn-xs" data-choice-pp="${pp.id}">⚙</button>` : ''}
                ${ch.nex >= 50 && ch.affinity !== 'none' && (pp.element === ch.affinity || pp.element === 'variavel')
                  ? `<button class="btn btn-xs ${ownedObj.affinity ? 'btn-primary' : 'btn-accent-outline'}" data-toggle-pp-aff="${pp.id}">${ownedObj.affinity ? '✦ Afinidade' : '+ Afinidade'}</button>`
                  : ''}
                ${pp.repeatable ? `<button class="btn btn-xs btn-accent-outline" data-add-pp-rep="${pp.id}">+1</button>` : ''}
                <button class="btn btn-xs btn-danger" data-toggle-pp="${pp.id}">${pp.repeatable && ownedCount > 1 ? '−1' : '✕'}</button>
              </div>
            </div>
            <p>${esc(pp.desc)}</p>
            ${ownedObj.affinity && pp.affinity ? `<p style="margin-top:4px;color:${elObj.color};font-size:11.5px;"><strong>Afinidade:</strong> ${esc(pp.affinity)}</p>` : ''}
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
          <div class="ability-card" style="--el-color:#ef4444;border-left:3px solid #ef4444;">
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

    const nexMilestones = [15, 30, 45, 60, 75, 90].filter((n) => n <= ch.nex);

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
        if (pp && pp.element === 'variavel') {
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

    root.querySelectorAll('[data-toggle-pp-aff]').forEach((btn) => {
      btn.onclick = async () => {
        const id = btn.dataset.togglePpAff;
        const obj = (ch.paranormalPowers || []).find((x) => x.id === id);
        if (obj) obj.affinity = !obj.affinity;
        await saveActiveChar(true);
        renderSheet();
      };
    });
  }

  // =========================================================================
  // ABA 3: INVENTÁRIO, PATENTE, CATÁLOGO (ARMAS SIMPLES/TÁTICAS/PESADAS) & OFICINA
  // =========================================================================
  function openPowerPickerModal() {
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
            <div class="ability-card" style="--el-color:#ef4444;">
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
          const owned = (ch.paranormalPowers || []).some((x) => x.id === pp.id);
          const met = checkPowerRequirement(ch, pp.req);
          const elObj = D.ELEMENTS[pp.element] || {};
          return `
            <div class="ability-card" style="--el-color:${elObj.color || 'var(--accent)'};">
              <div class="ability-card-head">
                <h4>${esc(pp.name)}</h4>
                <div style="display:flex;gap:6px;align-items:center;">
                  <span class="tag" style="color:${elObj.color || 'var(--accent)'};">${esc(elObj.name || pp.element)}</span>
                  ${formatPowerReq(pp.req) ? `<span class="tag ${met ? '' : 'tag-danger'}" style="${met ? 'border-color:var(--success);color:var(--success);' : ''}">${met ? '✓ ' : '⚠ '}${esc(formatPowerReq(pp.req))}</span>` : ''}
                  <button class="btn btn-xs ${owned && !pp.repeatable ? 'btn-danger' : 'btn-primary'}" data-pk-pp="${pp.id}">${owned && !pp.repeatable ? 'Remover' : '+ Aprender'}</button>
                </div>
              </div>
              <p>${esc(pp.desc)}</p>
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
          const adding = idx < 0 || pp.repeatable;
          if (idx >= 0 && !pp.repeatable) ch.paranormalPowers.splice(idx, 1);
          else ch.paranormalPowers.push({ id, element: pp.element, affinity: false });
          await saveActiveChar(true);
          if (adding && ['expansao_conhecimento', 'resistir_elemento'].includes(id)) {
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

  function openItemPickerModal() {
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

  function renderInventoryTab(root, ch, d) {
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
                              Cat ${getCatRoman(finalCat)} · ${item.spaces} esp. · Qtd: ${item.qty || 1}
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

  const CONFIGURABLE_ACCESSORY_IDS = new Set(['kit_pericia', 'utensilio', 'vestimenta', 'componentes_ritualisticos', 'amarras_elemento', 'amuleto_sinalizador', 'emissor_pulsos', 'selo_paranormal']);

  function getEquipSkillBonus(char, skillId) {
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
    if (((char.classPowers || []).includes('treinamento_militarizado') || (char.generalPowers || []).includes('treinamento_militarizado') || char.customChoices?.expansao_conhecimento?.id === 'treinamento_militarizado') && char.customChoices?.treinamento_militarizado === 'tatica_iniciativa') {
      if (skillId === 'tatica' || skillId === 'iniciativa') bonus += 2;
    }
    return bonus;
  }

  function hasKitForSkill(char, skillId) {
    return (char.inventory || []).some((item) => {
      if (item.catalogId === 'kit_pericia' && item.skillId === skillId) return true;
      if ((item.mods || []).includes('instrumental') && (item.skillId === skillId || !item.skillId)) return true;
      return false;
    });
  }

  function findModName(id) {
    for (const group of Object.values(D.MODIFICACOES)) {
      const f = group.find((m) => m.id === id);
      if (f) return f.name;
    }
    return null;
  }

  function findMaldObj(id) {
    for (const group of Object.values(D.MALDICOES)) {
      const f = group.find((m) => m.id === id);
      if (f) return f;
    }
    return null;
  }

  // =========================================================================
  // MODAL: CONFIGURAR ITEM (KIT DE PERÍCIA, UTENSÍLIO, VESTIMENTA)
  // =========================================================================
  function openItemConfigModal({ mode, tpl, itemUid }) {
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
  // =========================================================================
  function openWorkshopModal(itemUid) {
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
  // =========================================================================
  function renderRitualsTab(root, ch, d) {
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

  function openChooseElementForRitualModal(ritualId, onDone) {
    const ch = getActiveChar();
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
        await saveActiveChar(true);
        toast(`${r.name} (${D.ELEMENTS[el].name}) aprendido!`);
        modal.classList.remove('open');
        if (onDone) onDone();
      };
    });
  }

  function openLearnRitualModal({ maxCircle = 4, title = '📜 Aprender Ritual', subtitle = '', onSelect }) {
    const ch = getActiveChar();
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

  function openCastRitualModal(ritualId, forcedEl = '') {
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
    const hasClassPw = (pid) => (ch.classPowers || []).includes(pid) || ch.customChoices?.expansao_conhecimento?.id === pid;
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
                <div style="color:#fca5a5;font-weight:700;margin-bottom:6px;">⚠ Falhou (${ocRoll.total} < DT ${ocDT}) — Perde ${cost} ${sanLbl}${failBy5 && !d.usePD ? ' e 1 SAN Máx. permanente' : ''} <span class="mono muted" style="font-weight:400;">· [${ocRoll.rolls.join(', ')}] + ${ocBonus}</span></div>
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
  // =========================================================================
  function openCustomResistancesModal() {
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
          <h2>🛡 Resistências a Dano (RD)</h2>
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

  function openPermanentModsModal() {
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

  function renderBioTab(root, ch) {
    root.innerHTML = `
      <div class="panel">
        <div class="panel-header">
          <h3 class="panel-title">📝 Dossiê Biográfico & Ajustes Permanentes</h3>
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
            <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(130px, 1fr));gap:8px;">
              <div>
                <label class="field-label">PV Máx Permanente</label>
                <input type="number" id="bio-bpv" value="${ch.bonusPvMax || 0}" />
              </div>
              <div>
                <label class="field-label">PE Máx Permanente</label>
                <input type="number" id="bio-bpe" value="${ch.bonusPeMax || 0}" />
              </div>
              <div>
                <label class="field-label">SAN Máx Permanente</label>
                <input type="number" id="bio-bsan" value="${ch.bonusSanMax || 0}" />
              </div>
              <div>
                <label class="field-label">PD Máx Permanente</label>
                <input type="number" id="bio-bpd" value="${ch.bonusPdMax || 0}" />
              </div>
              <div>
                <label class="field-label">Defesa Permanente</label>
                <input type="number" id="bio-bdef" value="${ch.bonusDef || 0}" />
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
      ch.bonusDef = Number(root.querySelector('#bio-bdef').value) || 0;
      ch.bonusPvMax = Number(root.querySelector('#bio-bpv').value) || 0;
      ch.bonusPeMax = Number(root.querySelector('#bio-bpe').value) || 0;
      ch.bonusSanMax = Number(root.querySelector('#bio-bsan').value) || 0;
      ch.bonusPdMax = Number(root.querySelector('#bio-bpd').value) || 0;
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
  // =========================================================================
  function openNexUpgradeModal(targetNex) {
    const ch = getActiveChar();
    if (!ch) return;
    const d = computeDerived(ch);
    const modal = document.getElementById('modal-nex-upgrade');
    const body = document.getElementById('modal-nex-upgrade-body');
    if (modal.querySelector('.modal-dialog')) modal.querySelector('.modal-dialog').style.maxWidth = '880px';

    const cls = d.cls;
    const needsClassAwakening = targetNex >= 5 && (ch.classId === 'mundano' || ch.classId === 'sobrevivente');
    const isTrackPick = targetNex === 10 && cls.tracks && cls.tracks.length > 0;
    const trackAbility = d.track && d.track.abilities[String(targetNex)] ? d.track.abilities[String(targetNex)] : null;
    const isPowerOrTranscend = [15, 30, 45, 60, 75, 90].includes(targetNex) && ch.classId !== 'mundano';
    const isAttrIncrease = [20, 50, 80, 95].includes(targetNex);
    const isTrainingGrade = [35, 70].includes(targetNex);
    const isAffinityUnlock = targetNex >= 50 && ch.affinity === 'none';
    const isNewCircle = ch.classId === 'ocultista' && [25, 55, 85].includes(targetNex);
    const isOcultistaRitualGain = ch.classId === 'ocultista' && targetNex >= 5;
    const isVersatility = targetNex === 50 && ch.classId !== 'mundano';

    const alreadyTranscended = (ch.transcendedNex || []).includes(targetNex);
    const learnableMaxCircle = targetNex >= 75 ? 3 : targetNex >= 45 ? 2 : 1;
    const eligibleOcultistaRituals = D.RITUAIS.filter((r) => r.circle <= d.maxRitualCircle && !(ch.rituals || []).includes(r.id));
    const eligibleTranscendRituals = D.RITUAIS.filter((r) => r.circle <= learnableMaxCircle);

    body.innerHTML = `
      <div class="modal-header">
        <div>
          <h2>⚡ Progressão ${d.separateLevelNex ? `Nível ${d.level} (${targetNex}% equiv.)` : `NEX ${targetNex}%`} — Cards de Upgrade</h2>
          <div class="mono muted" style="font-size:12px;">
            PV Máx: ${d.pvMax} · ${d.usePD ? `PD Máx: ${d.pdMax}` : `PE Máx: ${d.peMax} · SAN Máx: ${d.sanMax}`} · Limite/Turno: ${d.peLimit}
          </div>
        </div>
        <button class="btn btn-sm" id="nex-up-close">✕</button>
      </div>
      <div class="upgrade-checklist">
        <span class="muted" style="font-size:11.5px;font-weight:600;">Desbloqueios neste Marco:</span>
        ${needsClassAwakening ? `<span class="tag tag-warn">🌟 Escolher Classe</span>` : ''}
        ${isTrackPick ? `<span class="tag ${ch.trackId ? 'tag-accent' : 'tag-warn'}">${ch.trackId ? '✓ Trilha' : '🎯 Escolher Trilha'}</span>` : ''}
        ${isAttrIncrease ? `<span class="tag tag-accent">📈 +1 Atributo</span>` : ''}
        ${isPowerOrTranscend ? `<span class="tag ${alreadyTranscended ? 'tag-accent' : ''}">${alreadyTranscended ? '✦ Transcendeu' : '⚔ Poder / Transcender'}</span>` : ''}
        ${isTrainingGrade ? `<span class="tag tag-accent">🎓 Grau de Treinamento</span>` : ''}
        ${isAffinityUnlock ? `<span class="tag tag-warn">✦ Afinidade Elemental</span>` : ''}
        ${isVersatility ? `<span class="tag ${ch.versatility ? 'tag-accent' : 'tag-warn'}">${ch.versatility ? '✓ Versatilidade' : '✦ Versatilidade'}</span>` : ''}
        ${isNewCircle ? `<span class="tag tag-accent">📜 ${d.maxRitualCircle}º Círculo</span>` : ''}
      </div>

      ${
        needsClassAwakening
          ? `<div style="margin-bottom:16px;">
               <h3 style="margin:0 0 6px;font-size:14px;">🌟 Despertar Paranormal (NEX 5%): Escolha sua Classe</h3>
               <div class="upgrade-cards-grid">
                 ${['combatente', 'especialista', 'ocultista']
                   .map((cid) => {
                     const cObj = D.CLASSES[cid];
                     return `
                       <button class="upgrade-choice-card" data-awaken-class="${cid}">
                         <strong>${esc(cObj.name)}</strong>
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
                 <h4>📜 Escolhido pelo Outro Lado — Aprender Ritual (NEX ${targetNex}%)</h4>
                 <span class="tag tag-accent">Até ${d.maxRitualCircle}º Círculo</span>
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
                     const known = (ch.rituals || []).includes(r.id);
                     return `
                       <button type="button" class="ritual-pick-card ${known ? 'selected' : ''}" style="--el-color:${elObj.color};" data-up-learn-rit="${esc(r.id)}">
                         <div class="ritual-pick-head">
                           <strong>${known ? '✓ ' : '+ '}${esc(r.name)}</strong>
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
               <h3 style="margin:0 0 6px;font-size:14px;">🎯 Escolha sua Trilha de ${esc(cls.name)} (NEX 10%)</h3>
               <div class="upgrade-cards-grid">
                 ${cls.tracks
                   .map(
                     (t) => `
                   <div class="upgrade-choice-card ${ch.trackId === t.id ? 'selected' : ''}" data-pick-track="${t.id}">
                     <strong>${esc(t.name)}</strong>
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
               <h3 style="margin:0 0 8px;font-size:14px;">📈 Aumento de Atributo (+1 até máx. 5)</h3>
               <div class="attr-upgrade-grid">
                 ${[
                   { k: 'agi', name: 'Agilidade', hint: 'Esquiva, Pontaria, Iniciativa' },
                   { k: 'for', name: 'Força', hint: 'Luta, Carga, Dano CaC' },
                   { k: 'int', name: 'Intelecto', hint: 'Perícias, Ocultismo, DT' },
                   { k: 'pre', name: 'Presença', hint: 'Vontade, PE/PD, Rituais' },
                   { k: 'vig', name: 'Vigor', hint: 'PV Máx, Fortitude' }
                 ]
                   .map(
                     (a) => `
                   <button class="attr-upgrade-card" data-up-attr="${a.k}" ${ch.attrs[a.k] >= 5 ? 'disabled' : ''}>
                     <div class="attr-up-head">
                       <span class="attr-up-name">${a.name}</span>
                       <span class="tag">${a.k.toUpperCase()}</span>
                     </div>
                     <div class="attr-up-val">
                       <span>${ch.attrs[a.k]}</span>
                       <span class="muted">→</span>
                       <strong style="color:var(--accent);">${Math.min(5, ch.attrs[a.k] + 1)}</strong>
                       ${ch.attrs[a.k] < 5 ? `<span class="tag tag-accent" style="margin-left:auto;">+1</span>` : `<span class="tag" style="margin-left:auto;">Máx</span>`}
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
        isPowerOrTranscend
          ? `<div style="margin-bottom:16px;" class="panel">
               <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:8px;">
                 <h3 style="margin:0;font-size:14px;">⚔ Escolha de Marco (NEX ${targetNex}%): Poder ou Transcender</h3>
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
               <h3 style="margin:0 0 6px;font-size:14px;">✦ Despertar Afinidade Elemental (NEX 50%+)</h3>
               <div class="upgrade-cards-grid" style="grid-template-columns:repeat(4,1fr);">
                 ${['conhecimento', 'energia', 'morte', 'sangue']
                   .map((el) => {
                     const elObj = D.ELEMENTS[el];
                     return `
                       <button class="upgrade-choice-card" style="border-color:${elObj.color};" data-up-affinity="${el}">
                         <strong style="color:${elObj.color}">${esc(elObj.name)}</strong>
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
          ? (() => {
              const targetTier = targetNex === 35 ? 10 : 15;
              const targetLabel = targetNex === 35 ? 'Veterano (+10)' : 'Expert (+15)';
              const maxGrau = cls.grauTreinamentoBase + Math.max(0, ch.attrs.int);
              const eligibleSkills = D.PERICIAS.filter((p) => (ch.skills?.[p.id]?.tier || 0) >= 5);
              const upgradedCount = eligibleSkills.filter((p) => (ch.skills?.[p.id]?.tier || 0) >= targetTier).length;
              return `
                <div class="ability-card" style="margin-bottom:16px;">
                  <div class="ability-card-head">
                    <h4>🎓 Grau de Treinamento (NEX ${targetNex}%) — ${targetLabel}</h4>
                    <span class="tag ${upgradedCount >= maxGrau ? 'tag-accent' : 'tag-warn'}">${upgradedCount} / ${maxGrau}</span>
                  </div>
                  <p style="margin-bottom:8px;">Clique nas perícias treinadas abaixo para promovê-las para <strong>${targetLabel}</strong>:</p>
                  <div style="display:flex;gap:6px;flex-wrap:wrap;">
                    ${eligibleSkills.map((p) => {
                      const curT = ch.skills?.[p.id]?.tier || 0;
                      const isUp = curT >= targetTier;
                      return `<button class="filter-pill ${isUp ? 'active' : ''}" data-up-grau-skill="${p.id}" data-target-tier="${targetTier}">${isUp ? '✓ ' : ''}${esc(p.name)} (+${curT})</button>`;
                    }).join('')}
                  </div>
                </div>
              `;
            })()
          : ''
      }

      ${
        isVersatility
          ? (() => {
              const otherTracks = (cls.tracks || []).filter((t) => t.id !== ch.trackId && t.abilities && t.abilities['10']);
              if (!state._upVersTab) state._upVersTab = 'cp';
              return `
                <div class="ability-card" style="border-left:3px solid var(--accent);margin-bottom:16px;">
                  <div class="ability-card-head">
                    <h4>✦ Versatilidade (NEX 50%)</h4>
                    <span class="tag tag-accent">${ch.versatility ? `Escolhido: ${esc(ch.versatility.abilityName || ch.versatility.label)}` : 'Escolha Obrigatória'}</span>
                  </div>
                  <div style="display:flex;gap:6px;margin-bottom:8px;">
                    <button class="filter-pill ${state._upVersTab === 'cp' ? 'active' : ''}" data-up-vers-tab="cp">Poder de ${esc(cls.name)}</button>
                    <button class="filter-pill ${state._upVersTab === 'tr' ? 'active' : ''}" data-up-vers-tab="tr">Outra Trilha (10%)</button>
                  </div>
                  <div class="quick-pick-list" style="max-height:220px;">
                    ${
                      state._upVersTab === 'cp'
                        ? (cls.powers || []).map((pw) => {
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
                        : otherTracks.map((tr) => {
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
                    }
                  </div>
                </div>
              `;
            })()
          : ''
      }

      <div style="display:flex;justify-content:flex-end;margin-top:12px;">
        <button class="btn btn-primary" id="nex-up-done">Concluir & Atualizar Ficha</button>
      </div>
    `;

    modal.classList.add('open');
    const close = () => {
      modal.classList.remove('open');
      renderSheet();
    };
    body.querySelector('#nex-up-close').onclick = close;
    body.querySelector('#nex-up-done').onclick = close;

    body.querySelectorAll('[data-awaken-class]').forEach((btn) => {
      btn.onclick = async () => {
        ch.classId = btn.dataset.awakenClass;
        const newD = computeDerived(ch);
        ch.pv = newD.pvMax;
        ch.pe = newD.peMax;
        ch.san = newD.sanMax;
        ch.pd = newD.pdMax;
        await saveActiveChar(true);
        toast(`Despertar concluído: ${D.CLASSES[ch.classId].name}!`);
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
      btn.onclick = async () => {
        const rid = btn.dataset.upLearnRit;
        if (rid === 'amaldiçoar_arma') {
          openChooseElementForRitualModal(rid, () => openNexUpgradeModal(targetNex));
          return;
        }
        if (!ch.rituals) ch.rituals = [];
        if (!ch.rituals.includes(rid)) ch.rituals.push(rid);
        await saveActiveChar(true);
        toast(`Ritual "${D.RITUAIS.find((r) => r.id === rid)?.name}" aprendido!`);
        openNexUpgradeModal(targetNex);
      };
    });

    body.querySelectorAll('[data-pick-track]').forEach((card) => {
      card.onclick = async () => {
        ch.trackId = card.dataset.pickTrack;
        await saveActiveChar(true);
        toast(`Trilha "${D.CLASSES[ch.classId].tracks.find((t) => t.id === ch.trackId)?.name}" selecionada!`);
        openNexUpgradeModal(targetNex);
      };
    });

    body.querySelectorAll('[data-up-attr]').forEach((btn) => {
      btn.onclick = async () => {
        const k = btn.dataset.upAttr;
        if (ch.attrs[k] < 5) {
          ch.attrs[k] += 1;
          const newD = computeDerived(ch);
          ch.pv = newD.pvMax;
          ch.pe = newD.peMax;
          ch.pd = newD.pdMax;
          await saveActiveChar(true);
          toast(`${k.toUpperCase()} aumentado para ${ch.attrs[k]}!`);
          openNexUpgradeModal(targetNex);
        }
      };
    });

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
        const alreadyHas = tab === 'cp' ? (ch.classPowers || []).includes(p.id) : tab === 'gp' ? (ch.generalPowers || []).includes(p.id) : false;
        return `
          <button class="quick-pick-card ${alreadyHas && !isRepeatablePower(p) ? 'selected' : ''}" data-up-pick-pw="${p._kind}:${p.id}">
            <div class="quick-pick-head">
              <strong>${esc(p.name)}${p.element ? ` <span class="muted" style="font-size:11px;">(${esc(p.element)})</span>` : ''}</strong>
              <div style="display:flex;gap:4px;align-items:center;">
                ${reqTxt ? `<span class="tag ${reqMet ? '' : 'tag-danger'}" style="${reqMet ? 'border-color:var(--success);color:var(--success);' : ''}" title="${reqMet ? 'Pré-requisito atendido' : 'Pré-requisito não atendido'}">${reqMet ? '✓' : '⚠'} ${esc(reqTxt)}</span>` : ''}
                <span class="tag tag-accent">${alreadyHas && !isRepeatablePower(p) ? '✓ Já possui' : tab === 'pp' ? '✦ Transcender' : '+ Adquirir'}</span>
              </div>
            </div>
            <span class="muted" style="font-size:11.5px;">${esc(p.desc)}</span>
          </button>
        `;
      }).join('') || `<p class="muted" style="font-size:12px;margin:6px;">Nenhum poder encontrado.</p>`;

      listEl.querySelectorAll('[data-up-pick-pw]').forEach((btn) => {
        btn.onclick = async () => {
          const [kind, pid] = btn.dataset.upPickPw.split(':');
          if (kind === 'cp') {
            if (!ch.classPowers) ch.classPowers = [];
            const pwObj = (cls.powers || []).find((x) => x.id === pid);
            if (!ch.classPowers.includes(pid) || isRepeatablePower(pwObj)) ch.classPowers.push(pid);
            if (ch.transcendedNex) ch.transcendedNex = ch.transcendedNex.filter((n) => n !== targetNex);
            await saveActiveChar(true);
            toast(`${pwObj?.name || 'Poder'} adquirido!`);
            if (['treinamento_militarizado', 'treinamento_pericia', 'mochila_utilidades', 'acostumado_maldicao', 'flashback', 'especialista_elemento', 'ritual_predileto'].includes(pid)) {
              promptPowerChoice(ch, pid, () => openNexUpgradeModal(targetNex), true);
            } else {
              openNexUpgradeModal(targetNex);
            }
          } else if (kind === 'gp') {
            if (!ch.generalPowers) ch.generalPowers = [];
            const gpObj = (D.GENERAL_POWERS || []).find((x) => x.id === pid);
            if (!ch.generalPowers.includes(pid) || isRepeatablePower(gpObj)) ch.generalPowers.push(pid);
            if (ch.transcendedNex) ch.transcendedNex = ch.transcendedNex.filter((n) => n !== targetNex);
            await saveActiveChar(true);
            toast(`${gpObj?.name || 'Poder Geral'} adquirido!`);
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
                onSelect: async (r, chosenEl) => {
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
                  await saveActiveChar(true);
                  toast(`Transcendência concluída: "${r.name}" aprendido!`);
                  openNexUpgradeModal(targetNex);
                }
              });
              return;
            }
            if (!ch.transcendedNex) ch.transcendedNex = [];
            if (!ch.transcendedNex.includes(targetNex)) ch.transcendedNex.push(targetNex);
            if (!ch.paranormalPowers) ch.paranormalPowers = [];
            const existingPp = !pp.repeatable ? ch.paranormalPowers.find((x) => x.id === pid) : null;
            if (existingPp && ch.nex >= 50 && ch.affinity !== 'none' && !existingPp.affinity) {
              existingPp.affinity = true;
            } else {
              ch.paranormalPowers.push({ id: pid, element: pp.element, ritualId: null, affinity: false });
            }
            const newD = computeDerived(ch);
            ch.san = Math.min(ch.san ?? newD.sanMax, newD.sanMax);
            await saveActiveChar(true);
            toast(`Transcendência concluída (${pp.name})!`);
            openNexUpgradeModal(targetNex);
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
      b.onclick = async () => {
        const sid = b.dataset.upGrauSkill;
        const tTier = Number(b.dataset.targetTier) || 10;
        if (!ch.skills[sid]) ch.skills[sid] = { tier: 5, other: 0 };
        const curT = ch.skills[sid].tier || 0;
        ch.skills[sid].tier = curT >= tTier ? (tTier === 15 ? 10 : 5) : tTier;
        await saveActiveChar(true);
        openNexUpgradeModal(targetNex);
      };
    });

    body.querySelectorAll('[data-up-vers-tab]').forEach((b) => {
      b.onclick = () => { state._upVersTab = b.dataset.upVersTab; openNexUpgradeModal(targetNex); };
    });
    body.querySelectorAll('[data-up-vers-cp]').forEach((b) => {
      b.onclick = async () => {
        const pid = b.dataset.upVersCp;
        const pw = (cls.powers || []).find((x) => x.id === pid);
        if (!pw) return;
        if (!ch.classPowers) ch.classPowers = [];
        if (!ch.classPowers.includes(pid) || isRepeatablePower(pw)) ch.classPowers.push(pid);
        ch.versatility = { type: 'class_power', id: pid, abilityName: pw.name, abilityDesc: pw.desc };
        await saveActiveChar(true);
        toast(`Versatilidade: "${pw.name}" adicionado!`);
        openNexUpgradeModal(targetNex);
      };
    });
    body.querySelectorAll('[data-up-vers-tr]').forEach((b) => {
      b.onclick = async () => {
        const tid = b.dataset.upVersTr;
        const tr = (cls.tracks || []).find((x) => x.id === tid);
        if (!tr || !tr.abilities?.['10']) return;
        ch.versatility = { type: 'track_power', trackId: tr.id, trackName: tr.name, abilityName: tr.abilities['10'].name, abilityDesc: tr.abilities['10'].desc };
        await saveActiveChar(true);
        toast(`Versatilidade: "${tr.abilities['10'].name}" (${tr.name}) adicionado!`);
        if (['monstruoso', 'monstruoso_es', 'monstruoso_oc'].includes(tr.id) && !ch.customChoices?.monstruosoElement) {
          openMonstruosoElementModal(ch, () => openNexUpgradeModal(targetNex));
        } else {
          openNexUpgradeModal(targetNex);
        }
      };
    });

    body.querySelectorAll('[data-up-affinity]').forEach((btn) => {
      btn.onclick = async () => {
        ch.affinity = btn.dataset.upAffinity;
        await saveActiveChar(true);
        updateThemeForActive();
        toast(`Afinidade com ${D.ELEMENTS[ch.affinity].name} ativada!`);
        openNexUpgradeModal(targetNex);
      };
    });
  }

  // =========================================================================
  // MODAL: CONFIGURAÇÃO FIREBASE
  // =========================================================================
  function openFirebaseModal() {
    const modal = document.getElementById('modal-firebase');
    const body = document.getElementById('modal-firebase-body');
    const st = FB.getStatus();
    const user = st.user;

    body.innerHTML = `
      <div class="modal-header">
        <h2>☁️ Conta Google</h2>
        <button class="btn btn-sm" id="fb-close">✕</button>
      </div>
      <div class="panel" style="padding:16px;">
        ${user ? `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div style="display:flex;align-items:center;gap:10px;">
              ${user.photoURL ? `<img src="${esc(user.photoURL)}" alt="" style="width:40px;height:40px;border-radius:50%;border:1px solid var(--border);">` : ''}
              <div>
                <div style="font-weight:700;">${esc(user.displayName)}</div>
                <div class="muted" style="font-size:12px;">${esc(user.email)}</div>
              </div>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-sm" id="fb-sync-up">Enviar Fichas Locais para Nuvem</button>
              <button class="btn btn-sm" id="fb-google-logout">Sair</button>
            </div>
          </div>
        ` : `
          <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;">
            <div>
              <div style="font-weight:600;margin-bottom:4px;">Conectar com sua Conta Google</div>
              <div class="muted" style="font-size:12.5px;">
                Entre com o Google para salvar e sincronizar suas fichas na nuvem automaticamente.
              </div>
            </div>
            <button class="btn btn-primary btn-sm" id="fb-google-login">
              Entrar com Google
            </button>
          </div>
        `}
      </div>
    `;
    modal.classList.add('open');

    document.getElementById('fb-close').onclick = () => modal.classList.remove('open');

    const loginBtn = document.getElementById('fb-google-login');
    if (loginBtn) {
      loginBtn.onclick = async () => {
        const res = await FB.signInWithGoogle();
        if (res.ok) {
          updateSyncBadge();
          const rawAuthChars = await FB.listCharacters();
      const purgedIds = new Set(['agent_sample_arthur', 'agent_sample_dante']);
      for (const sid of purgedIds) {
        if (rawAuthChars.some((c) => c.id === sid)) await FB.deleteCharacter(sid);
      }
      state.characters = rawAuthChars.filter((c) => !purgedIds.has(c.id));
          if (state.view === 'library') renderLibrary();
          toast(`Conectado como ${res.user.displayName}!`);
          openFirebaseModal();
        } else {
          toast(res.reason || 'Não foi possível entrar com o Google.');
        }
      };
    }

    const logoutBtn = document.getElementById('fb-google-logout');
    if (logoutBtn) {
      logoutBtn.onclick = async () => {
        await FB.signOut();
        updateSyncBadge();
        toast('Desconectado da conta Google.');
        openFirebaseModal();
      };
    }

    const syncUp = document.getElementById('fb-sync-up');
    if (syncUp) {
      syncUp.onclick = async () => {
        const res = await FB.syncLocalToCloud();
        if (res.ok) toast(`${res.count} ficha(s) sincronizada(s) com a nuvem.`);
        else toast(res.reason || 'Não foi possível sincronizar.');
      };
    }
  }

  // =========================================================================
  // VIEW 4: BESTIÁRIO DE CRIATURAS (OPRPG + SAH + AS#01-05 + CUSTOMIZADAS)
  // =========================================================================
  function getAllCreatures() {
    return [...(state.customCreatures || []), ...(D.CREATURES || [])];
  }

  function getCreatureElements(c) {
    if (Array.isArray(c.elements) && c.elements.length > 0) return c.elements;
    return [c.element || 'realidade'];
  }

  function parseCreatureAttacks(attacksStr) {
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

  function openCreatureSheetModal(c) {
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

  function openCustomCreatureModal(existing = null) {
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


  function openNpcGeneratorModal() {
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

  function renderCreatures() {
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
  // =========================================================================
  function openCreateCampaignModal() {
    const modal = document.getElementById('modal-confirm');
    const body = document.getElementById('modal-confirm-body');
    modal.querySelector('.modal-dialog').style.maxWidth = '480px';
    body.innerHTML = `
      <div class="modal-header">
        <h2 style="margin:0;font-size:17px;">🗺️ Nova Campanha</h2>
        <button class="btn btn-sm" id="nc-close">✕</button>
      </div>
      <div style="display:grid;gap:10px;">
        <div>
          <label class="field-label">Nome da Campanha *</label>
          <input type="text" id="nc-name" placeholder="Ex: O Segredo na Floresta" />
        </div>
        <div>
          <label class="field-label">Breve Descrição</label>
          <textarea id="nc-desc" rows="3" placeholder="Sinopse ou aviso para os jogadores..."></textarea>
        </div>
      </div>
      <div style="margin-top:14px;display:flex;justify-content:flex-end;gap:8px;">
        <button class="btn" id="nc-cancel">Cancelar</button>
        <button class="btn btn-primary" id="nc-save">Criar como Mestre</button>
      </div>
    `;
    const closeNc = () => {
      modal.classList.remove('open');
      modal.querySelector('.modal-dialog').style.maxWidth = '440px';
    };
    body.querySelector('#nc-close').onclick = closeNc;
    body.querySelector('#nc-cancel').onclick = closeNc;
    body.querySelector('#nc-save').onclick = async () => {
      const name = body.querySelector('#nc-name').value.trim();
      if (!name) return toast('Informe o nome da campanha.');
      const desc = body.querySelector('#nc-desc').value.trim();
      const camp = await FB.createCampaign({ name, desc });
      state.campaigns = await FB.listCampaigns();
      state.activeCampaignId = camp.id;
      closeNc();
      if (camp._cloudError) {
        toast(`Campanha criada localmente (Nuvem: ${camp._cloudError}). Entre com Google para compartilhar online.`);
      } else {
        toast(`Campanha "${camp.name}" criada! Código: ${camp.code}`);
      }
      renderCampaigns();
    };
    modal.classList.add('open');
  }

  function renderCampaigns() {
    const container = document.getElementById('view-campaigns');
    const actor = FB.getActor();

    if (!state.activeCampaignId) {
      if (state.campaignUnsub) {
        state.campaignUnsub();
        state.campaignUnsub = null;
        state.subscribedCampaignId = null;
      }
      container.innerHTML = `
        <div class="panel" style="margin-bottom:16px;">
          <div class="panel-header">
            <h2 class="panel-title">🗺️ Biblioteca de Campanhas (${(state.campaigns || []).length})</h2>
            <button class="btn btn-primary btn-sm" id="camp-create-btn">+ Criar Campanha</button>
          </div>
          <p class="muted" style="font-size:12.5px;margin:0 0 12px;">
            Crie uma campanha para ser o <strong>Mestre</strong> e gerar o link/código compartilhável da mesa, ou cole abaixo o link/código recebido para entrar como <strong>Jogador</strong>.
          </p>
          <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
            <input type="text" id="camp-join-input" placeholder="Cole o link de convite ou código (ex: ORD-AB12)..." value="${esc(state.pendingCampInvite || '')}" style="flex:1;min-width:220px;" />
            <button class="btn btn-accent-outline btn-sm" id="camp-join-btn">🔗 Entrar na Campanha</button>
            ${!FB.getStatus().user ? `<button class="btn btn-primary btn-sm" id="camp-login-join">Entrar com Google</button>` : ''}
          </div>
          ${state.pendingCampInvite && !FB.getStatus().user
            ? `<div class="wizard-guide-box" style="margin-top:12px;margin-bottom:0;display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
                 <span>🔗 Convite detectado. Se a mesa exigir autenticação online, entre com sua conta Google ou clique em <strong>Entrar na Campanha</strong>.</span>
               </div>`
            : ''}
        </div>

        ${(state.campaigns || []).length === 0
          ? `<div class="panel" style="text-align:center;padding:36px;">
               <p class="muted">Nenhuma campanha encontrada. Crie sua primeira campanha ou entre com um código.</p>
             </div>`
          : `<div class="agents-grid">
               ${(state.campaigns || []).map((c) => {
                 const isGm = c.gmUid === actor.uid;
                 return `
                   <article class="agent-card">
                     <div class="agent-card-head">
                       <div>
                         <h3 class="agent-name">${esc(c.name)}</h3>
                         <div class="mono muted" style="font-size:11px;">Código: <strong>${esc(c.code)}</strong> · Mestre: ${esc(c.gmName || 'Mestre')}</div>
                       </div>
                       <span class="tag ${isGm ? 'tag-accent' : ''}">${isGm ? '👑 Mestre' : '🎭 Jogador'}</span>
                     </div>
                     ${c.desc ? `<p class="muted" style="font-size:12.5px;margin:4px 0;">${esc(c.desc)}</p>` : ''}
                     <div class="mono muted" style="font-size:11px;">
                       ${(c.members || []).length} membro(s) · ${(c.agents || []).length} agente(s)
                     </div>
                     <div class="agent-actions">
                       <button class="btn btn-primary btn-sm" data-open-camp="${esc(c.id)}">Gerenciar Campanha</button>
                       ${isGm ? `<button class="btn btn-danger btn-sm" data-del-camp="${esc(c.id)}">Excluir</button>` : ''}
                     </div>
                   </article>
                 `;
               }).join('')}
             </div>`}
      `;

      container.querySelector('#camp-create-btn').onclick = () => openCreateCampaignModal();
      const joinBtn = container.querySelector('#camp-join-btn');
      const joinInp = container.querySelector('#camp-join-input');
      if (joinBtn && joinInp) {
        const doJoin = async () => {
          const rawVal = joinInp.value.trim();
          if (!rawVal) return toast('Cole o link de convite ou código da campanha.');
          joinBtn.disabled = true;
          const res = await FB.joinCampaignByCode(rawVal);
          joinBtn.disabled = false;
          if (!res.ok) {
            if (res.needsAuth) state.pendingCampInvite = rawVal;
            toast(res.reason || 'Não foi possível entrar na campanha.');
            return;
          }
          state.pendingCampInvite = null;
          try { window.sessionStorage?.removeItem('ordem_pending_camp'); } catch (e) {}
          state.campaigns = await FB.listCampaigns();
          state.activeCampaignId = res.campaign.id;
          toast(`Você entrou na campanha "${res.campaign.name}"!`);
          renderCampaigns();
        };
        joinBtn.onclick = doJoin;
        joinInp.onkeydown = (e) => { if (e.key === 'Enter') doJoin(); };
      }
      const loginJoinBtn = container.querySelector('#camp-login-join');
      if (loginJoinBtn) {
        loginJoinBtn.onclick = async () => {
          if (joinInp && joinInp.value.trim()) {
            state.pendingCampInvite = joinInp.value.trim();
            try { window.sessionStorage?.setItem('ordem_pending_camp', state.pendingCampInvite); } catch (e) {}
          }
          const res = await FB.signInWithGoogle();
          if (!res.ok) toast(res.reason || 'Falha ao entrar com Google.');
        };
      }
      container.querySelectorAll('[data-open-camp]').forEach((b) => {
        b.onclick = () => {
          state.activeCampaignId = b.dataset.openCamp;
          renderCampaigns();
        };
      });
      container.querySelectorAll('[data-del-camp]').forEach((b) => {
        b.onclick = async () => {
          await FB.deleteCampaign(b.dataset.delCamp);
          state.campaigns = await FB.listCampaigns();
          toast('Campanha removida.');
          renderCampaigns();
        };
      });
      return;
    }

    // --- Segunda Seção: Gerenciamento da Campanha ---
    const camp = (state.campaigns || []).find((c) => c.id === state.activeCampaignId);
    if (!camp) {
      state.activeCampaignId = null;
      renderCampaigns();
      return;
    }

    const isGM = camp.gmUid === actor.uid;
    const combat = camp.combat || { round: 1, turnIdx: 0, combatants: [] };
    const isHttpUrl = window.location.protocol === 'http:' || window.location.protocol === 'https:';
    const baseHref = isHttpUrl && window.location.origin !== 'null'
      ? `${window.location.origin}${window.location.pathname}`
      : 'https://ordem-paranormal-dbb9b.web.app/';
    const shareUrl = `${baseHref}?cid=${encodeURIComponent(camp.id)}&camp=${encodeURIComponent(camp.code)}`;

    const prevSelAgent = container.querySelector('#camp-add-agent-sel')?.value || '';
    const prevSelThreat = container.querySelector('#cmb-threat-sel')?.value || '';

    if (state.subscribedCampaignId !== camp.id) {
      if (state.campaignUnsub) state.campaignUnsub();
      state.subscribedCampaignId = camp.id;
      state.campaignUnsub = FB.subscribeCampaign(camp.id, (updated) => {
        const idx = state.campaigns.findIndex((x) => x.id === updated.id);
        const prev = idx >= 0 ? state.campaigns[idx] : null;
        const sig = (c) => c ? JSON.stringify({ n: c.name, a: c.agents || [], m: c.members || [], cb: c.combat || {}, cl: c.clues || [], gm: c.gmNotes || '', rl: c.rolls || [], sc: c.scene || {}, ss: c.sessions || [] }) : '';
        const changed = sig(prev) !== sig(updated) || Boolean(prev?._cloudSynced) !== Boolean(updated._cloudSynced);
        if (idx >= 0) state.campaigns[idx] = updated;
        else state.campaigns.unshift(updated);
        if (changed && state.view === 'campaigns' && state.activeCampaignId === updated.id) {
          renderCampaigns();
        }
      });
    }

    container.innerHTML = `
      <div class="panel" style="margin-bottom:16px;">
        <div class="panel-header">
          <div>
            <h2 class="panel-title">
              ${esc(camp.name)}
              <span class="tag ${isGM ? 'tag-accent' : ''}">${isGM ? '👑 Mestre' : '🎭 Jogador'}</span>
              <span class="tag" style="margin-left:4px;">Código: ${esc(camp.code)}</span>
              ${camp._cloudSynced ? `<span class="tag" style="border-color:var(--success);color:var(--success);margin-left:4px;">☁ Online</span>` : `<span class="tag" title="Entre com Google para sincronizar na nuvem" style="margin-left:4px;">💾 Local</span>`}
            </h2>
            ${camp.desc ? `<div class="muted" style="font-size:12.5px;margin-top:4px;">${esc(camp.desc)}</div>` : ''}
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
            <input type="text" readonly value="${esc(shareUrl)}" id="camp-invite-link-inp" style="width:200px;font-size:11px;padding:5px 8px;" onclick="this.select()" />
            <button class="btn btn-sm btn-accent-outline" id="camp-copy-invite">📋 Copiar Link</button>
            <button class="btn btn-sm" id="camp-copy-code">🔑 Copiar Código</button>
            <button class="btn btn-sm" id="camp-back-list">← Voltar</button>
          </div>
        </div>
      </div>

      <div class="powers-layout">
        <!-- Coluna 1: Agentes da Campanha (Tempo Real) -->
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">🕵️ Agentes na Mesa (${(camp.agents || []).length})</h3>
            <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
              <select id="camp-add-agent-sel" style="width:auto;max-width:170px;">
                <option value="">-- Meu Banco Local --</option>
                ${(state.characters || []).map((ch) => `<option value="${esc(ch.id)}">${esc(ch.name)}</option>`).join('')}
              </select>
              <button class="btn btn-xs btn-primary" id="camp-add-agent-btn">+ Adicionar</button>
            </div>
          </div>

          ${(camp.agents || []).length === 0
            ? `<p class="muted" style="font-size:12.5px;">Nenhum agente adicionado à campanha ainda.</p>`
            : (camp.agents || []).map((ag) => {
                const d = computeDerived(ag);
                const isMine = ag.ownerUid ? ag.ownerUid === actor.uid : (state.characters || []).some((lc) => lc.id === ag.id);
                const canInspect = isGM || isMine;
                return `
                  <div class="ability-card">
                    <div class="ability-card-head">
                      <div>
                        <div style="display:flex;align-items:center;gap:8px;">${renderAvatarThumb(ag, 32)}<h4 style="margin:0;">${esc(ag.name)}</h4></div>
                        <div class="mono muted" style="font-size:11px;">
                          ${esc(d.cls.name)} · ${d.isSurvivor ? `Estágio ${d.stage}` : d.separateLevelNex ? `Nível ${d.level} · NEX ${ag.nex}%` : `NEX ${ag.nex}%`} · Jogador: ${esc(ag.ownerName || ag.player || 'Agente')}
                        </div>
                      </div>
                      <div style="display:flex;gap:5px;flex-wrap:wrap;">
                        ${canInspect ? `<button class="btn btn-xs btn-accent-outline" data-camp-open-ag="${esc(ag.id)}">${isMine ? '✏ Gerenciar Ficha' : '👁 Visualizar Ficha'}</button>` : ''}
                        ${isGM || isMine ? `<button class="btn btn-xs btn-danger" data-camp-rem-ag="${esc(ag.id)}">✕</button>` : ''}
                      </div>
                    </div>
                    ${(() => {
                      const pvCur = ag.pv ?? d.pvMax;
                      const isDying = pvCur <= 0;
                      const isBloodied = !isDying && pvCur <= Math.floor(d.pvMax / 2);
                      const isInsane = d.usePD ? (ag.pd ?? d.pdMax) <= 0 : (ag.san ?? d.sanMax) <= 0;
                      const condBadges = [];
                      if (isDying) condBadges.push('<span class="tag tag-danger">💀 Morrendo</span>');
                      else if (isBloodied) condBadges.push('<span class="tag tag-warn">🩸 Machucado</span>');
                      if (isInsane) condBadges.push(`<span class="tag tag-danger">🌀 ${d.usePD ? 'Perturbado' : 'Enlouquecendo'}</span>`);
                      (ag.conditions || []).forEach((cid) => {
                        const cObj = (D.CONDITIONS || []).find((x) => x.id === cid);
                        if (cObj) condBadges.push(`<span class="tag tag-danger" title="${esc(cObj.desc)}">⚠ ${esc(cObj.name)}</span>`);
                      });
                      const pvPct = Math.min(100, Math.max(0, Math.round((pvCur / Math.max(1, d.pvMax)) * 100)));
                      const peCur = ag.pe ?? d.peMax;
                      const pePct = Math.min(100, Math.max(0, Math.round((peCur / Math.max(1, d.peMax)) * 100)));
                      const sanCur = ag.san ?? d.sanMax;
                      const sanPct = Math.min(100, Math.max(0, Math.round((sanCur / Math.max(1, d.sanMax)) * 100)));
                      const pdCur = ag.pd ?? d.pdMax;
                      const pdPct = Math.min(100, Math.max(0, Math.round((pdCur / Math.max(1, d.pdMax)) * 100)));
                      const resHtml = canInspect
                        ? `<div class="camp-agent-bars">
                             <div class="camp-mini-bar">
                               <div class="camp-mini-bar-top"><span>PV</span><strong style="color:${isDying ? 'var(--danger)' : isBloodied ? 'var(--warning)' : 'inherit'};">${pvCur}/${d.pvMax}</strong></div>
                               <div class="vital-bar-track"><div class="vital-bar-fill" style="width:${pvPct}%;background:${isDying ? 'var(--danger)' : isBloodied ? 'var(--warning)' : 'var(--pv-color)'};"></div></div>
                             </div>
                             ${d.usePD
                               ? `<div class="camp-mini-bar">
                                    <div class="camp-mini-bar-top"><span>PD</span><strong style="color:${isInsane ? 'var(--danger)' : 'inherit'};">${pdCur}/${d.pdMax}</strong></div>
                                    <div class="vital-bar-track"><div class="vital-bar-fill" style="width:${pdPct}%;background:var(--pe-color);"></div></div>
                                  </div>`
                               : `<div class="camp-mini-bar">
                                    <div class="camp-mini-bar-top"><span>PE</span><strong>${peCur}/${d.peMax}</strong></div>
                                    <div class="vital-bar-track"><div class="vital-bar-fill" style="width:${pePct}%;background:var(--pe-color);"></div></div>
                                  </div>
                                  <div class="camp-mini-bar">
                                    <div class="camp-mini-bar-top"><span>SAN</span><strong style="color:${isInsane ? 'var(--danger)' : 'inherit'};">${sanCur}/${d.sanMax}</strong></div>
                                    <div class="vital-bar-track"><div class="vital-bar-fill" style="width:${sanPct}%;background:var(--san-color);"></div></div>
                                  </div>`}
                             <div class="camp-def-pill" title="Defesa">🛡 <strong>${d.defense}</strong></div>
                           </div>`
                        : `<div class="muted" style="font-size:11.5px;margin-top:4px;">Aliado ativo na missão.</div>`;
                      const condHtml = condBadges.length > 0
                        ? `<div class="badges-row" style="margin-top:6px;">${condBadges.join('')}</div>`
                        : '';
                      return resHtml + condHtml;
                    })()}
                  </div>
                `;
              }).join('')}
        </div>

        <!-- Coluna 2: Combate (Visível e Gerenciável APENAS pelo Mestre) -->
        <div class="panel">
          <div class="panel-header">
            <h3 class="panel-title">⚔ Combate & Iniciativa</h3>
            <span class="tag tag-accent">Rodada ${combat.round || 1}</span>
          </div>

          ${!isGM
            ? (combat.combatants || []).length === 0
              ? `<p class="muted" style="font-size:12.5px;">Nenhum participante no combate ainda.</p>`
              : (combat.combatants || []).map((cb, idx) => {
                  const isTurn = idx === (combat.turnIdx || 0);
                  return `
                    <div class="combat-row ${isTurn ? 'active-turn' : ''}">
                      <div>
                        <strong>${cb.kind === 'threat' ? '👹' : '🕵️'} ${esc(cb.name)}</strong>
                        <div class="mono muted" style="font-size:11px;">${cb.kind === 'threat' ? 'Ameaça' : 'Agente'}</div>
                      </div>
                      <span class="tag">Inic: ${cb.init || 0}</span>
                    </div>
                  `;
                }).join('')
            : `
              <div style="display:grid;gap:8px;margin-bottom:12px;padding:10px;background:var(--bg-card);border-radius:var(--radius-md);border:1px solid var(--border-subtle);">
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  <select id="cmb-threat-sel" style="flex:1;min-width:160px;">
                    <option value="">-- Adicionar Ameaça do Bestiário --</option>
                    ${getAllCreatures().map((cr) => `<option value="${esc(cr.id)}">${esc(cr.name)} (VD ${cr.vd} · PV ${cr.pv})</option>`).join('')}
                  </select>
                  <button class="btn btn-xs btn-primary" id="cmb-add-threat">+ Ameaça</button>
                </div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
                  <button class="btn btn-xs btn-accent-outline" id="cmb-add-all-agents">+ Agentes da Mesa</button>
                  <button class="btn btn-xs" id="cmb-sort-init">⇅ Ordenar Iniciativa</button>
                  <button class="btn btn-xs btn-primary" id="cmb-next-turn">⏭ Próximo Turno</button>
                  <button class="btn btn-xs btn-danger" id="cmb-area-dmg" title="Aplicar dano em área a múltiplos alvos">💥 Dano em Área</button>
                  <button class="btn btn-xs btn-danger" id="cmb-clear">Limpar</button>
                </div>
              </div>

              ${(combat.combatants || []).length === 0
                ? `<p class="muted" style="font-size:12.5px;">Nenhum participante no combate. Adicione ameaças ou agentes acima.</p>`
                : (combat.combatants || []).map((cb, idx) => {
                    const isTurn = idx === (combat.turnIdx || 0);
                    return `
                      <div class="combat-row ${isTurn ? 'active-turn' : ''}">
                        <div>
                          <strong>${cb.kind === 'threat' ? '👹' : '🕵️'} ${esc(cb.name)}</strong>
                          <div class="mono muted" style="font-size:11px;">
                            ${cb.kind === 'threat' ? `VD ${cb.vd} · Def ${cb.def} · ${esc(cb.attacks || '')}` : `Agente · Def ${cb.def}`}
                          </div>
                          ${(cb.effects || []).length > 0 ? `<div class="badges-row" style="margin-top:4px;">
                            ${(cb.effects || []).map((fx) => `<span class="tag tag-warn" style="font-size:10.5px;">⏱ ${esc(fx.name)} (${fx.rounds}r) <button class="btn btn-xs" style="padding:0 4px;margin-left:3px;" data-cb-rem-fx="${esc(cb.uid)}" data-fx-id="${esc(fx.id)}">✕</button></span>`).join('')}
                          </div>` : ''}
                        </div>
                        <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                          <label class="mono muted" style="font-size:11px;">Inic:
                            <input type="number" data-cb-init="${esc(cb.uid)}" value="${cb.init || 0}" style="width:50px;padding:3px;text-align:center;" />
                          </label>
                          ${cb.kind === 'threat'
                            ? `<div style="display:flex;gap:3px;align-items:center;">
                                 ${cb.creatureId ? `<button class="btn btn-xs btn-accent-outline" data-cb-sheet="${esc(cb.creatureId)}" title="Abrir Ficha da Ameaça">📄</button>` : ''}
                                 <button class="btn btn-xs" data-cb-hp="${esc(cb.uid)}" data-d="-10">-10</button>
                                 <button class="btn btn-xs" data-cb-hp="${esc(cb.uid)}" data-d="-5">-5</button>
                                 <span class="mono" style="font-size:12px;min-width:66px;text-align:center;color:${cb.pv <= 0 ? 'var(--danger)' : cb.pv <= Math.floor((cb.pvMax || 1) / 2) ? 'var(--warning)' : 'inherit'};">PV ${cb.pv}/${cb.pvMax}</span>
                                 <button class="btn btn-xs" data-cb-hp="${esc(cb.uid)}" data-d="5">+5</button>
                               </div>`
                            : ''}
                          <button class="btn btn-xs" data-cb-add-fx="${esc(cb.uid)}" title="Adicionar efeito temporário por rodadas">⏱ +Efeito</button>
                          <button class="btn btn-xs btn-danger" data-cb-del="${esc(cb.uid)}">✕</button>
                        </div>
                      </div>
                    `;
                  }).join('')}
            `}
        </div>
      </div>

      <!-- Feed de Rolagens da Mesa (Tempo Real) -->
      <div class="panel" style="margin-top:16px;">
        <div class="panel-header">
          <h3 class="panel-title">🎲 Rolagens da Mesa em Tempo Real</h3>
          ${isGM ? `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;"><input type="checkbox" id="camp-secret-roll-chk" ${state.secretRoll ? 'checked' : ''} style="width:auto;" /> 🔒 Rolagem Secreta</label>
            ${(camp.rolls || []).length > 0 ? `<button class="btn btn-xs btn-danger" id="camp-clear-rolls">🧹 Limpar Rolagens</button>` : ''}
          </div>` : ''}
        </div>
        ${(() => {
          const visibleRolls = (camp.rolls || []).filter((r) => isGM || !r.secret);
          if (visibleRolls.length === 0) return `<p class="muted" style="font-size:12.5px;margin:0;">Nenhuma rolagem registrada na mesa ainda.</p>`;
          return `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:8px;max-height:240px;overflow-y:auto;">
            ${visibleRolls.slice(0, 12).map((r) => `
              <div class="ability-card" style="margin:0;">
                <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;">
                  <strong style="font-size:12.5px;">${esc(r.label)}</strong>
                  <span class="tag tag-accent">${r.total}</span>
                </div>
                <div class="mono muted" style="font-size:11px;margin-top:3px;">
                  ${esc(r.charName || r.actorName || 'Agente')} · ${esc(r.formula)} → [${(r.rolls || []).join(', ')}]
                  ${r.critNote ? `· <span style="color:var(--accent);">${esc(r.critNote)}</span>` : ''}
                  ${r.secret ? `· <span class="tag" style="font-size:10px;">🔒 Secreta</span>` : ''}
                </div>
              </div>
            `).join('')}
          </div>`;
        })()}
      </div>

      <!-- Cena de Investigação & Furtividade (Tempo Real) -->
      ${(() => {
        const sc = camp.scene || { round: 1, alert: 'Normal' };
        const alerts = [
          { id: 'Normal', cls: '' },
          { id: 'Desconfiado', cls: 'tag-warn' },
          { id: 'Alerta', cls: 'tag-warn' },
          { id: 'Perseguido', cls: 'tag-danger' }
        ];
        const curAl = alerts.find((x) => x.id === sc.alert) || alerts[0];
        return `
          <div class="panel" style="margin-top:16px;">
            <div class="panel-header" style="margin-bottom:0;">
              <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
                <h3 class="panel-title">🔦 Cena de Investigação & Furtividade</h3>
                <span class="tag tag-accent">Rodada da Cena: ${sc.round || 1}</span>
                <span class="tag ${curAl.cls}">Alerta: ${esc(sc.alert || 'Normal')}</span>
              </div>
              ${isGM ? `<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;">
                <button class="btn btn-xs" data-sc-round="-1">-1 Rodada</button>
                <button class="btn btn-xs btn-primary" data-sc-round="1">+1 Rodada</button>
                <button class="btn btn-xs" data-sc-round="0" title="Reiniciar cena">↺</button>
                <select id="camp-scene-alert" style="width:auto;">
                  ${alerts.map((a) => `<option value="${a.id}" ${sc.alert === a.id ? 'selected' : ''}>Alerta: ${a.id}</option>`).join('')}
                </select>
              </div>` : ''}
            </div>
          </div>
        `;
      })()}

      <!-- Diário de Investigação & Pistas (Tempo Real) -->
      <div class="panel" style="margin-top:16px;">
        <div class="panel-header">
          <h3 class="panel-title">🕵️ Diário de Investigação & Pistas (${(camp.clues || []).length})</h3>
        </div>
        <div class="powers-layout">
          <div>
            <div style="display:grid;gap:8px;margin-bottom:12px;">
              <input type="text" id="clue-title-inp" placeholder="Título da pista ou anotação..." />
              <textarea id="clue-desc-inp" rows="2" placeholder="Detalhes da pista, local ou evidência..."></textarea>
              <button class="btn btn-xs btn-primary" id="clue-add-btn" style="justify-self:start;">+ Adicionar Pista Compartilhada</button>
            </div>
            ${
              (camp.clues || []).length === 0
                ? `<p class="muted" style="font-size:12.5px;">Nenhuma pista registrada na investigação ainda.</p>`
                : (camp.clues || []).map((cl) => `
                    <div class="ability-card">
                      <div class="ability-card-head">
                        <div>
                          <h4>🔍 ${esc(cl.title)}</h4>
                          <div class="mono muted" style="font-size:10.5px;">Por ${esc(cl.author || 'Agente')} · ${esc(cl.time || '')}</div>
                        </div>
                        ${isGM || cl.authorUid === actor.uid ? `<button class="btn btn-xs btn-danger" data-del-clue="${esc(cl.id)}">✕</button>` : ''}
                      </div>
                      ${cl.desc ? `<p style="margin:6px 0 0;font-size:12.5px;white-space:pre-wrap;">${esc(cl.desc)}</p>` : ''}
                    </div>
                  `).join('')
            }
          </div>
          ${
            isGM
              ? `<div>
                   <h4 style="margin:0 0 6px;font-size:13.5px;">🔒 Notas Privadas do Mestre</h4>
                   <p class="muted" style="font-size:11.5px;margin:0 0 8px;">Visível apenas para o Mestre (oculto para jogadores).</p>
                   <textarea id="camp-gm-notes" rows="6" placeholder="Segredos da cena, planos dos vilões, DTs ocultas...">${esc(camp.gmNotes || '')}</textarea>
                   <button class="btn btn-xs btn-accent-outline" id="camp-gm-notes-save" style="margin-top:8px;">💾 Salvar Notas do Mestre</button>
                 </div>`
              : `<div style="padding:18px;border:1px dashed var(--border-subtle);border-radius:var(--radius-md);text-align:center;">
                   <p class="muted" style="font-size:12.5px;margin:0;">Todas as pistas adicionadas aqui são sincronizadas em tempo real para todos os membros da mesa.</p>
                 </div>`
          }
        </div>
      </div>

      <!-- Histórico de Sessões & Marcos da Campanha -->
      <div class="panel" style="margin-top:16px;">
        <div class="panel-header">
          <h3 class="panel-title">📖 Histórico de Sessões (${(camp.sessions || []).length})</h3>
        </div>
        ${isGM ? `
          <div style="display:grid;gap:8px;margin-bottom:12px;">
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <input type="text" id="sess-title-inp" placeholder="Ex: Sessão 01 — A Mansão" style="flex:2;min-width:180px;" />
              <input type="text" id="sess-date-inp" placeholder="Data (ex: 04/12)" style="flex:1;min-width:110px;" />
            </div>
            <textarea id="sess-sum-inp" rows="2" placeholder="Resumo dos acontecimentos, NPCs encontrados, NEX/XP..."></textarea>
            <button class="btn btn-xs btn-primary" id="sess-add-btn" style="justify-self:start;">+ Registrar Sessão</button>
          </div>
        ` : ''}
        ${
          (camp.sessions || []).length === 0
            ? `<p class="muted" style="font-size:12.5px;margin:0;">Nenhuma sessão registrada ainda.</p>`
            : (camp.sessions || []).map((s) => `
                <div class="ability-card">
                  <div class="ability-card-head">
                    <div>
                      <h4>📅 ${esc(s.title)}</h4>
                      ${s.date ? `<div class="mono muted" style="font-size:10.5px;">${esc(s.date)}</div>` : ''}
                    </div>
                    ${isGM ? `<button class="btn btn-xs btn-danger" data-del-sess="${esc(s.id)}">✕</button>` : ''}
                  </div>
                  ${s.summary ? `<p style="margin:6px 0 0;font-size:12.5px;white-space:pre-wrap;">${esc(s.summary)}</p>` : ''}
                </div>
              `).join('')
        }
      </div>
    `;

    container.querySelector('#camp-back-list').onclick = () => {
      state.activeCampaignId = null;
      renderCampaigns();
    };
    container.querySelector('#camp-copy-invite').onclick = async () => {
      try {
        if (navigator.clipboard) await navigator.clipboard.writeText(shareUrl);
      } catch (e) { /* ignore */ }
      toast('Link de convite copiado!');
    };
    const copyCodeBtn = container.querySelector('#camp-copy-code');
    if (copyCodeBtn) {
      copyCodeBtn.onclick = async () => {
        try {
          if (navigator.clipboard) await navigator.clipboard.writeText(camp.code);
        } catch (e) { /* ignore */ }
        toast(`Código ${camp.code} copiado!`);
      };
    }

    if (prevSelAgent) {
      const selAg = container.querySelector('#camp-add-agent-sel');
      if (selAg) selAg.value = prevSelAgent;
    }
    if (prevSelThreat) {
      const selTh = container.querySelector('#cmb-threat-sel');
      if (selTh) selTh.value = prevSelThreat;
    }

    container.querySelector('#camp-add-agent-btn').onclick = async () => {
      const aid = container.querySelector('#camp-add-agent-sel').value;
      const ch = (state.characters || []).find((x) => x.id === aid);
      if (!ch) return toast('Selecione um agente do seu banco local.');
      const nextAgents = [...(camp.agents || [])];
      const payload = { ...ch, ownerUid: actor.uid, ownerName: actor.name, syncedAt: Date.now() };
      const idx = nextAgents.findIndex((a) => a.id === ch.id);
      if (idx >= 0) nextAgents[idx] = payload;
      else nextAgents.push(payload);
      const updated = await FB.updateCampaign(camp.id, { agents: nextAgents });
      if (updated) {
        const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
        if (cIdx >= 0) state.campaigns[cIdx] = updated;
        if (updated._cloudError) toast(`Salvo localmente (Nuvem: ${updated._cloudError}).`);
        else toast(`${ch.name} adicionado à campanha!`);
      }
      renderCampaigns();
    };

    container.querySelectorAll('[data-camp-open-ag]').forEach((b) => {
      b.onclick = () => {
        const ag = (camp.agents || []).find((a) => a.id === b.dataset.campOpenAg);
        if (!ag) return;
        const isMineAg = ag.ownerUid ? ag.ownerUid === actor.uid : (state.characters || []).some((lc) => lc.id === ag.id);
        if (isMineAg) {
          state.campaignPreviewAgent = null;
          state.campaignPreviewCampId = null;
          const localIdx = state.characters.findIndex((c) => c.id === ag.id);
          if (localIdx >= 0) {
            state.characters[localIdx] = { ...ag };
          } else {
            state.characters.unshift({ ...ag });
          }
        } else {
          if (!isGM) return;
          state.campaignPreviewAgent = JSON.parse(JSON.stringify(ag));
          state.campaignPreviewCampId = camp.id;
        }
        state.activeId = ag.id;
        state.sheetTab = 'overview';
        setView('sheet');
      };
    });

    const clearRollsBtn = container.querySelector('#camp-clear-rolls');
    if (clearRollsBtn) {
      clearRollsBtn.onclick = async () => {
        const updated = await FB.updateCampaign(camp.id, { rolls: [] });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        toast('Rolagens da mesa limpas.');
        renderCampaigns();
      };
    }

    container.querySelectorAll('[data-sc-round]').forEach((b) => {
      b.onclick = async () => {
        const curSc = camp.scene || { round: 1, alert: 'Normal' };
        const dVal = Number(b.dataset.scRound);
        const nextRound = dVal === 0 ? 1 : Math.max(1, (curSc.round || 1) + dVal);
        const updated = await FB.updateCampaign(camp.id, { scene: { ...curSc, round: nextRound } });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        renderCampaigns();
      };
    });

    const scAlertSel = container.querySelector('#camp-scene-alert');
    if (scAlertSel) {
      scAlertSel.onchange = async () => {
        const curSc = camp.scene || { round: 1, alert: 'Normal' };
        const updated = await FB.updateCampaign(camp.id, { scene: { ...curSc, alert: scAlertSel.value } });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        renderCampaigns();
      };
    }

    const addSessBtn = container.querySelector('#sess-add-btn');
    if (addSessBtn) {
      addSessBtn.onclick = async () => {
        const title = (container.querySelector('#sess-title-inp')?.value || '').trim();
        const date = (container.querySelector('#sess-date-inp')?.value || '').trim();
        const summary = (container.querySelector('#sess-sum-inp')?.value || '').trim();
        if (!title) return toast('Informe o título da sessão.');
        const nextSess = [{ id: uid('sess'), title, date, summary }, ...(camp.sessions || [])];
        const updated = await FB.updateCampaign(camp.id, { sessions: nextSess });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        toast('Sessão registrada!');
        renderCampaigns();
      };
    }

    container.querySelectorAll('[data-del-sess]').forEach((b) => {
      b.onclick = async () => {
        const nextSess = (camp.sessions || []).filter((s) => s.id !== b.dataset.delSess);
        const updated = await FB.updateCampaign(camp.id, { sessions: nextSess });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        renderCampaigns();
      };
    });

    const campSecChk = container.querySelector('#camp-secret-roll-chk');
    if (campSecChk) {
      campSecChk.onchange = () => {
        state.secretRoll = campSecChk.checked;
        const dSec = document.getElementById('dice-secret-chk');
        if (dSec) dSec.checked = state.secretRoll;
      };
    }

    const addClueBtn = container.querySelector('#clue-add-btn');
    if (addClueBtn) {
      addClueBtn.onclick = async () => {
        const tInp = container.querySelector('#clue-title-inp');
        const dInp = container.querySelector('#clue-desc-inp');
        const title = (tInp?.value || '').trim();
        const desc = (dInp?.value || '').trim();
        if (!title) return toast('Informe o título da pista.');
        const nextClues = [
          {
            id: uid('clue'),
            title,
            desc,
            author: actor.name,
            authorUid: actor.uid,
            time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
          },
          ...(camp.clues || [])
        ];
        const updated = await FB.updateCampaign(camp.id, { clues: nextClues });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        toast('Pista adicionada ao diário!');
        renderCampaigns();
      };
    }

    container.querySelectorAll('[data-del-clue]').forEach((b) => {
      b.onclick = async () => {
        const nextClues = (camp.clues || []).filter((c) => c.id !== b.dataset.delClue);
        const updated = await FB.updateCampaign(camp.id, { clues: nextClues });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        renderCampaigns();
      };
    });

    const saveGmNotesBtn = container.querySelector('#camp-gm-notes-save');
    if (saveGmNotesBtn) {
      saveGmNotesBtn.onclick = async () => {
        const notesVal = container.querySelector('#camp-gm-notes')?.value || '';
        const updated = await FB.updateCampaign(camp.id, { gmNotes: notesVal });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        toast('Notas privadas do Mestre salvas!');
      };
    }

    container.querySelectorAll('[data-camp-rem-ag]').forEach((b) => {
      b.onclick = async () => {
        const nextAgents = (camp.agents || []).filter((a) => a.id !== b.dataset.campRemAg);
        const updated = await FB.updateCampaign(camp.id, { agents: nextAgents });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
        }
        renderCampaigns();
      };
    });

    if (isGM) {
      const saveCombat = async (nextCombat) => {
        const updated = await FB.updateCampaign(camp.id, { combat: nextCombat });
        if (updated) {
          const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
          if (cIdx >= 0) state.campaigns[cIdx] = updated;
          if (updated._cloudError) toast(`Erro na nuvem: ${updated._cloudError}`);
        }
        renderCampaigns();
      };

      container.querySelector('#cmb-add-threat').onclick = () => {
        const tid = container.querySelector('#cmb-threat-sel').value;
        const t = getAllCreatures().find((x) => x.id === tid);
        if (!t) return toast('Selecione uma ameaça.');
        const initRoll = Math.floor(Math.random() * 20) + 1;
        const next = {
          ...combat,
          combatants: [...(combat.combatants || []), {
            uid: uid('cb'),
            creatureId: t.id,
            kind: 'threat',
            name: t.name,
            vd: t.vd,
            def: t.def,
            pv: t.pv,
            pvMax: t.pv,
            attacks: t.attacks || '',
            init: initRoll
          }]
        };
        saveCombat(next);
      };

      container.querySelector('#cmb-add-all-agents').onclick = () => {
        const cur = [...(combat.combatants || [])];
        for (const ag of camp.agents || []) {
          if (cur.some((c) => c.agentId === ag.id)) continue;
          const d = computeDerived(ag);
          const initBonus = Number(ag.skills?.iniciativa?.tier || 0) + Number(ag.skills?.iniciativa?.other || 0);
          const initRoll = Math.floor(Math.random() * 20) + 1 + initBonus;
          cur.push({
            uid: uid('cb'),
            agentId: ag.id,
            kind: 'agent',
            name: ag.name,
            def: d.defense,
            init: initRoll
          });
        }
        saveCombat({ ...combat, combatants: cur });
      };

      container.querySelector('#cmb-sort-init').onclick = () => {
        const sorted = [...(combat.combatants || [])].sort((a, b) => (b.init || 0) - (a.init || 0));
        saveCombat({ ...combat, turnIdx: 0, combatants: sorted });
      };

      container.querySelector('#cmb-next-turn').onclick = () => {
        const len = (combat.combatants || []).length;
        if (!len) return;
        let nextIdx = (combat.turnIdx || 0) + 1;
        let nextRound = combat.round || 1;
        let nextCombatants = combat.combatants || [];
        if (nextIdx >= len) {
          nextIdx = 0;
          nextRound += 1;
          const expired = [];
          nextCombatants = nextCombatants.map((c) => {
            if (!c.effects || c.effects.length === 0) return c;
            const kept = [];
            for (const fx of c.effects) {
              const r = (Number(fx.rounds) || 1) - 1;
              if (r <= 0) expired.push(`${fx.name} em ${c.name}`);
              else kept.push({ ...fx, rounds: r });
            }
            return { ...c, effects: kept };
          });
          if (expired.length) toast(`Efeitos expirados: ${expired.join(', ')}`);
        }
        saveCombat({ ...combat, round: nextRound, turnIdx: nextIdx, combatants: nextCombatants });
      };

      const areaBtn = container.querySelector('#cmb-area-dmg');
      if (areaBtn) {
        areaBtn.onclick = () => {
          const list = combat.combatants || [];
          if (!list.length) return toast('Adicione participantes ao combate primeiro.');
          const modal = document.getElementById('modal-interlude');
          const body = document.getElementById('modal-interlude-body');
          body.innerHTML = `
            <div class="modal-header">
              <div>
                <h2 style="margin:0;font-size:17px;">💥 Dano em Área / Múltiplos Alvos</h2>
                <p class="muted" style="font-size:12px;margin:4px 0 0;">Marque os alvos atingidos e aplique dano total ou metade.</p>
              </div>
              <button class="btn btn-sm" id="ar-close">✕</button>
            </div>
            <div style="display:grid;gap:10px;margin-top:10px;">
              <div>
                <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Dano Total da Área</label>
                <input type="number" id="ar-dmg" min="1" value="15" />
              </div>
              <div style="max-height:220px;overflow-y:auto;display:grid;gap:6px;">
                ${list.map((c) => `
                  <label style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border:1px solid var(--border-subtle);border-radius:6px;cursor:pointer;">
                    <span style="display:flex;align-items:center;gap:8px;">
                      <input type="checkbox" class="ar-chk" value="${esc(c.uid)}" checked style="width:auto;" />
                      <strong>${c.kind === 'threat' ? '👹' : '🕵️'} ${esc(c.name)}</strong>
                    </span>
                    <span class="mono muted" style="font-size:11px;">${c.kind === 'threat' ? `PV ${c.pv}/${c.pvMax}` : 'Agente'}</span>
                  </label>
                `).join('')}
              </div>
              <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
                <button class="btn btn-sm" id="ar-cancel">Cancelar</button>
                <button class="btn btn-sm btn-accent-outline" id="ar-half">Aplicar Metade</button>
                <button class="btn btn-sm btn-danger" id="ar-full">Aplicar Dano Total</button>
              </div>
            </div>
          `;
          modal.classList.add('open');
          const closeAr = () => modal.classList.remove('open');
          body.querySelector('#ar-close').onclick = closeAr;
          body.querySelector('#ar-cancel').onclick = closeAr;
          const applyArea = (factor) => {
            const raw = Math.max(0, Number(body.querySelector('#ar-dmg').value) || 0);
            const dmg = Math.floor(raw * factor);
            const selected = new Set([...body.querySelectorAll('.ar-chk:checked')].map((el) => el.value));
            if (selected.size === 0) return toast('Selecione ao menos um alvo.');
            const nextList = list.map((c) => {
              if (!selected.has(c.uid) || c.kind !== 'threat') return c;
              return { ...c, pv: Math.max(0, (c.pv ?? c.pvMax) - dmg) };
            });
            const selectedAgentIds = new Set(
              list.filter((c) => selected.has(c.uid) && c.kind === 'agent' && c.agentId).map((c) => c.agentId)
            );
            let nextAgents = camp.agents || [];
            if (selectedAgentIds.size > 0) {
              nextAgents = nextAgents.map((ag) => {
                if (!selectedAgentIds.has(ag.id)) return ag;
                const dAg = computeDerived(ag);
                const curPv = ag.pv ?? dAg.pvMax;
                const nextPv = Math.max(0, curPv - dmg);
                const localAg = (state.characters || []).find((lc) => lc.id === ag.id);
                if (localAg) {
                  localAg.pv = nextPv;
                  FB.saveCharacter(localAg).catch(() => {});
                }
                return { ...ag, pv: nextPv, syncedAt: Date.now() };
              });
            }
            closeAr();
            toast(`Aplicado ${dmg} de dano em ${selected.size} alvo(s) (${factor === 0.5 ? 'metade' : 'total'}).`);
            FB.updateCampaign(camp.id, { combat: { ...combat, combatants: nextList }, agents: nextAgents }).then((updated) => {
              if (updated) {
                const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
                if (cIdx >= 0) state.campaigns[cIdx] = updated;
              }
              renderCampaigns();
            });
          };
          body.querySelector('#ar-half').onclick = () => applyArea(0.5);
          body.querySelector('#ar-full').onclick = () => applyArea(1);
        };
      }

      container.querySelector('#cmb-clear').onclick = () => {
        saveCombat({ round: 1, turnIdx: 0, combatants: [] });
      };

      container.querySelectorAll('[data-cb-init]').forEach((inp) => {
        inp.onchange = () => {
          const nextList = (combat.combatants || []).map((c) => c.uid === inp.dataset.cbInit ? { ...c, init: Number(inp.value) || 0 } : c);
          saveCombat({ ...combat, combatants: nextList });
        };
      });

      container.querySelectorAll('[data-cb-hp]').forEach((b) => {
        b.onclick = () => {
          const nextList = (combat.combatants || []).map((c) => {
            if (c.uid !== b.dataset.cbHp) return c;
            return { ...c, pv: Math.max(0, Math.min(c.pvMax, (c.pv ?? c.pvMax) + Number(b.dataset.d))) };
          });
          saveCombat({ ...combat, combatants: nextList });
        };
      });

      container.querySelectorAll('[data-cb-sheet]').forEach((b) => {
        b.onclick = () => {
          const found = getAllCreatures().find((x) => x.id === b.dataset.cbSheet);
          if (found) openCreatureSheetModal(found);
        };
      });

      container.querySelectorAll('[data-cb-add-fx]').forEach((b) => {
        b.onclick = () => {
          const targetUid = b.dataset.cbAddFx;
          const targetCb = (combat.combatants || []).find((c) => c.uid === targetUid);
          if (!targetCb) return;
          const modal = document.getElementById('modal-interlude');
          const body = document.getElementById('modal-interlude-body');
          const presets = ['Sangrando', 'Em Chamas', 'Envenenado', 'Atordoado', 'Fraco', 'Ritual Ativo'];
          body.innerHTML = `
            <div class="modal-header">
              <div>
                <h2 style="margin:0;font-size:17px;">⏱ Adicionar Efeito: ${esc(targetCb.name)}</h2>
                <p class="muted" style="font-size:12px;margin:4px 0 0;">O contador diminui automaticamente a cada nova rodada do combate.</p>
              </div>
              <button class="btn btn-sm" id="fx-close">✕</button>
            </div>
            <div style="display:grid;gap:10px;margin-top:10px;">
              <div style="display:flex;gap:6px;flex-wrap:wrap;">
                ${presets.map((p) => `<button class="btn btn-xs" data-fx-pre="${esc(p)}">${esc(p)}</button>`).join('')}
              </div>
              <div style="display:grid;grid-template-columns:2fr 1fr;gap:8px;">
                <div>
                  <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Nome do Efeito</label>
                  <input type="text" id="fx-name" value="Sangrando" />
                </div>
                <div>
                  <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Rodadas</label>
                  <input type="number" id="fx-rounds" min="1" value="3" />
                </div>
              </div>
              <div style="display:flex;justify-content:flex-end;gap:8px;">
                <button class="btn btn-sm" id="fx-cancel">Cancelar</button>
                <button class="btn btn-sm btn-primary" id="fx-save">+ Aplicar Efeito</button>
              </div>
            </div>
          `;
          modal.classList.add('open');
          const closeFx = () => modal.classList.remove('open');
          body.querySelector('#fx-close').onclick = closeFx;
          body.querySelector('#fx-cancel').onclick = closeFx;
          body.querySelectorAll('[data-fx-pre]').forEach((pb) => {
            pb.onclick = () => { body.querySelector('#fx-name').value = pb.dataset.fxPre; };
          });
          body.querySelector('#fx-save').onclick = () => {
            const fxName = (body.querySelector('#fx-name').value || '').trim();
            if (!fxName) return toast('Informe o nome do efeito.');
            const fxRounds = Math.max(1, parseInt(body.querySelector('#fx-rounds').value || '3', 10) || 3);
            const nextList = (combat.combatants || []).map((c) => {
              if (c.uid !== targetUid) return c;
              return { ...c, effects: [...(c.effects || []), { id: uid('fx'), name: fxName, rounds: fxRounds }] };
            });
            closeFx();
            saveCombat({ ...combat, combatants: nextList });
          };
        };
      });

      container.querySelectorAll('[data-cb-rem-fx]').forEach((b) => {
        b.onclick = () => {
          const nextList = (combat.combatants || []).map((c) => {
            if (c.uid !== b.dataset.cbRemFx) return c;
            return { ...c, effects: (c.effects || []).filter((fx) => fx.id !== b.dataset.fxId) };
          });
          saveCombat({ ...combat, combatants: nextList });
        };
      });

      container.querySelectorAll('[data-cb-del]').forEach((b) => {
        b.onclick = () => {
          const nextList = (combat.combatants || []).filter((c) => c.uid !== b.dataset.cbDel);
          saveCombat({ ...combat, turnIdx: 0, combatants: nextList });
        };
      });
    }
  }


  function openGmScreenModal() {
    const modal = document.getElementById('modal-gm-screen');
    const body = document.getElementById('modal-gm-screen-body');
    if (!modal || !body) return;
    body.innerHTML = `
      <div class="modal-header">
        <div>
          <h2 style="margin:0;font-size:18px;">🛡 Escudo do Mestre — Referência Rápida</h2>
          <p class="muted" style="font-size:12px;margin:4px 0 0;">DTs, Ações de Combate, Cobertura e Limites de Patente (OPRPG).</p>
        </div>
        <button class="btn btn-sm" id="gm-scr-close">✕</button>
      </div>
      <div style="display:grid;gap:12px;max-height:70vh;overflow-y:auto;margin-top:10px;">
        <div class="ability-card">
          <h4>🎯 Dificuldades (DTs) de Testes</h4>
          <div class="mono" style="font-size:12px;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:6px;margin-top:6px;">
            <div>Fácil: <strong>10</strong></div>
            <div>Média: <strong>15</strong></div>
            <div>Difícil: <strong>20</strong></div>
            <div>Muito Difícil: <strong>25</strong></div>
            <div>Formidável: <strong>30</strong></div>
            <div>Quase Impossível: <strong>35+</strong></div>
          </div>
          <p class="muted" style="font-size:11.5px;margin:6px 0 0;">Ajuda: aliado treinado rola teste (DT 10 dá +1, +1 por cada 10 acima). Flanquear: +2 em testes de ataque corpo a corpo.</p>
        </div>

        <div class="ability-card">
          <h4>⚔ Ações de Combate & Cobertura</h4>
          <p style="font-size:12px;margin:4px 0;"><strong>Turno padrão:</strong> 1 Ação Padrão + 1 Ação de Movimento (ou 1 Ação Completa) + Ações Livres + 1 Reação Especial por rodada (Esquiva: +Reflexos na Def; Bloqueio: +Fortitude em RD; Contra-ataque: se errar CaC).</p>
          <p class="muted" style="font-size:11.5px;margin:4px 0 0;"><strong>Cobertura Leve:</strong> +5 Defesa · <strong>Cobertura Total:</strong> não pode ser alvo direto · <strong>Camuflagem Leve:</strong> 20% falha · <strong>Camuflagem Total:</strong> 50% falha.</p>
        </div>

        <div class="ability-card">
          <h4>🎖 Patentes & Limite de Categoria</h4>
          <div class="mono" style="font-size:11.5px;display:grid;gap:4px;margin-top:6px;">
            ${(D.PATENTES || []).map((p) => `<div><strong>${esc(p.name)}</strong> — Crédito: ${esc(p.credit)} · Limites: I(${p.limits?.I ?? 0}) II(${p.limits?.II ?? 0}) III(${p.limits?.III ?? 0}) IV(${p.limits?.IV ?? 0})</div>`).join('')}
          </div>
        </div>
      </div>
    `;
    modal.classList.add('open');
    body.querySelector('#gm-scr-close').onclick = () => modal.classList.remove('open');
  }

  // =========================================================================
  // INICIALIZAÇÃO
  // =========================================================================
  async function bootstrap() {
    await FB.init();
    FB.onAuthChange(async (user) => {
      updateSyncBadge();
      state.characters = await FB.listCharacters();
      state.customCreatures = await FB.listCustomCreatures();
      if (user && state.pendingCampInvite) {
        const joined = await FB.joinCampaignByCode(state.pendingCampInvite);
        if (joined.ok) {
          state.pendingCampInvite = null;
          try { window.sessionStorage?.removeItem('ordem_pending_camp'); } catch (e) {}
          state.campaigns = await FB.listCampaigns();
          state.activeCampaignId = joined.campaign.id;
          toast(`Direcionado para a campanha "${joined.campaign.name}"!`);
          setView('campaigns');
          return;
        } else {
          state.pendingCampInvite = null;
          try { window.sessionStorage?.removeItem('ordem_pending_camp'); } catch (e) {}
          toast(joined.reason || 'Não foi possível entrar na campanha.');
          setView('campaigns');
          return;
        }
      }
      state.campaigns = await FB.listCampaigns();
      if (state.view === 'library') renderLibrary();
      else if (state.view === 'creatures') renderCreatures();
      else if (state.view === 'campaigns') renderCampaigns();
    });
    updateSyncBadge();

    let list = await FB.listCharacters();
    const purgedSampleIds = new Set(['agent_sample_arthur', 'agent_sample_dante']);
    for (const sid of purgedSampleIds) {
      if ((list || []).some((c) => c.id === sid)) await FB.deleteCharacter(sid);
    }
    list = (list || []).filter((c) => !purgedSampleIds.has(c.id));
    state.characters = list;
    state.customCreatures = await FB.listCustomCreatures();
    state.campaigns = await FB.listCampaigns();
    let autoOpenCampaign = false;
    try {
      const params = new URLSearchParams(window.location.search);
      const hashParams = new URLSearchParams((window.location.hash || '').replace(/^#/, ''));
      const urlCamp = params.get('camp') || hashParams.get('camp') || '';
      const urlCid = params.get('cid') || hashParams.get('cid') || '';
      const savedPending = window.sessionStorage ? window.sessionStorage.getItem('ordem_pending_camp') : '';
      const inviteToken = urlCid || urlCamp || savedPending || '';
      if (inviteToken) {
        state.pendingCampInvite = inviteToken;
        if (window.sessionStorage) window.sessionStorage.setItem('ordem_pending_camp', inviteToken);
        const joined = await FB.joinCampaignByCode(inviteToken);
        if (joined.ok) {
          state.pendingCampInvite = null;
          if (window.sessionStorage) window.sessionStorage.removeItem('ordem_pending_camp');
          state.campaigns = await FB.listCampaigns();
          state.activeCampaignId = joined.campaign.id;
          autoOpenCampaign = true;
          toast(`Direcionado para a campanha "${joined.campaign.name}"!`);
        } else {
          autoOpenCampaign = true;
          if (!joined.needsAuth) {
            toast(joined.reason || 'Não foi possível entrar na campanha.');
          }
        }
      }
    } catch (e) { /* ignore */ }

    document.querySelectorAll('.nav-pill').forEach((btn) => {
      btn.onclick = () => {
        if (btn.disabled) return;
        if (btn.dataset.view === 'creator') initCreatorState();
        setView(btn.dataset.view);
      };
    });

    const gmScreenBtn = document.getElementById('btn-gm-screen');
    if (gmScreenBtn) gmScreenBtn.onclick = () => openGmScreenModal();
    const diceSecChk = document.getElementById('dice-secret-chk');
    if (diceSecChk) {
      diceSecChk.onchange = () => { state.secretRoll = diceSecChk.checked; };
    }
    const siteThemeBtn = document.getElementById('btn-site-theme');
    if (siteThemeBtn) siteThemeBtn.onclick = () => openThemeModal('site');
    document.getElementById('btn-quick-roll').onclick = () => rollOrdemDice(1, 0, 'Rolagem Livre (1d20)');
    document.getElementById('btn-firebase-cfg').onclick = openFirebaseModal;
    document.getElementById('dice-drawer-toggle').onclick = () => document.getElementById('dice-drawer').classList.toggle('collapsed');
    document.getElementById('dice-drawer-close').onclick = () => document.getElementById('dice-drawer').classList.add('collapsed');
    document.getElementById('dice-drawer-clear').onclick = () => {
      state.rollLog = [];
      renderDiceDrawer(false);
    };

    document.querySelectorAll('.modal-backdrop').forEach((bd) => {
      bd.addEventListener('click', (e) => {
        if (e.target === bd) bd.classList.remove('open');
      });
    });

    renderDiceDrawer(false);
    setView(autoOpenCampaign ? 'campaigns' : 'library');
  }

  document.addEventListener('DOMContentLoaded', bootstrap);
})();
