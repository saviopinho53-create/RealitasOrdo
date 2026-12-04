(function () {
  "use strict";

  const DATA = window.ORDEM_DATA;

  const state = {
    view: "library",
    sheetTab: "overview",
    agents: [],
    activeAgentId: null,
    filters: {
      search: "",
      classFilter: "all",
      modeFilter: "all"
    },
    wizardStep: 0,
    wizardOriginFilter: "all",
    wizardOriginSearch: "",
    gearCatalogTab: "weapons",
    gearCatalogSearch: "",
    wizardDraft: createDefaultDraft(),
    diceLog: [],
    levelUpSession: null
  };

  const WIZARD_STEPS = [
    "01. Conceito & Regra",
    "02. Atributos",
    "03. Origem",
    "04. Classe & Trilha",
    "05. Perícias & Arsenal",
    "06. Identidade & Revisão"
  ];

  function createDefaultDraft() {
    return {
      id: "ag_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6),
      name: "",
      player: "",
      concept: "",
      ruleMode: "standard", // "standard" | "no_sanity"
      nex0Mode: false,
      classId: "combatente",
      nex: 5,
      stage: 1,
      trailId: "",
      affinity: "",
      attributes: { agi: 1, for: 1, int: 1, pre: 1, vig: 1 },
      originId: "investigador",
      originCustomSkills: [],
      professionLabel: "",
      trainedSkills: [],
      skillDegrees: {}, // { [skillName]: 1 | 2 | 3 } -> treinado, veterano, expert
      pickedPowers: [],
      pickedParanormalPowers: [],
      pickedRituals: [],
      weapons: [],
      protections: [],
      items: [],
      cursedItems: [],
      patentPp: 0,
      conditions: [],
      currentPv: null,
      currentPe: null,
      currentSan: null,
      currentPd: null,
      tempPv: 0,
      tempPe: 0,
      tempSan: 0,
      tempPd: 0,
      appearance: "",
      personality: "",
      history: "",
      objective: "",
      notes: ""
    };
  }

  /* ==========================================================================
     CÁLCULOS DE REGRAS (LIVRO BASE v1.3 + SOBREVIVENDO AO HORROR)
     ========================================================================== */
  function getPeLimitPerTurn(agent) {
    if (agent.classId === "sobrevivente") return 1;
    if (agent.nex0Mode) return 1;
    const nex = Number(agent.nex || 5);
    let limit = Math.max(1, Math.floor(nex / 5));
    const hasDedication =
      (agent.originId === "universitario") ||
      (agent.pickedPowers || []).some((p) => p.includes("Dedicação"));
    if (hasDedication) limit += 1;
    return limit;
  }

  function getRitualDt(agent) {
    const pre = Number(agent.attributes?.pre || 1);
    const peLimit = getPeLimitPerTurn(agent);
    let dt = 10 + peLimit + pre;
    if ((agent.pickedPowers || []).some((p) => p.includes("Especialista em Elemento"))) dt += 2;
    if (agent.classId === "ocultista" && agent.trailId === "graduado" && Number(agent.nex) >= 65) dt += 5;
    if ((agent.pickedPowers || []).some((p) => p.includes("Traçado Conjuratório"))) dt += 2;
    return dt;
  }

  function computeDerivedStats(agent) {
    const cls = DATA.CLASSES[agent.classId] || DATA.CLASSES.combatente;
    const vig = Number(agent.attributes?.vig || 1);
    const pre = Number(agent.attributes?.pre || 1);
    const intVal = Number(agent.attributes?.int || 1);
    const agi = Number(agent.attributes?.agi || 1);
    const forVal = Number(agent.attributes?.for || 1);

    const isSurvivor = cls.isSurvivor || agent.classId === "sobrevivente";
    const steps = isSurvivor
      ? Math.max(0, Number(agent.stage || 1) - 1)
      : Math.max(0, Math.floor((Number(agent.nex || 5) - 5) / 5));

    const nexMultiplier5 = isSurvivor
      ? Number(agent.stage || 1)
      : Math.max(1, Math.floor(Number(agent.nex || 5) / 5));

    const nexMultiplier10 = isSurvivor
      ? Math.max(1, Math.ceil(Number(agent.stage || 1) / 2))
      : Math.max(1, Math.floor(Number(agent.nex || 5) / 10));

    let maxPv = cls.pvBase + steps * (cls.pvPerStep + vig);
    if (agent.originId === "desgarrado") maxPv += nexMultiplier5;
    if (agent.originId === "mergulhador") maxPv += 5;
    if ((agent.pickedPowers || []).some((p) => p.includes("Vitalidade Reforçada"))) maxPv += nexMultiplier5;
    if ((agent.pickedParanormalPowers || []).some((p) => p.includes("Sangue de Ferro"))) maxPv += 2 * nexMultiplier5;
    if (agent.classId === "combatente" && agent.trailId === "tropa_choque" && Number(agent.nex) >= 10) {
      maxPv += nexMultiplier5;
    }
    if (!isSurvivor && agent.classId === "combatente" && agent.trailId === "monstruoso" && agent.affinity === "Morte" && Number(agent.nex) >= 10) {
      maxPv += forVal;
    }

    const useIntForPe = (agent.pickedPowers || []).some((p) => p.includes("Racionalidade Inflexível"));
    const peAttr = useIntForPe ? intVal : pre;

    const noSanity = agent.ruleMode === "no_sanity";
    let maxPe = 0;
    let maxSan = 0;
    let maxPd = 0;

    if (noSanity) {
      maxPd = cls.pdBase + steps * (cls.pdPerStep + peAttr);
      if (agent.originId === "universitario") maxPd += 1 + Math.floor(Math.max(0, Number(agent.nex || 5) - 15) / 10);
      if ((agent.pickedPowers || []).some((p) => p.includes("Personalidade Esotérica"))) maxPd += 3;
      if ((agent.pickedPowers || []).some((p) => p.includes("Vontade Inabalável"))) maxPd += nexMultiplier10;
      if (agent.classId === "especialista" && agent.trailId === "bibliotecario" && Number(agent.nex) >= 99) maxPd += intVal;
      if (agent.originId === "cultista_arrependido") maxPd = Math.max(1, maxPd - 2);
    } else {
      maxPe = cls.peBase + steps * (cls.pePerStep + peAttr);
      maxSan = cls.sanBase + steps * cls.sanPerStep;

      if (agent.originId === "universitario") {
        const oddBonus = Number(agent.nex || 5) >= 15 ? Math.floor((Number(agent.nex || 5) - 5) / 10) : 0;
        maxPe += 1 + oddBonus;
      }
      if ((agent.pickedPowers || []).some((p) => p.includes("Personalidade Esotérica"))) maxPe += 3;
      if ((agent.pickedPowers || []).some((p) => p.includes("Vontade Inabalável"))) maxPe += nexMultiplier10;
      if (agent.originId === "vitima") maxSan += nexMultiplier5;
      if (agent.originId === "cultista_arrependido") maxSan = Math.max(1, Math.floor(maxSan / 2));

      const transcendCount = (agent.pickedPowers || []).filter((p) => p.includes("Transcender")).length;
      if (!isSurvivor && transcendCount > 0) {
        maxSan = Math.max(1, maxSan - transcendCount * cls.sanPerStep);
      }
      if (agent.classId === "combatente" && agent.trailId === "monstruoso" && Number(agent.nex) >= 99) {
        maxSan = 1;
      }
    }

    let defense = 10 + agi;
    if (agent.originId === "policial") defense += 2;
    if ((agent.pickedPowers || []).some((p) => p.includes("Reflexos Defensivos"))) defense += 2;
    if ((agent.pickedParanormalPowers || []).some((p) => p.includes("Precognição"))) defense += 2;
    if (agent.classId === "combatente" && agent.trailId === "monstruoso" && agent.affinity === "Conhecimento" && Number(agent.nex) >= 10) {
      defense += intVal;
    }
    (agent.protections || []).forEach((protName) => {
      const pObj = DATA.PROTECTIONS.find((x) => x.name === protName);
      if (pObj) defense += pObj.defense;
    });

    let movement = 9;
    if ((agent.pickedPowers || []).some((p) => p.includes("Atlético") || p.includes("Correria Desesperada"))) {
      movement += 3;
    }

    const hasBackpack = (agent.items || []).some((i) => i.name === "Mochila militar");
    const hasInventárioOtimizado =
      (agent.classId === "especialista" && agent.trailId === "tecnico" && Number(agent.nex) >= 10) ||
      (agent.pickedPowers || []).some((p) => p.includes("Inventário Organizado"));

    let maxLoad = forVal === 0 ? 2 : forVal * 5;
    if (hasInventárioOtimizado) maxLoad += intVal;
    if ((agent.pickedPowers || []).some((p) => p.includes("Mochileiro"))) maxLoad += 5;
    if (hasBackpack) maxLoad += 2;

    const currentLoad = calcCurrentLoad(agent);
    const overloaded = currentLoad > maxLoad;
    if (overloaded) movement = Math.max(1.5, movement - 3);

    return {
      maxPv: Math.max(1, maxPv),
      maxPe: Math.max(0, maxPe),
      maxSan: Math.max(1, maxSan),
      maxPd: Math.max(1, maxPd),
      defense,
      movement,
      maxLoad,
      currentLoad,
      overloaded,
      peLimit: getPeLimitPerTurn(agent),
      ritualDt: getRitualDt(agent)
    };
  }

  function normalizeWeaponEntry(wEntry) {
    if (typeof wEntry === "string") return { name: wEntry, mods: [], curses: [] };
    return {
      name: wEntry?.name || "",
      mods: Array.isArray(wEntry?.mods) ? wEntry.mods : [],
      curses: Array.isArray(wEntry?.curses) ? wEntry.curses : []
    };
  }

  function calcCurrentLoad(agent) {
    const organized = (agent.pickedPowers || []).some((p) => p.includes("Inventário Organizado"));
    let total = 0;

    (agent.weapons || []).forEach((wEntry) => {
      const nw = normalizeWeaponEntry(wEntry);
      const w = DATA.WEAPONS.find((x) => x.name === nw.name);
      if (w) {
        let sp = Number(w.spaces || 0);
        nw.mods.forEach((mName) => {
          const mObj = (DATA.WEAPON_MODS || []).find((m) => m.name === mName);
          if (mObj && mObj.spaceDelta) sp += Number(mObj.spaceDelta);
        });
        total += Math.max(0, sp);
      }
    });
    (agent.protections || []).forEach((pName) => {
      const p = DATA.PROTECTIONS.find((x) => x.name === pName);
      if (p) total += p.spaces || 0;
    });
    (agent.items || []).forEach((it) => {
      const base = DATA.GENERAL_ITEMS.find((x) => x.name === it.name);
      let sp = base ? Number(base.spaces || 0) : Number(it.spaces || 0);
      if (organized && sp === 0.5) sp = 0.25;
      total += sp * Number(it.qty || 1);
    });
    (agent.cursedItems || []).forEach((cName) => {
      const c = DATA.CURSED_ARTIFACTS.find((x) => x.name === cName);
      if (c) total += c.spaces || 1;
    });

    return Math.round(total * 100) / 100;
  }

  function getSkillBonus(agent, skillObj) {
    const deg = Number(agent.skillDegrees?.[skillObj.name] || (agent.trainedSkills?.includes(skillObj.name) ? 1 : 0));
    let bonus = deg === 3 ? 15 : deg === 2 ? 10 : deg === 1 ? 5 : 0;

    if (agent.originId === "diplomata" && skillObj.name === "Diplomacia") bonus += 2;
    if (agent.classId === "combatente" && agent.trailId === "agente_secreto" && Number(agent.nex) >= 40 && (skillObj.name === "Diplomacia" || skillObj.name === "Enganação")) {
      bonus += 2;
    }
    if (agent.classId === "combatente" && agent.trailId === "cacador" && Number(agent.nex) >= 10 && skillObj.name === "Sobrevivência") {
      bonus += 2;
    }
    if (agent.classId === "ocultista" && agent.trailId === "exorcista" && Number(agent.nex) >= 10 && skillObj.name === "Religião") {
      bonus += 2;
    }
    if ((agent.pickedParanormalPowers || []).some((p) => p.includes("Espreitar da Besta")) && skillObj.name === "Furtividade") {
      bonus += agent.affinity === "Sangue" ? 10 : 5;
    }
    if ((agent.pickedPowers || []).some((p) => p.includes("Vitalidade Reforçada")) && skillObj.name === "Fortitude") bonus += 2;
    if ((agent.pickedPowers || []).some((p) => p.includes("Vontade Inabalável")) && skillObj.name === "Vontade") bonus += 2;
    if ((agent.pickedPowers || []).some((p) => p.includes("Observador")) && skillObj.name === "Intuição") {
      bonus += Number(agent.attributes?.int || 0);
    }
    if (agent.originId === "profetizado" && skillObj.name === "Vontade") bonus += 2;

    const derived = computeDerivedStats(agent);
    if (skillObj.loadPenalty && derived.overloaded) bonus -= 5;

    return { deg, bonus };
  }

  function getOriginSkills(draft) {
    const orig = DATA.ORIGINS.find((o) => o.id === draft.originId);
    if (!orig) return [];
    const base = [...(orig.skills || [])];
    (draft.originCustomSkills || []).forEach((s) => {
      if (s && !base.includes(s)) base.push(s);
    });
    return base;
  }

  function getRequiredExtraSkillCount(draft) {
    const cls = DATA.CLASSES[draft.classId] || DATA.CLASSES.combatente;
    const intVal = Number(draft.attributes?.int || 1);
    if (draft.classId === "sobrevivente") return Math.max(0, 1 + intVal);
    if (draft.classId === "combatente") return Math.max(0, 1 + intVal);
    if (draft.classId === "especialista") return Math.max(0, 7 + intVal);
    if (draft.classId === "ocultista") return Math.max(0, 3 + intVal);
    return cls.skillFormulaLabel ? 3 + intVal : 3;
  }

  function getLockedClassSkills(draft) {
    if (draft.classId === "ocultista") return ["Ocultismo", "Vontade"];
    return [];
  }

  function syncDraftVitals(draft) {
    const d = computeDerivedStats(draft);
    draft.currentPv = d.maxPv;
    draft.currentPe = d.maxPe;
    draft.currentSan = d.maxSan;
    draft.currentPd = d.maxPd;
  }

  function applyThemeFromAgent(agent) {
    const keepDiceOpen = document.body.classList.contains("dice-open");
    document.body.className = document.body.className.replace(/\btheme-\S+/g, "").trim();
    let theme = "theme-void";
    const aff = (agent?.affinity || "").toLowerCase();
    if (aff === "sangue") theme = "theme-sangue";
    else if (aff === "morte") theme = "theme-morte";
    else if (aff === "conhecimento") theme = "theme-conhecimento";
    else if (aff === "energia") theme = "theme-energia";
    else if (aff === "medo") theme = "theme-medo";
    else if (agent?.classId === "ocultista") theme = "theme-conhecimento";
    else if (agent?.classId === "combatente") theme = "theme-sangue";

    document.body.classList.add(theme);
    if (keepDiceOpen || document.getElementById("diceDrawer")?.classList.contains("open-drawer")) {
      document.body.classList.add("dice-open");
    }
  }

  /* ==========================================================================
     NAVEGAÇÃO ENTRE VIEWS
     ========================================================================== */
  function switchView(viewName) {
    state.view = viewName;
    document.querySelectorAll(".nav-pill").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.view === viewName);
    });
    document.querySelectorAll(".view-panel").forEach((sec) => {
      sec.classList.toggle("active", sec.id === "view-" + viewName);
    });

    if (viewName === "library") renderLibrary();
    if (viewName === "wizard") renderWizard();
    if (viewName === "sheet") renderActiveSheet();
  }

  /* ==========================================================================
     01. BIBLIOTECA
     ========================================================================== */
  function renderLibrary() {
    const grid = document.getElementById("agentsGrid");
    if (!grid) return;

    const q = (state.filters.search || "").toLowerCase().trim();
    const filtered = state.agents.filter((ag) => {
      if (state.filters.classFilter !== "all" && ag.classId !== state.filters.classFilter) return false;
      if (state.filters.modeFilter !== "all" && (ag.ruleMode || "standard") !== state.filters.modeFilter) return false;
      if (q) {
        const origName = DATA.ORIGINS.find((o) => o.id === ag.originId)?.name || "";
        const trailName = (DATA.CLASSES[ag.classId]?.trails || []).find((t) => t.id === ag.trailId)?.name || "";
        const hay = `${ag.name || ""} ${ag.player || ""} ${ag.concept || ""} ${origName} ${trailName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (filtered.length === 0) {
      grid.innerHTML = `
        <div class="empty-library">
          <span class="tag-mono">NENHUM DOSSIÊ LOCALIZADO</span>
          <h3>Nenhum agente corresponde ao filtro atual</h3>
          <p class="section-sub">Crie um novo agente pelo guia passo a passo ou importe uma ficha em JSON.</p>
          <button type="button" class="primary-action" id="emptyCreateBtn">+ Iniciar Wizard de Criação</button>
        </div>
      `;
      document.getElementById("emptyCreateBtn")?.addEventListener("click", () => {
        state.wizardDraft = createDefaultDraft();
        state.wizardStep = 0;
        switchView("wizard");
      });
      return;
    }

    grid.innerHTML = filtered.map((ag) => {
      const cls = DATA.CLASSES[ag.classId] || DATA.CLASSES.combatente;
      const orig = DATA.ORIGINS.find((o) => o.id === ag.originId);
      const trail = (cls.trails || []).find((t) => t.id === ag.trailId);
      const d = computeDerivedStats(ag);
      const isNoSan = ag.ruleMode === "no_sanity";
      const accent = DATA.ELEMENTS.find((e) => e.id === ag.affinity)?.accent || "#d8dee9";
      const patamarLabel = ag.classId === "sobrevivente" ? `Estágio ${ag.stage || 1}` : `NEX ${ag.nex || 5}%`;

      return `
        <article class="agent-card" style="--card-accent: ${accent};">
          <div>
            <div class="agent-card-top">
              <div>
                <span class="tag-mono">${cls.name}${trail ? " // " + trail.name : ""}</span>
                <h3 class="agent-card-name">${escapeHtml(ag.name || "Agente Sem Nome")}</h3>
                <div class="agent-card-sub">${orig ? escapeHtml(orig.name) : "Sem Origem"}${ag.player ? " · Jogador: " + escapeHtml(ag.player) : ""}</div>
              </div>
              <span class="nex-pill">${patamarLabel}</span>
            </div>
            ${isNoSan ? `<span class="rule-tag">SEM SANIDADE (PD)</span>` : `<span class="rule-tag" style="background:rgba(255,255,255,0.05);color:#cbd5e1;border-color:rgba(255,255,255,0.12);">PADRÃO (SAN + PE)</span>`}
          </div>

          <div class="agent-mini-vitals">
            <div class="mini-vital">
              <span>PV</span>
              <strong>${ag.currentPv ?? d.maxPv}/${d.maxPv}</strong>
            </div>
            ${isNoSan ? `
              <div class="mini-vital">
                <span>PD</span>
                <strong>${ag.currentPd ?? d.maxPd}/${d.maxPd}</strong>
              </div>
            ` : `
              <div class="mini-vital">
                <span>PE / SAN</span>
                <strong>${ag.currentPe ?? d.maxPe} / ${ag.currentSan ?? d.maxSan}</strong>
              </div>
            `}
            <div class="mini-vital">
              <span>DEFESA</span>
              <strong>${d.defense}</strong>
            </div>
          </div>

          <div class="agent-card-foot">
            <button type="button" class="primary-action sm open-agent-btn" data-id="${ag.id}">Abrir Ficha</button>
            <div style="display:flex;gap:6px;">
              <button type="button" class="ghost-btn sm export-agent-btn" data-id="${ag.id}" title="Exportar JSON">JSON</button>
              <button type="button" class="ghost-btn sm danger-text delete-agent-btn" data-id="${ag.id}" title="Excluir">✕</button>
            </div>
          </div>
        </article>
      `;
    }).join("");

    grid.querySelectorAll(".open-agent-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeAgentId = btn.dataset.id;
        switchView("sheet");
      });
    });

    grid.querySelectorAll(".export-agent-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ag = state.agents.find((a) => a.id === btn.dataset.id);
        if (!ag) return;
        const blob = new Blob([JSON.stringify(ag, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${(ag.name || "agente").toLowerCase().replace(/\s+/g, "_")}.json`;
        a.click();
        URL.revokeObjectURL(url);
      });
    });

    grid.querySelectorAll(".delete-agent-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        state.agents = state.agents.filter((a) => a.id !== id);
        if (state.activeAgentId === id) state.activeAgentId = state.agents[0]?.id || null;
        if (window.CloudStore) await window.CloudStore.deleteAgent(id);
        renderLibrary();
      });
    });
  }

  /* ==========================================================================
     02. WIZARD EM ETAPAS + VISÃO GERAL ANTES DE SALVAR
     ========================================================================== */
  function renderWizard() {
    const track = document.getElementById("wizardStepTrack");
    const stage = document.getElementById("wizardStage");
    if (!track || !stage) return;

    track.innerHTML = WIZARD_STEPS.map((label, idx) => {
      const cls = idx === state.wizardStep ? "active" : idx < state.wizardStep ? "done" : "";
      return `<button type="button" class="step-node ${cls}" data-step="${idx}">${label}</button>`;
    }).join("");

    track.querySelectorAll(".step-node").forEach((node) => {
      node.addEventListener("click", () => {
        state.wizardStep = Number(node.dataset.step);
        renderWizard();
      });
    });

    const draft = state.wizardDraft;
    const prevBtn = document.getElementById("btnWizardPrev");
    const nextBtn = document.getElementById("btnWizardNext");
    if (prevBtn) prevBtn.disabled = state.wizardStep === 0;
    if (nextBtn) {
      nextBtn.textContent = state.wizardStep === WIZARD_STEPS.length - 1
        ? "Salvar Agente na Ficha Oficial ✓"
        : "Próxima Etapa →";
    }

    if (state.wizardStep === 0) renderWizardStepConcept(stage, draft);
    else if (state.wizardStep === 1) renderWizardStepAttributes(stage, draft);
    else if (state.wizardStep === 2) renderWizardStepOrigin(stage, draft);
    else if (state.wizardStep === 3) renderWizardStepClassAndTrail(stage, draft);
    else if (state.wizardStep === 4) renderWizardStepSkillsAndGear(stage, draft);
    else renderWizardStepOverview(stage, draft);
  }

  function renderWizardStepConcept(stage, draft) {
    stage.innerHTML = `
      <div class="wizard-split">
        <div>
          <h3 class="section-heading">Diretriz de Jogo &amp; Conceito</h3>
          <p class="section-sub">Defina a regra de medo/esforço, o patamar inicial e a premissa narrativa do personagem.</p>

          <span class="tag-mono">REGRA DE SANIDADE (LIVRO BASE VS. SOBREVIVENDO AO HORROR)</span>
          <div class="mode-toggle-cards">
            <button type="button" class="choice-tile ${draft.ruleMode === "standard" ? "selected" : ""}" data-rule="standard">
              <span class="tile-kicker">LIVRO BASE V1.3</span>
              <span class="tile-title">Sanidade (SAN) + Pontos de Esforço (PE)</span>
              <span class="tile-desc">Recursos separados; perturbação abaixo da metade de SAN e enlouquecendo em 0 SAN.</span>
            </button>
            <button type="button" class="choice-tile ${draft.ruleMode === "no_sanity" ? "selected" : ""}" data-rule="no_sanity">
              <span class="tile-kicker">SOBREVIVENDO AO HORROR (P. 104)</span>
              <span class="tile-title">Jogando sem Sanidade (Pontos de Determinação — PD)</span>
              <span class="tile-desc">Unifica SAN e PE em PD; reduz dados de dano mental de criaturas e converte Custo do Paranormal em perda de PD.</span>
            </button>
          </div>

          <div class="dossier-lines">
            <div class="line-field">
              <label>Nome do Personagem</label>
              <input type="text" class="line-input" id="wizName" value="${escapeAttr(draft.name)}" placeholder="Ex.: Arthur Cervero" />
            </div>
            <div class="line-field">
              <label>Nome do Jogador</label>
              <input type="text" class="line-input" id="wizPlayer" value="${escapeAttr(draft.player)}" placeholder="Seu nome" />
            </div>
            <div class="line-field">
              <label>Modo NEX 0% (Civil sem treinamento)</label>
              <select class="line-select" id="wizNex0">
                <option value="false" ${!draft.nex0Mode ? "selected" : ""}>Não (Agente / Sobrevivente padrão)</option>
                <option value="true" ${draft.nex0Mode ? "selected" : ""}>Sim (NEX 0% — 3 pts iniciais, limite PE/PD = 1)</option>
              </select>
            </div>
          </div>

          <div class="line-field" style="margin-top:14px;">
            <label>Conceito em uma frase</label>
            <textarea class="line-textarea" id="wizConcept" placeholder="Quem era antes do paranormal, o que desencadeou o contato e o papel na equipe...">${escapeHtml(draft.concept)}</textarea>
          </div>
        </div>

        <div class="overview-box">
          <h4>Resumo Automático de Derivados</h4>
          ${renderDerivedPreviewHtml(draft)}
        </div>
      </div>
    `;

    stage.querySelectorAll("[data-rule]").forEach((btn) => {
      btn.addEventListener("click", () => {
        draft.ruleMode = btn.dataset.rule;
        renderWizard();
      });
    });
    document.getElementById("wizName")?.addEventListener("input", (e) => { draft.name = e.target.value; });
    document.getElementById("wizPlayer")?.addEventListener("input", (e) => { draft.player = e.target.value; });
    document.getElementById("wizNex0")?.addEventListener("change", (e) => {
      draft.nex0Mode = e.target.value === "true";
      renderWizard();
    });
    document.getElementById("wizConcept")?.addEventListener("input", (e) => { draft.concept = e.target.value; });
  }

  function getAttributePoolBudget(draft) {
    const isSurvivor = draft.classId === "sobrevivente" || draft.nex0Mode;
    let baseBudget = isSurvivor ? 3 : 4;
    const zeros = Object.values(draft.attributes).filter((v) => Number(v) === 0).length;
    return baseBudget + Math.min(1, zeros);
  }

  function getSpentAttributePoints(draft) {
    return Object.values(draft.attributes).reduce((acc, v) => acc + Math.max(0, Number(v) - 1), 0);
  }

  function renderWizardStepAttributes(stage, draft) {
    const budget = getAttributePoolBudget(draft);
    const spent = getSpentAttributePoints(draft);
    const remaining = budget - spent;
    const isSurvivor = draft.classId === "sobrevivente" || draft.nex0Mode;

    stage.innerHTML = `
      <div class="attr-pool-banner">
        <div>
          <span class="tag-mono">${isSurvivor ? "SOBREVIVENTE / NEX 0% (3 PTS)" : "AGENTE PADRÃO (4 PTS)"}</span>
          <h3 class="section-heading" style="margin-top:2px;">Distribuição de Atributos (Escala 0 a 3 inicial)</h3>
          <p class="section-sub" style="margin:0;">Todos começam em 1. Reduzir <strong>um único</strong> atributo para 0 concede +1 ponto extra (máximo de 1 atributo em 0).</p>
        </div>
        <div class="pool-counter">Pontos Restantes: ${remaining} / ${budget}</div>
      </div>

      <div class="attr-constellation">
        ${DATA.ATTRIBUTES.map((attr) => {
          const val = Number(draft.attributes[attr.key] ?? 1);
          const otherZeros = Object.entries(draft.attributes).filter(([k, v]) => k !== attr.key && Number(v) === 0).length;
          const canDec = val > 1 || (val === 1 && otherZeros === 0 && remaining >= 0);
          const canInc = val < 3 && remaining > 0;
          const diceLabel = val <= 0 ? "2d20 (pior)" : `${val}d20 (melhor)`;

          return `
            <div class="attr-node">
              <div>
                <div class="attr-node-top">
                  <span class="attr-name">${attr.name}</span>
                  <span class="attr-abbr">${attr.abbr}</span>
                </div>
                <p style="font-size:11.5px;color:var(--ink-secondary);margin:8px 0 0;">${attr.desc}</p>
              </div>
              <div class="attr-stepper">
                <button type="button" class="step-btn dec-attr" data-attr="${attr.key}" ${!canDec ? "disabled" : ""}>−</button>
                <div class="attr-val-box">
                  <strong>${val}</strong>
                  <small>${diceLabel}</small>
                </div>
                <button type="button" class="step-btn inc-attr" data-attr="${attr.key}" ${!canInc ? "disabled" : ""}>+</button>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    `;

    stage.querySelectorAll(".inc-attr").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.attr;
        const cur = Number(draft.attributes[k] || 1);
        if (cur < 3 && getSpentAttributePoints(draft) < getAttributePoolBudget(draft)) {
          draft.attributes[k] = cur + 1;
          renderWizard();
        }
      });
    });

    stage.querySelectorAll(".dec-attr").forEach((btn) => {
      btn.addEventListener("click", () => {
        const k = btn.dataset.attr;
        const cur = Number(draft.attributes[k] || 1);
        const otherZeros = Object.entries(draft.attributes).filter(([key, v]) => key !== k && Number(v) === 0).length;
        if (cur > 1) {
          draft.attributes[k] = cur - 1;
          renderWizard();
        } else if (cur === 1 && otherZeros === 0) {
          draft.attributes[k] = 0;
          renderWizard();
        }
      });
    });
  }

  function renderWizardStepOrigin(stage, draft) {
    const srcFilter = state.wizardOriginFilter;
    const q = (state.wizardOriginSearch || "").toLowerCase().trim();

    const list = DATA.ORIGINS.filter((o) => {
      if (srcFilter !== "all" && o.source !== srcFilter) return false;
      if (q && !`${o.name} ${o.power.name} ${o.power.desc} ${o.skills.join(" ")}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const selectedOrigin = DATA.ORIGINS.find((o) => o.id === draft.originId);

    stage.innerHTML = `
      <h3 class="section-heading">Origem do Personagem (${DATA.ORIGINS.length} disponíveis)</h3>
      <p class="section-sub">Inclui todas as origens do Livro Base v1.3 e as Novas Origens / Origens da Comunidade de <em>Sobrevivendo ao Horror</em>.</p>

      <div class="catalog-toolbar">
        <input type="search" class="search-field" id="wizOriginSearch" value="${escapeAttr(state.wizardOriginSearch)}" placeholder="Filtrar origem, perícia ou poder..." />
        <div class="chip-group">
          <button type="button" class="filter-chip ${srcFilter === "all" ? "active" : ""}" data-osrc="all">Todas</button>
          <button type="button" class="filter-chip ${srcFilter === "Livro Base" ? "active" : ""}" data-osrc="Livro Base">Livro Base</button>
          <button type="button" class="filter-chip ${srcFilter === "Sobrevivendo ao Horror" ? "active" : ""}" data-osrc="Sobrevivendo ao Horror">Sobrevivendo ao Horror</button>
        </div>
      </div>

      ${selectedOrigin?.customSkillChoice ? `
        <div class="overview-box" style="margin-bottom:14px;">
          <h4>Escolha ${selectedOrigin.customSkillChoice} Perícia(s) da Origem (${selectedOrigin.name})</h4>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">
            ${DATA.SKILLS.map((sk) => {
              const active = (draft.originCustomSkills || []).includes(sk.name);
              return `<button type="button" class="cond-chip ${active ? "active" : ""}" data-origskill="${sk.name}">${sk.name}</button>`;
            }).join("")}
          </div>
        </div>
      ` : ""}

      <div class="options-grid">
        ${list.map((orig) => {
          const sel = orig.id === draft.originId;
          const skText = orig.customSkillChoice
            ? `Escolha ${orig.customSkillChoice} perícia(s)`
            : orig.skills.join(" e ");
          return `
            <button type="button" class="option-card ${sel ? "selected" : ""}" data-oid="${orig.id}">
              <div class="option-card-head">
                <span class="option-card-title">${escapeHtml(orig.name)}</span>
                <span class="badge-src">${escapeHtml(orig.source)}</span>
              </div>
              <div class="option-card-meta">Perícias: ${escapeHtml(skText)}</div>
              <div class="option-card-desc"><strong>${escapeHtml(orig.power.name)}:</strong> ${escapeHtml(orig.power.desc)}</div>
            </button>
          `;
        }).join("")}
      </div>
    `;

    document.getElementById("wizOriginSearch")?.addEventListener("input", (e) => {
      state.wizardOriginSearch = e.target.value;
      renderWizard();
    });
    stage.querySelectorAll("[data-osrc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.wizardOriginFilter = btn.dataset.osrc;
        renderWizard();
      });
    });
    stage.querySelectorAll("[data-oid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        draft.originId = btn.dataset.oid;
        draft.originCustomSkills = [];
        const found = DATA.ORIGINS.find((o) => o.id === draft.originId);
        if (found?.professionPreset && !draft.professionLabel) {
          draft.professionLabel = found.professionPreset;
        }
        renderWizard();
      });
    });
    stage.querySelectorAll("[data-origskill]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sk = btn.dataset.origskill;
        const maxPick = selectedOrigin?.customSkillChoice || 1;
        const arr = draft.originCustomSkills || [];
        if (arr.includes(sk)) {
          draft.originCustomSkills = arr.filter((x) => x !== sk);
        } else if (arr.length < maxPick) {
          draft.originCustomSkills = [...arr, sk];
        } else {
          draft.originCustomSkills = [...arr.slice(1), sk];
        }
        renderWizard();
      });
    });
  }

  function renderWizardStepClassAndTrail(stage, draft) {
    const cls = DATA.CLASSES[draft.classId] || DATA.CLASSES.combatente;
    const isSurvivor = cls.isSurvivor || draft.classId === "sobrevivente";
    const trails = cls.trails || [];
    const showTrailSelect = isSurvivor ? Number(draft.stage || 1) >= 2 : Number(draft.nex || 5) >= 10;

    stage.innerHTML = `
      <h3 class="section-heading">Classe, Patamar e Trilha</h3>
      <p class="section-sub">Escolha entre Combatente, Especialista, Ocultista ou a nova classe <strong>Sobrevivente</strong> (<em>Sobrevivendo ao Horror</em>).</p>

      <div class="mode-toggle-cards">
        ${Object.values(DATA.CLASSES).map((c) => {
          const sel = c.id === draft.classId;
          const resSummary = draft.ruleMode === "no_sanity"
            ? `PV ${c.pvBase}+VIG (+${c.pvPerStep}+VIG) · PD ${c.pdBase}+PRE (+${c.pdPerStep}+PRE)`
            : `PV ${c.pvBase}+VIG (+${c.pvPerStep}+VIG) · PE ${c.peBase}+PRE (+${c.pePerStep}+PRE) · SAN ${c.sanBase} (+${c.sanPerStep})`;
          return `
            <button type="button" class="choice-tile ${sel ? "selected" : ""}" data-cid="${c.id}">
              <span class="tile-kicker">${escapeHtml(c.source)}</span>
              <span class="tile-title">${escapeHtml(c.name)}</span>
              <span class="tile-desc">${escapeHtml(resSummary)}</span>
            </button>
          `;
        }).join("")}
      </div>

      <div class="dossier-lines" style="margin-bottom:20px;">
        ${isSurvivor ? `
          <div class="line-field">
            <label>Estágio do Sobrevivente (1 a 5)</label>
            <select class="line-select" id="wizStage">
              ${[1, 2, 3, 4, 5].map((st) => `<option value="${st}" ${Number(draft.stage || 1) === st ? "selected" : ""}>Estágio ${st}</option>`).join("")}
            </select>
          </div>
        ` : `
          <div class="line-field">
            <label>Nível de Exposição Paranormal (NEX)</label>
            <select class="line-select" id="wizNex">
              ${DATA.NEX_LEVELS.map((n) => `<option value="${n}" ${Number(draft.nex || 5) === n ? "selected" : ""}>NEX ${n}%</option>`).join("")}
            </select>
          </div>
        `}

        <div class="line-field">
          <label>Afinidade Elemental (NEX 50%+ ou Sobrenatural)</label>
          <select class="line-select" id="wizAffinity">
            <option value="">Nenhuma / A definir</option>
            ${DATA.ELEMENTS.filter((e) => e.id !== "Medo").map((el) => `
              <option value="${el.id}" ${draft.affinity === el.id ? "selected" : ""}>${el.name}</option>
            `).join("")}
          </select>
        </div>

        <div class="line-field">
          <label>Proficiência / Especialização de Profissão</label>
          <input type="text" class="line-input" id="wizProf" value="${escapeAttr(draft.professionLabel)}" placeholder="Ex.: Engenheiro, Cozinheiro, Psicólogo..." />
        </div>
      </div>

      ${showTrailSelect ? `
        <span class="tag-mono">TRILHA DE ${cls.name.toUpperCase()}</span>
        <div class="options-grid" style="margin-top:10px;">
          ${trails.map((tr) => {
            const sel = tr.id === draft.trailId;
            const powersList = Object.entries(tr.powers).map(([lvl, pw]) =>
              `<div><strong>${isSurvivor ? "Est. " + lvl : "NEX " + lvl + "%"} — ${escapeHtml(pw.name)}:</strong> ${escapeHtml(pw.desc)}</div>`
            ).join("");
            return `
              <button type="button" class="option-card ${sel ? "selected" : ""}" data-tid="${tr.id}">
                <div class="option-card-head">
                  <span class="option-card-title">${escapeHtml(tr.name)}</span>
                  <span class="badge-src">${escapeHtml(tr.source)}</span>
                </div>
                <div class="option-card-desc">${powersList}</div>
              </button>
            `;
          }).join("")}
        </div>
      ` : `
        <div class="overview-box">
          <h4>Trilhas Desbloqueadas em ${isSurvivor ? "Estágio 2+" : "NEX 10%+"}</h4>
          <p class="section-sub" style="margin:0;">No patamar inicial selecionado, você já pode pré-selecionar uma trilha ou escolhê-la ao avançar de nível/estágio.</p>
        </div>
      `}
    `;

    stage.querySelectorAll("[data-cid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        draft.classId = btn.dataset.cid;
        draft.trailId = "";
        renderWizard();
      });
    });
    document.getElementById("wizNex")?.addEventListener("change", (e) => {
      draft.nex = Number(e.target.value);
      renderWizard();
    });
    document.getElementById("wizStage")?.addEventListener("change", (e) => {
      draft.stage = Number(e.target.value);
      renderWizard();
    });
    document.getElementById("wizAffinity")?.addEventListener("change", (e) => {
      draft.affinity = e.target.value;
      applyThemeFromAgent(draft);
    });
    document.getElementById("wizProf")?.addEventListener("input", (e) => {
      draft.professionLabel = e.target.value;
    });
    stage.querySelectorAll("[data-tid]").forEach((btn) => {
      btn.addEventListener("click", () => {
        draft.trailId = draft.trailId === btn.dataset.tid ? "" : btn.dataset.tid;
        renderWizard();
      });
    });
  }

  function renderWizardStepSkillsAndGear(stage, draft) {
    const cls = DATA.CLASSES[draft.classId] || DATA.CLASSES.combatente;
    const originSkills = getOriginSkills(draft);
    const lockedSkills = getLockedClassSkills(draft);
    const needed = getRequiredExtraSkillCount(draft);
    const picked = (draft.trainedSkills || []).filter((s) => !originSkills.includes(s) && !lockedSkills.includes(s));

    const weaponDisplayList = (draft.weapons || []).map((w) => normalizeWeaponEntry(w).name);

    stage.innerHTML = `
      <div class="wizard-split">
        <div>
          <h3 class="section-heading">Perícias Treinadas (+5)</h3>
          <p class="section-sub">${escapeHtml(cls.skillFormulaLabel)} · Escolhidas: <strong>${picked.length} / ${needed}</strong></p>

          <div class="skills-picker-grid">
            ${DATA.SKILLS.map((sk) => {
              const isOrig = originSkills.includes(sk.name);
              const isLock = lockedSkills.includes(sk.name);
              const isPicked = picked.includes(sk.name);
              const clsName = isOrig || isLock ? "locked" : isPicked ? "picked" : "";
              const badge = isOrig ? "ORIGEM" : isLock ? "CLASSE" : isPicked ? "TREINADA" : sk.attr.toUpperCase();
              return `
                <button type="button" class="skill-pick-btn ${clsName}" data-skname="${escapeAttr(sk.name)}">
                  <span>${escapeHtml(sk.name)}</span>
                  <span class="skill-tag-right">${badge}</span>
                </button>
              `;
            }).join("")}
          </div>
        </div>

        <div>
          <h3 class="section-heading">Equipamento Inicial</h3>
          <p class="section-sub">Adicione armas, proteções, itens gerais ou rituais iniciais. Tudo pode ser editado em tempo real depois.</p>

          <div class="dossier-lines" style="margin-bottom:14px;">
            <div class="line-field">
              <label>Adicionar Arma</label>
              <div style="display:flex;gap:6px;">
                <select class="line-select" id="wizWeaponSel">
                  ${DATA.WEAPONS.map((w) => `<option value="${escapeAttr(w.name)}">${escapeHtml(w.name)} (${w.damage}, Cat ${w.category})</option>`).join("")}
                </select>
                <button type="button" class="primary-action sm" id="wizAddWeapon">+</button>
              </div>
            </div>

            <div class="line-field">
              <label>Adicionar Proteção</label>
              <div style="display:flex;gap:6px;">
                <select class="line-select" id="wizProtSel">
                  ${DATA.PROTECTIONS.map((p) => `<option value="${escapeAttr(p.name)}">${escapeHtml(p.name)} (+${p.defense} Def)</option>`).join("")}
                </select>
                <button type="button" class="primary-action sm" id="wizAddProt">+</button>
              </div>
            </div>

            <div class="line-field">
              <label>Adicionar Item Geral / Operacional / Paranormal</label>
              <div style="display:flex;gap:6px;">
                <select class="line-select" id="wizItemSel">
                  ${DATA.GENERAL_ITEMS.map((it) => `<option value="${escapeAttr(it.name)}">${escapeHtml(it.name)} (${it.spaces} esp)</option>`).join("")}
                </select>
                <button type="button" class="primary-action sm" id="wizAddItem">+</button>
              </div>
            </div>

            <div class="line-field">
              <label>Adicionar Ritual Conhecido</label>
              <div style="display:flex;gap:6px;">
                <select class="line-select" id="wizRitualSel">
                  ${DATA.RITUALS.map((r) => `<option value="${escapeAttr(r.name)}">[${r.element} ${r.circle}º] ${escapeHtml(r.name)}</option>`).join("")}
                </select>
                <button type="button" class="primary-action sm" id="wizAddRitual">+</button>
              </div>
            </div>
          </div>

          <div class="overview-box">
            <h4>Arsenal &amp; Rituais Selecionados</h4>
            <p class="section-sub" style="margin-bottom:8px;"><strong>Armas:</strong> ${weaponDisplayList.join(", ") || "Nenhuma"}</p>
            <p class="section-sub" style="margin-bottom:8px;"><strong>Proteções:</strong> ${(draft.protections || []).join(", ") || "Nenhuma"}</p>
            <p class="section-sub" style="margin-bottom:8px;"><strong>Itens:</strong> ${(draft.items || []).map((i) => `${i.name} (x${i.qty})`).join(", ") || "Nenhum"}</p>
            <p class="section-sub" style="margin:0;"><strong>Rituais:</strong> ${(draft.pickedRituals || []).join(", ") || "Nenhum"}</p>
          </div>
        </div>
      </div>
    `;

    stage.querySelectorAll("[data-skname]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sk = btn.dataset.skname;
        if (originSkills.includes(sk) || lockedSkills.includes(sk)) return;
        const currentPicked = (draft.trainedSkills || []).filter((s) => !originSkills.includes(s) && !lockedSkills.includes(s));
        let nextPicked;
        if (currentPicked.includes(sk)) {
          nextPicked = currentPicked.filter((x) => x !== sk);
        } else if (currentPicked.length < needed) {
          nextPicked = [...currentPicked, sk];
        } else {
          nextPicked = [...currentPicked.slice(1), sk];
        }
        draft.trainedSkills = Array.from(new Set([...originSkills, ...lockedSkills, ...nextPicked]));
        renderWizard();
      });
    });

    document.getElementById("wizAddWeapon")?.addEventListener("click", () => {
      const val = document.getElementById("wizWeaponSel").value;
      draft.weapons = [...(draft.weapons || []), { name: val, mods: [], curses: [] }];
      renderWizard();
    });
    document.getElementById("wizAddProt")?.addEventListener("click", () => {
      const val = document.getElementById("wizProtSel").value;
      if (!(draft.protections || []).includes(val)) {
        draft.protections = [...(draft.protections || []), val];
        renderWizard();
      }
    });
    document.getElementById("wizAddItem")?.addEventListener("click", () => {
      const val = document.getElementById("wizItemSel").value;
      const existing = (draft.items || []).find((i) => i.name === val);
      if (existing) existing.qty = Number(existing.qty || 1) + 1;
      else draft.items = [...(draft.items || []), { name: val, qty: 1 }];
      renderWizard();
    });
    document.getElementById("wizAddRitual")?.addEventListener("click", () => {
      const val = document.getElementById("wizRitualSel").value;
      if (!(draft.pickedRituals || []).includes(val)) {
        draft.pickedRituals = [...(draft.pickedRituals || []), val];
        renderWizard();
      }
    });
  }

  function renderWizardStepOverview(stage, draft) {
    const cls = DATA.CLASSES[draft.classId] || DATA.CLASSES.combatente;
    const orig = DATA.ORIGINS.find((o) => o.id === draft.originId);
    const trail = (cls.trails || []).find((t) => t.id === draft.trailId);
    const allTrained = Array.from(new Set([...getOriginSkills(draft), ...getLockedClassSkills(draft), ...(draft.trainedSkills || [])]));
    draft.trainedSkills = allTrained;
    const weaponDisplayList = (draft.weapons || []).map((w) => normalizeWeaponEntry(w).name);

    stage.innerHTML = `
      <div class="overview-banner">
        <div>
          <span class="tag-mono">REVISÃO GERAL ANTES DE SALVAR</span>
          <h3 class="section-heading" style="margin-top:2px;">${escapeHtml(draft.name || "Agente Sem Nome")}</h3>
          <p class="section-sub" style="margin:0;">Confira os cálculos e escolhas abaixo. Ao clicar em <strong>Salvar Agente na Ficha Oficial</strong>, a ficha será gravada e aberta em modo interativo.</p>
        </div>
        <span class="nex-pill">${draft.ruleMode === "no_sanity" ? "MODO: SEM SANIDADE (PD)" : "MODO: PADRÃO (SAN + PE)"}</span>
      </div>

      <div class="dossier-lines" style="margin-bottom:18px;">
        <div class="line-field">
          <label>Aparência</label>
          <textarea class="line-textarea" id="wizAppearance" placeholder="Traços físicos, postura, cicatrizes, marcas paranormais...">${escapeHtml(draft.appearance)}</textarea>
        </div>
        <div class="line-field">
          <label>Personalidade</label>
          <textarea class="line-textarea" id="wizPersonality" placeholder="Três traços marcantes, conflitos internos, reações...">${escapeHtml(draft.personality)}</textarea>
        </div>
        <div class="line-field">
          <label>Histórico &amp; Objetivo</label>
          <textarea class="line-textarea" id="wizHistory" placeholder="Passado, recrutamento, vínculo com a Ordem e objetivo...">${escapeHtml(draft.history)}</textarea>
        </div>
      </div>

      <div class="overview-grid">
        <div class="overview-box">
          <h4>Identidade &amp; Estrutura</h4>
          <p><strong>Jogador:</strong> ${escapeHtml(draft.player || "—")}</p>
          <p><strong>Classe:</strong> ${escapeHtml(cls.name)}${trail ? " (" + escapeHtml(trail.name) + ")" : ""}</p>
          <p><strong>Patamar:</strong> ${draft.classId === "sobrevivente" ? "Estágio " + (draft.stage || 1) : "NEX " + (draft.nex || 5) + "%"}</p>
          <p><strong>Origem:</strong> ${escapeHtml(orig?.name || "—")} ${orig ? `(${escapeHtml(orig.power.name)})` : ""}</p>
          <p><strong>Afinidade:</strong> ${escapeHtml(draft.affinity || "Nenhuma")}</p>
          <p><strong>Conceito:</strong> ${escapeHtml(draft.concept || "—")}</p>
        </div>

        <div class="overview-box">
          <h4>Atributos &amp; Derivados</h4>
          ${renderDerivedPreviewHtml(draft)}
        </div>

        <div class="overview-box">
          <h4>Perícias Treinadas (${allTrained.length})</h4>
          <p>${allTrained.map((s) => escapeHtml(s)).join(", ") || "Nenhuma"}</p>
          <h4 style="margin-top:12px;">Arsenal &amp; Rituais</h4>
          <p><strong>Armas:</strong> ${weaponDisplayList.join(", ") || "Nenhuma"}</p>
          <p><strong>Proteções:</strong> ${(draft.protections || []).join(", ") || "Nenhuma"}</p>
          <p><strong>Itens:</strong> ${(draft.items || []).map((i) => `${i.name} (x${i.qty})`).join(", ") || "Nenhum"}</p>
          <p><strong>Rituais:</strong> ${(draft.pickedRituals || []).join(", ") || "Nenhum"}</p>
        </div>
      </div>
    `;

    document.getElementById("wizAppearance")?.addEventListener("input", (e) => { draft.appearance = e.target.value; });
    document.getElementById("wizPersonality")?.addEventListener("input", (e) => { draft.personality = e.target.value; });
    document.getElementById("wizHistory")?.addEventListener("input", (e) => { draft.history = e.target.value; });
  }

  function renderDerivedPreviewHtml(draft) {
    const d = computeDerivedStats(draft);
    const a = draft.attributes;
    const isNoSan = draft.ruleMode === "no_sanity";
    return `
      <div style="font-family:var(--font-mono);font-size:12px;display:grid;grid-template-columns:repeat(5,1fr);gap:6px;margin-bottom:12px;text-align:center;">
        <div style="padding:8px;background:var(--bg-surface-elevated);border-radius:6px;"><span>AGI</span><br><strong>${a.agi}</strong></div>
        <div style="padding:8px;background:var(--bg-surface-elevated);border-radius:6px;"><span>FOR</span><br><strong>${a.for}</strong></div>
        <div style="padding:8px;background:var(--bg-surface-elevated);border-radius:6px;"><span>INT</span><br><strong>${a.int}</strong></div>
        <div style="padding:8px;background:var(--bg-surface-elevated);border-radius:6px;"><span>PRE</span><br><strong>${a.pre}</strong></div>
        <div style="padding:8px;background:var(--bg-surface-elevated);border-radius:6px;"><span>VIG</span><br><strong>${a.vig}</strong></div>
      </div>
      <p><strong>PV Máximos:</strong> ${d.maxPv}</p>
      ${isNoSan
        ? `<p><strong>PD Máximos (Sem Sanidade):</strong> ${d.maxPd}</p>`
        : `<p><strong>PE Máximos:</strong> ${d.maxPe} · <strong>SAN Máxima:</strong> ${d.maxSan}</p>`
      }
      <p><strong>Defesa:</strong> ${d.defense} · <strong>Deslocamento:</strong> ${d.movement}m</p>
      <p><strong>Limite PE/PD por Turno:</strong> ${d.peLimit} · <strong>DT Rituais:</strong> ${d.ritualDt}</p>
      <p><strong>Capacidade de Carga:</strong> ${d.currentLoad} / ${d.maxLoad} espaços</p>
    `;
  }

  async function finalizeWizardDraft() {
    const draft = JSON.parse(JSON.stringify(state.wizardDraft));
    if (!draft.name || !draft.name.trim()) {
      draft.name = "Agente sem nome";
    }
    syncDraftVitals(draft);
    draft.updatedAt = Date.now();

    const idx = state.agents.findIndex((a) => a.id === draft.id);
    if (idx >= 0) state.agents[idx] = draft;
    else state.agents.unshift(draft);

    state.activeAgentId = draft.id;
    state.wizardDraft = createDefaultDraft();
    state.wizardStep = 0;

    if (window.CloudStore) {
      await window.CloudStore.saveAgent(draft);
    }
    switchView("sheet");
  }

  /* ==========================================================================
     03. FICHA OFICIAL INTERATIVA (EDIÇÃO EM TEMPO REAL + PROGRESSÃO RÁPIDA)
     ========================================================================== */
  function renderActiveSheet() {
    const container = document.getElementById("sheetContainer");
    if (!container) return;

    const agent = state.agents.find((a) => a.id === state.activeAgentId) || state.agents[0];
    if (!agent) {
      container.innerHTML = `
        <div class="empty-library">
          <span class="tag-mono">NENHUMA FICHA ATIVA</span>
          <h3>Nenhum agente selecionado</h3>
          <p class="section-sub">Selecione um agente na Biblioteca ou crie um novo no Wizard.</p>
          <button type="button" class="primary-action" id="sheetGoLibraryBtn">Ir para Biblioteca</button>
        </div>
      `;
      document.getElementById("sheetGoLibraryBtn")?.addEventListener("click", () => switchView("library"));
      return;
    }

    state.activeAgentId = agent.id;
    applyThemeFromAgent(agent);
    populateDiceSkillDropdown(agent);

    const cls = DATA.CLASSES[agent.classId] || DATA.CLASSES.combatente;
    const orig = DATA.ORIGINS.find((o) => o.id === agent.originId);
    const trail = (cls.trails || []).find((t) => t.id === agent.trailId);
    const d = computeDerivedStats(agent);
    const isNoSan = agent.ruleMode === "no_sanity";
    const isSurvivor = cls.isSurvivor || agent.classId === "sobrevivente";

    const curPv = agent.currentPv ?? d.maxPv;
    const curPe = agent.currentPe ?? d.maxPe;
    const curSan = agent.currentSan ?? d.maxSan;
    const curPd = agent.currentPd ?? d.maxPd;

    const isStage5Survivor = isSurvivor && Number(agent.stage || 1) >= 5;
    const canAdvance = isSurvivor ? true : Number(agent.nex || 5) < 99;
    const nextLabel = isSurvivor
      ? (isStage5Survivor ? "Escolher Classe (Estágio 5)" : `Avançar para Estágio ${Number(agent.stage || 1) + 1}`)
      : `Avançar NEX (${getNextNex(agent.nex || 5)}%)`;

    container.innerHTML = `
      <div class="sheet-masthead">
        <div class="sheet-identity">
          <span class="tag-mono">${escapeHtml(cls.name)}${trail ? " // TRILHA " + escapeHtml(trail.name.toUpperCase()) : ""}</span>
          <h2>${escapeHtml(agent.name || "Agente")}</h2>
          <div class="sheet-meta-line">
            <span>Origem: <strong>${escapeHtml(orig?.name || "—")}</strong></span>
            <span>·</span>
            <span>Patamar: <strong>${isSurvivor ? "Estágio " + (agent.stage || 1) : "NEX " + (agent.nex || 5) + "%"}</strong></span>
            <span>·</span>
            <span>Limite PE/PD por Turno: <strong>${d.peLimit}</strong></span>
            <span>·</span>
            <span>DT Rituais: <strong>${d.ritualDt}</strong></span>
          </div>
        </div>

        <div class="sheet-toolbar">
          <button type="button" class="primary-action sm" id="btnQuickLevelUp" ${!canAdvance ? "disabled" : ""}>⚡ ${nextLabel}</button>
          <button type="button" class="ghost-btn sm" id="btnToggleRuleMode">
            ${isNoSan ? "Regra: Sem Sanidade (PD)" : "Regra: Padrão (SAN + PE)"}
          </button>
          <button type="button" class="ghost-btn sm" id="btnRestFull">Recuperar Tudo</button>
          <button type="button" class="ghost-btn sm" id="btnSaveSheetNow">Salvar Agora</button>
        </div>
      </div>

      <!-- Medidores Vitais em Tempo Real -->
      <div class="vitals-command-grid">
        <div class="vital-panel">
          <div class="vital-head">
            <span>PONTOS DE VIDA (PV)</span>
            <span>DEF ${d.defense} · ${d.movement}m</span>
          </div>
          <div class="vital-numbers">
            <input type="number" class="vital-current-input" id="rtPv" value="${curPv}" />
            <span class="vital-max">/ ${d.maxPv}</span>
            ${agent.tempPv ? `<span class="vital-temp">+${agent.tempPv} temp</span>` : ""}
          </div>
          <div class="vital-adjust-row">
            <button type="button" class="adj-btn" data-res="pv" data-delta="-5">-5</button>
            <button type="button" class="adj-btn" data-res="pv" data-delta="-1">-1</button>
            <button type="button" class="adj-btn" data-res="pv" data-delta="+1">+1</button>
            <button type="button" class="adj-btn" data-res="pv" data-delta="+5">+5</button>
          </div>
        </div>

        ${isNoSan ? `
          <div class="vital-panel" style="border-color:rgba(251,191,36,0.35);">
            <div class="vital-head">
              <span>PONTOS DE DETERMINAÇÃO (PD)</span>
              <span>SEM SANIDADE</span>
            </div>
            <div class="vital-numbers">
              <input type="number" class="vital-current-input" id="rtPd" value="${curPd}" />
              <span class="vital-max">/ ${d.maxPd}</span>
            </div>
            <div class="vital-adjust-row">
              <button type="button" class="adj-btn" data-res="pd" data-delta="-3">-3</button>
              <button type="button" class="adj-btn" data-res="pd" data-delta="-1">-1</button>
              <button type="button" class="adj-btn" data-res="pd" data-delta="+1">+1</button>
              <button type="button" class="adj-btn" data-res="pd" data-delta="+3">+3</button>
            </div>
          </div>
        ` : `
          <div class="vital-panel">
            <div class="vital-head">
              <span>PONTOS DE ESFORÇO (PE)</span>
              <span>LIMITE/TURNO: ${d.peLimit}</span>
            </div>
            <div class="vital-numbers">
              <input type="number" class="vital-current-input" id="rtPe" value="${curPe}" />
              <span class="vital-max">/ ${d.maxPe}</span>
            </div>
            <div class="vital-adjust-row">
              <button type="button" class="adj-btn" data-res="pe" data-delta="-2">-2</button>
              <button type="button" class="adj-btn" data-res="pe" data-delta="-1">-1</button>
              <button type="button" class="adj-btn" data-res="pe" data-delta="+1">+1</button>
              <button type="button" class="adj-btn" data-res="pe" data-delta="+2">+2</button>
            </div>
          </div>

          <div class="vital-panel">
            <div class="vital-head">
              <span>SANIDADE (SAN)</span>
              <span>${curSan <= Math.floor(d.maxSan / 2) ? "PERTURBADO" : "ESTÁVEL"}</span>
            </div>
            <div class="vital-numbers">
              <input type="number" class="vital-current-input" id="rtSan" value="${curSan}" />
              <span class="vital-max">/ ${d.maxSan}</span>
            </div>
            <div class="vital-adjust-row">
              <button type="button" class="adj-btn" data-res="san" data-delta="-5">-5</button>
              <button type="button" class="adj-btn" data-res="san" data-delta="-1">-1</button>
              <button type="button" class="adj-btn" data-res="san" data-delta="+1">+1</button>
              <button type="button" class="adj-btn" data-res="san" data-delta="+5">+5</button>
            </div>
          </div>
        `}

        <div class="vital-panel">
          <div class="vital-head">
            <span>CARGA &amp; PRESTÍGIO</span>
            <span>${d.overloaded ? "SOBRECARREGADO" : "NORMAL"}</span>
          </div>
          <div class="vital-numbers">
            <strong style="font-size:20px;">${d.currentLoad}</strong>
            <span class="vital-max">/ ${d.maxLoad} espaços</span>
          </div>
          <div style="display:flex;align-items:center;gap:8px;font-size:12px;">
            <span>PP:</span>
            <input type="number" class="vital-current-input" id="rtPp" style="width:68px;font-size:13px;padding:3px 6px;" value="${agent.patentPp || 0}" />
            <span class="vital-temp">${getPatentByPp(agent.patentPp || 0).name}</span>
          </div>
        </div>
      </div>

      <!-- Abas da Ficha -->
      <div class="sheet-tabs">
        <button type="button" class="sheet-tab-btn ${state.sheetTab === "overview" ? "active" : ""}" data-stab="overview">Atributos, Perícias &amp; Condições</button>
        <button type="button" class="sheet-tab-btn ${state.sheetTab === "abilities" ? "active" : ""}" data-stab="abilities">Poderes &amp; Rituais</button>
        <button type="button" class="sheet-tab-btn ${state.sheetTab === "gear" ? "active" : ""}" data-stab="gear">Arsenal &amp; Inventário</button>
        <button type="button" class="sheet-tab-btn ${state.sheetTab === "lore" ? "active" : ""}" data-stab="lore">Histórico &amp; Notas</button>
      </div>

      <div id="sheetTabContent"></div>
    `;

    bindSheetEvents(agent);
    renderSheetTabContent(agent);
  }

  function bindSheetEvents(agent) {
    document.getElementById("btnQuickLevelUp")?.addEventListener("click", () => openLevelUpModal(agent));
    document.getElementById("btnToggleRuleMode")?.addEventListener("click", async () => {
      agent.ruleMode = agent.ruleMode === "no_sanity" ? "standard" : "no_sanity";
      const d = computeDerivedStats(agent);
      agent.currentPv = Math.min(agent.currentPv ?? d.maxPv, d.maxPv);
      agent.currentPe = d.maxPe;
      agent.currentSan = d.maxSan;
      agent.currentPd = d.maxPd;
      await persistAgentMutation(agent);
      renderActiveSheet();
    });

    document.getElementById("btnRestFull")?.addEventListener("click", async () => {
      const d = computeDerivedStats(agent);
      agent.currentPv = d.maxPv;
      agent.currentPe = d.maxPe;
      agent.currentSan = d.maxSan;
      agent.currentPd = d.maxPd;
      await persistAgentMutation(agent);
      renderActiveSheet();
    });

    document.getElementById("btnSaveSheetNow")?.addEventListener("click", async () => {
      await persistAgentMutation(agent);
    });

    const bindNumInput = (id, prop, maxVal) => {
      document.getElementById(id)?.addEventListener("change", async (e) => {
        const val = Math.max(0, Number(e.target.value || 0));
        agent[prop] = typeof maxVal === "number" ? Math.min(val, maxVal) : val;
        await persistAgentMutation(agent);
        renderActiveSheet();
      });
    };

    const d = computeDerivedStats(agent);
    bindNumInput("rtPv", "currentPv", d.maxPv);
    bindNumInput("rtPe", "currentPe", d.maxPe);
    bindNumInput("rtSan", "currentSan", d.maxSan);
    bindNumInput("rtPd", "currentPd", d.maxPd);
    bindNumInput("rtPp", "patentPp");

    document.querySelectorAll(".adj-btn[data-res]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const res = btn.dataset.res;
        const delta = Number(btn.dataset.delta);
        if (res === "pv") agent.currentPv = clamp((agent.currentPv ?? d.maxPv) + delta, 0, d.maxPv);
        if (res === "pe") agent.currentPe = clamp((agent.currentPe ?? d.maxPe) + delta, 0, d.maxPe);
        if (res === "san") agent.currentSan = clamp((agent.currentSan ?? d.maxSan) + delta, 0, d.maxSan);
        if (res === "pd") agent.currentPd = clamp((agent.currentPd ?? d.maxPd) + delta, 0, d.maxPd);
        await persistAgentMutation(agent);
        renderActiveSheet();
      });
    });

    document.querySelectorAll("[data-stab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.sheetTab = btn.dataset.stab;
        renderActiveSheet();
      });
    });
  }

  function getBaseRitualCost(circle, agent) {
    let cost = Math.max(1, Number(circle || 1));
    if (agent?.classId === "ocultista" && (agent.pickedPowers || []).some((p) => p.includes("Tatuagem Ritualística"))) {
      cost = Math.max(1, cost - 1);
    }
    return cost;
  }

  function renderGroupedRitualsHtml(ritualNames, agent) {
    if (!ritualNames || ritualNames.length === 0) {
      return "<p class='section-sub'>Nenhum ritual adicionado.</p>";
    }

    const isNoSan = agent?.ruleMode === "no_sanity";
    const resLabel = isNoSan ? "PD" : "PE";
    const elementOrder = ["Sangue", "Morte", "Conhecimento", "Energia", "Medo"];
    const elementColors = {
      Sangue: "#f43f5e",
      Morte: "#cbd5e1",
      Conhecimento: "#eab308",
      Energia: "#d946ef",
      Medo: "#f8fafc"
    };

    const enriched = ritualNames.map((rName) => {
      const found = DATA.RITUALS.find((x) => x.name === rName);
      return found || {
        name: rName,
        element: "Medo",
        circle: 1,
        exec: "Padrão",
        range: "—",
        duration: "—",
        source: "Customizado",
        desc: "Ritual registrado na ficha."
      };
    });

    return elementOrder
      .map((el) => {
        const byElement = enriched.filter((r) => r.element === el);
        if (byElement.length === 0) return "";

        const circles = [1, 2, 3, 4]
          .map((c) => {
            const items = byElement.filter((r) => Number(r.circle) === c);
            if (items.length === 0) return "";
            const baseCost = getBaseRitualCost(c, agent);
            return `
              <div style="margin-top:10px;">
                <div style="font-family:var(--font-mono);font-size:10.5px;letter-spacing:0.08em;color:var(--ink-secondary);margin-bottom:6px;">
                  ${c}º CÍRCULO (BASE ${baseCost} ${resLabel})
                </div>
                <div style="display:flex;flex-direction:column;gap:8px;">
                  ${items.map((rObj) => `
                    <div style="padding:11px 13px;border-radius:8px;background:var(--bg-surface-sunken);border:1px solid var(--border-subtle);">
                      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
                        <strong>${escapeHtml(rObj.name)}</strong>
                        <span class="badge-src">${escapeHtml(rObj.exec || "Padrão")} · ${escapeHtml(rObj.range || "—")} · ${escapeHtml(rObj.duration || "—")}</span>
                      </div>
                      <p style="margin:5px 0 10px;font-size:12px;color:var(--ink-secondary);">${escapeHtml(rObj.desc || "")}</p>
                      <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
                        <button type="button" class="primary-action sm cast-ritual-btn" data-rname="${escapeAttr(rObj.name)}" data-cost="${baseCost}" data-extra="0">
                          Conjurar (${baseCost} ${resLabel})
                        </button>
                        <button type="button" class="ghost-btn sm cast-ritual-btn" data-rname="${escapeAttr(rObj.name)}" data-cost="${baseCost}" data-extra="2">
                          Discente (+2 ${resLabel})
                        </button>
                        <button type="button" class="ghost-btn sm cast-ritual-btn" data-rname="${escapeAttr(rObj.name)}" data-cost="${baseCost}" data-extra="5">
                          Verdadeiro (+5 ${resLabel})
                        </button>
                        <input type="number" min="0" value="${baseCost}" class="vital-current-input custom-ritual-cost" data-rname="${escapeAttr(rObj.name)}" style="width:58px;font-size:12px;padding:4px 6px;" title="Custo personalizado em ${resLabel}" />
                        <button type="button" class="ghost-btn sm cast-custom-ritual-btn" data-rname="${escapeAttr(rObj.name)}">
                          Gastar ${resLabel}
                        </button>
                      </div>
                    </div>
                  `).join("")}
                </div>
              </div>
            `;
          })
          .join("");

        return `
          <div style="margin-bottom:16px;padding:14px;border-radius:10px;background:rgba(255,255,255,0.015);border-left:3px solid ${elementColors[el] || "var(--accent)"};border-top:1px solid var(--border-subtle);border-right:1px solid var(--border-subtle);border-bottom:1px solid var(--border-subtle);">
            <div style="display:flex;justify-content:space-between;align-items:center;">
              <span style="font-family:var(--font-mono);font-size:12px;font-weight:700;letter-spacing:0.08em;color:${elementColors[el] || "var(--accent)"};text-transform:uppercase;">
                ${escapeHtml(el)}
              </span>
              <span class="badge-src">${byElement.length} ritual(is)</span>
            </div>
            ${circles}
          </div>
        `;
      })
      .join("");
  }

  async function spendAgentEffort(agent, cost, sourceLabel) {
    const amount = Math.max(0, Number(cost || 0));
    const isNoSan = agent.ruleMode === "no_sanity";
    const d = computeDerivedStats(agent);

    if (isNoSan) {
      const cur = agent.currentPd ?? d.maxPd;
      agent.currentPd = Math.max(0, cur - amount);
    } else {
      const cur = agent.currentPe ?? d.maxPe;
      agent.currentPe = Math.max(0, cur - amount);
    }

    state.diceLog.unshift({
      title: `Ritual: ${sourceLabel}`,
      total: `-${amount} ${isNoSan ? "PD" : "PE"}`,
      detail: `Restante: ${isNoSan ? `${agent.currentPd}/${d.maxPd} PD` : `${agent.currentPe}/${d.maxPe} PE`}`
    });
    if (state.diceLog.length > 25) state.diceLog.pop();

    await persistAgentMutation(agent);
    renderActiveSheet();
  }

  function formatRomanCat(cat) {
    const n = Number(cat || 0);
    if (n <= 0) return "0";
    if (n === 1) return "I";
    if (n === 2) return "II";
    if (n === 3) return "III";
    return "IV";
  }

  function computeCategoryUsage(agent) {
    const counts = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    const addCat = (c, qty = 1) => {
      const k = Math.min(4, Math.max(0, Number(c || 0)));
      counts[k] = (counts[k] || 0) + qty;
    };

    (agent.weapons || []).forEach((wEntry) => {
      const nw = normalizeWeaponEntry(wEntry);
      const w = DATA.WEAPONS.find((x) => x.name === nw.name);
      if (w) {
        const cat = Number(w.category || 0) + nw.mods.length + (nw.curses.length > 0 ? 1 + Math.max(0, nw.curses.length - 1) : 0);
        addCat(cat, 1);
      }
    });
    (agent.protections || []).forEach((pName) => {
      const p = DATA.PROTECTIONS.find((x) => x.name === pName);
      if (p) addCat(p.category, 1);
    });
    (agent.items || []).forEach((it) => {
      const base = DATA.GENERAL_ITEMS.find((x) => x.name === it.name);
      if (base) addCat(base.category, Number(it.qty || 1));
    });
    (agent.cursedItems || []).forEach((cName) => {
      const c = DATA.CURSED_ARTIFACTS.find((x) => x.name === cName);
      if (c) addCat(c.category, 1);
    });
    return counts;
  }

  function triggerWeaponAttackRoll(agent, nw) {
    const weaponObj = DATA.WEAPONS.find((x) => x.name === nw.name) || { name: nw.name, type: "", desc: "" };
    const isRanged = /Fogo|Disparo|Arremesso/i.test(weaponObj.type || "");
    const isAgile = /ágil/i.test(weaponObj.desc || "");
    const hasLamina = agent.classId === "ocultista" && agent.trailId === "lamina_paranormal" && Number(agent.nex || 5) >= 10;

    let skillName = isRanged ? "Pontaria" : "Luta";
    if (hasLamina && (agent.skillDegrees?.["Ocultismo"] || agent.trainedSkills?.includes("Ocultismo"))) {
      skillName = "Ocultismo";
    }

    const skObj = DATA.SKILLS.find((s) => s.name === skillName) || DATA.SKILLS[0];
    let attrKey = skObj.attr;
    if (!isRanged && isAgile && skillName === "Luta" && Number(agent.attributes?.agi || 0) > Number(agent.attributes?.for || 0)) {
      attrKey = "agi";
    }

    const attrVal = Number(agent.attributes?.[attrKey] ?? 1);
    let bonus = getSkillBonus(agent, skObj).bonus;
    (nw.mods || []).forEach((mName) => {
      const mObj = (DATA.WEAPON_MODS || []).find((m) => m.name === mName);
      if (mObj && mObj.atkBonus) bonus += Number(mObj.atkBonus);
    });

    openDiceDrawer();
    const sel = document.getElementById("diceSkillSelect");
    if (sel) sel.value = skillName;
    const poolInput = document.getElementById("dicePoolCount");
    const bonusInput = document.getElementById("diceFlatBonus");
    if (poolInput) poolInput.value = attrVal;
    if (bonusInput) bonusInput.value = bonus;

    executeSkillRoll(`Ataque: ${weaponObj.name} (${skillName})`, attrVal, bonus);
  }

  function triggerWeaponDamageRoll(agent, nw) {
    const weaponObj = DATA.WEAPONS.find((x) => x.name === nw.name) || { name: nw.name, damage: "1d4", type: "", desc: "" };
    let rawDmg = String(weaponObj.damage || "1d4").split("/")[0].trim();
    const isMeleeOrThrown = /Corpo a corpo|Arremesso/i.test(weaponObj.type || "");
    const isAgile = /ágil/i.test(weaponObj.desc || "");
    const forVal = Number(agent.attributes?.for || 0);
    const agiVal = Number(agent.attributes?.agi || 0);

    const extraDiceParts = [];
    let flatBonus = 0;

    if ((nw.mods || []).includes("Calibre Grosso")) {
      const mDie = rawDmg.match(/^(\d+)(d\d+)/i);
      if (mDie) rawDmg = `${Number(mDie[1]) + 1}${mDie[2]}`;
    }
    if ((nw.mods || []).includes("Cruel")) flatBonus += 2;
    if ((nw.curses || []).includes("Lancinante")) extraDiceParts.push("1d8");
    if ((nw.curses || []).includes("Erosiva")) extraDiceParts.push("1d8");

    if (isMeleeOrThrown) {
      flatBonus += isAgile ? Math.max(forVal, agiVal) : forVal;
    }

    const baseFormula = [rawDmg, ...extraDiceParts].join("+");
    const formula = flatBonus > 0 ? `${baseFormula}+${flatBonus}` : flatBonus < 0 ? `${baseFormula}${flatBonus}` : baseFormula;
    openDiceDrawer();
    const fInput = document.getElementById("customDiceFormula");
    if (fInput) fInput.value = formula;
    executeCustomFormula(formula);
  }

  function renderGearTabHtml(agent) {
    const d = computeDerivedStats(agent);
    const patent = getPatentByPp(agent.patentPp || 0);
    const catUsage = computeCategoryUsage(agent);
    const organized = (agent.pickedPowers || []).some((p) => p.includes("Inventário Organizado"));
    const loadPct = Math.min(100, Math.round((d.currentLoad / Math.max(1, d.maxLoad)) * 100));
    const tab = state.gearCatalogTab || "weapons";
    const q = (state.gearCatalogSearch || "").toLowerCase().trim();

    let catalogList = [];
    if (tab === "weapons") {
      catalogList = DATA.WEAPONS.filter((w) => !q || `${w.name} ${w.prof} ${w.type} ${w.dmgType} ${w.desc}`.toLowerCase().includes(q));
    } else if (tab === "protections") {
      catalogList = DATA.PROTECTIONS.filter((p) => !q || `${p.name} ${p.desc}`.toLowerCase().includes(q));
    } else if (tab === "items") {
      catalogList = DATA.GENERAL_ITEMS.filter((i) => !q || `${i.name} ${i.group} ${i.desc}`.toLowerCase().includes(q));
    } else {
      catalogList = DATA.CURSED_ARTIFACTS.filter((c) => !q || `${c.name} ${c.element} ${c.desc}`.toLowerCase().includes(q));
    }

    const weaponsCards = (agent.weapons || []).map((wEntry, idx) => {
      const nw = normalizeWeaponEntry(wEntry);
      const w = DATA.WEAPONS.find((x) => x.name === nw.name) || { name: nw.name, category: 0, damage: "—", crit: "20", range: "—", dmgType: "—", spaces: 1, desc: "" };
      let effCat = Number(w.category || 0) + nw.mods.length + (nw.curses.length > 0 ? 1 + Math.max(0, nw.curses.length - 1) : 0);
      let effSp = Number(w.spaces || 0);
      nw.mods.forEach((mName) => {
        const mObj = (DATA.WEAPON_MODS || []).find((m) => m.name === mName);
        if (mObj && mObj.spaceDelta) effSp += Number(mObj.spaceDelta);
      });
      effSp = Math.max(0, effSp);

      const modSelectOptions = (DATA.WEAPON_MODS || [])
        .map((m) => `<option value="${escapeAttr(m.name)}">+Mod: ${escapeHtml(m.name)}</option>`)
        .join("");
      const curseSelectOptions = (DATA.CURSES_WEAPON || [])
        .map((c) => `<option value="${escapeAttr(c.name)}">+Mald [${c.element}]: ${escapeHtml(c.name)}</option>`)
        .join("");

      return `
        <div class="gear-item-card">
          <div class="gear-item-top">
            <div>
              <strong>${escapeHtml(w.name)}</strong>
              <div class="gear-item-badges">
                <span class="badge-src">Cat ${formatRomanCat(effCat)}</span>
                <span class="badge-src">${effSp} esp</span>
                <span class="badge-src">${escapeHtml(w.dmgType || "—")}</span>
                <span class="badge-src">Crít ${escapeHtml(w.crit || "20")}</span>
                <span class="badge-src">${escapeHtml(w.range || "Curto")}</span>
                ${nw.mods.map((m) => `<button type="button" class="badge-src rm-wpn-mod" data-widx="${idx}" data-mname="${escapeAttr(m)}" style="color:var(--ok);cursor:pointer;" title="Clique para remover modificação">Mod: ${escapeHtml(m)} ✕</button>`).join("")}
                ${nw.curses.map((c) => `<button type="button" class="badge-src rm-wpn-curse" data-widx="${idx}" data-cname="${escapeAttr(c)}" style="color:#fda4af;cursor:pointer;" title="Clique para remover maldição">Mald: ${escapeHtml(c)} ✕</button>`).join("")}
              </div>
            </div>
            <button type="button" class="ghost-btn sm danger-text rm-weapon-btn" data-idx="${idx}" title="Remover arma">✕</button>
          </div>
          ${w.desc ? `<p class="gear-item-desc">${escapeHtml(w.desc)}</p>` : ""}
          <div class="gear-item-actions">
            <button type="button" class="primary-action sm roll-wpn-atk" data-widx="${idx}">🎯 Rolar Ataque</button>
            <button type="button" class="ghost-btn sm roll-wpn-dmg" data-widx="${idx}">💥 Dano (${escapeHtml(w.damage)})</button>
            <select class="compact-select wpn-add-mod-sel" data-widx="${idx}" style="max-width:170px;">
              <option value="">Aplicar modificação...</option>
              ${modSelectOptions}
            </select>
            <select class="compact-select wpn-add-curse-sel" data-widx="${idx}" style="max-width:185px;">
              <option value="">Aplicar maldição...</option>
              ${curseSelectOptions}
            </select>
          </div>
        </div>
      `;
    }).join("");

    const protCards = (agent.protections || []).map((pName, idx) => {
      const p = DATA.PROTECTIONS.find((x) => x.name === pName) || { name: pName, defense: 0, category: 0, spaces: 2, desc: "" };
      return `
        <div class="gear-item-card">
          <div class="gear-item-top">
            <div>
              <strong>${escapeHtml(p.name)}</strong>
              <div class="gear-item-badges">
                <span class="badge-src" style="color:var(--ok);">+${p.defense} Defesa</span>
                <span class="badge-src">Cat ${formatRomanCat(p.category)}</span>
                <span class="badge-src">${p.spaces} esp</span>
              </div>
            </div>
            <button type="button" class="ghost-btn sm danger-text rm-prot-btn" data-idx="${idx}" title="Remover proteção">✕</button>
          </div>
          ${p.desc ? `<p class="gear-item-desc">${escapeHtml(p.desc)}</p>` : ""}
        </div>
      `;
    }).join("");

    const generalCards = (agent.items || []).map((it, idx) => {
      const base = DATA.GENERAL_ITEMS.find((x) => x.name === it.name) || { name: it.name, category: 0, spaces: 1, group: "Geral", desc: "" };
      let unitSpace = Number(base.spaces || 0);
      if (organized && unitSpace === 0.5) unitSpace = 0.25;
      const totalSp = Math.round(unitSpace * Number(it.qty || 1) * 100) / 100;
      return `
        <div class="gear-item-card">
          <div class="gear-item-top">
            <div>
              <strong>${escapeHtml(base.name)}</strong>
              <div class="gear-item-badges">
                <span class="badge-src">${escapeHtml(base.group || "Item")}</span>
                <span class="badge-src">Cat ${formatRomanCat(base.category)}</span>
                <span class="badge-src">${totalSp} esp total</span>
              </div>
            </div>
            <div style="display:flex;align-items:center;gap:4px;">
              <button type="button" class="adj-btn qty-item-btn" data-idx="${idx}" data-delta="-1">−</button>
              <span style="font-family:var(--font-mono);font-size:12px;min-width:22px;text-align:center;">${it.qty || 1}</span>
              <button type="button" class="adj-btn qty-item-btn" data-idx="${idx}" data-delta="+1">+</button>
              <button type="button" class="ghost-btn sm danger-text rm-item-btn" data-idx="${idx}" title="Remover item">✕</button>
            </div>
          </div>
          ${base.desc ? `<p class="gear-item-desc">${escapeHtml(base.desc)}</p>` : ""}
        </div>
      `;
    }).join("");

    const cursedCards = (agent.cursedItems || []).map((cName, idx) => {
      const c = DATA.CURSED_ARTIFACTS.find((x) => x.name === cName) || { name: cName, element: "Medo", category: 2, spaces: 1, desc: "" };
      return `
        <div class="gear-item-card" style="border-left:3px solid var(--accent);">
          <div class="gear-item-top">
            <div>
              <strong>${escapeHtml(c.name)}</strong>
              <div class="gear-item-badges">
                <span class="badge-src">${escapeHtml(c.element)}</span>
                <span class="badge-src">Cat ${formatRomanCat(c.category)}</span>
                <span class="badge-src">${c.spaces || 1} esp</span>
              </div>
            </div>
            <button type="button" class="ghost-btn sm danger-text rm-cursed-btn" data-idx="${idx}" title="Remover artefato">✕</button>
          </div>
          ${c.desc ? `<p class="gear-item-desc">${escapeHtml(c.desc)}</p>` : ""}
        </div>
      `;
    }).join("");

    return `
      <div class="gear-status-strip">
        <div class="gear-meter-box">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;">
            <span class="tag-mono">CAPACIDADE DE CARGA (${d.overloaded ? "SOBRECARREGADO: -5 CARGA / -3m DESL" : "ESTÁVEL"})</span>
            <strong style="font-family:var(--font-mono);font-size:13px;color:${d.overloaded ? "var(--danger)" : "var(--ink-primary)"};">${d.currentLoad} / ${d.maxLoad} espaços</strong>
          </div>
          <div class="load-bar-track">
            <div class="load-bar-fill ${d.overloaded ? "over" : ""}" style="width:${loadPct}%;"></div>
          </div>
        </div>

        <div class="gear-patent-box">
          <span class="tag-mono">PATENTE: ${escapeHtml(patent.name.toUpperCase())} · CRÉDITO ${escapeHtml(patent.credit.toUpperCase())}</span>
          <div class="patent-cats-row">
            <span>Cat I: <strong>${catUsage[1]}/${patent.cat0}</strong></span>
            <span>Cat II: <strong>${catUsage[2]}/${patent.cat1}</strong></span>
            <span>Cat III: <strong>${catUsage[3]}/${patent.cat2}</strong></span>
            <span>Cat IV: <strong>${catUsage[4]}/${patent.cat3}</strong></span>
          </div>
        </div>
      </div>

      <div class="sheet-grid-two">
        <div class="surface-box">
          <h3>Catálogo de Requisição</h3>
          <div class="chip-group" style="margin-bottom:10px;">
            <button type="button" class="filter-chip ${tab === "weapons" ? "active" : ""}" data-gtab="weapons">Armas</button>
            <button type="button" class="filter-chip ${tab === "protections" ? "active" : ""}" data-gtab="protections">Proteções</button>
            <button type="button" class="filter-chip ${tab === "items" ? "active" : ""}" data-gtab="items">Gerais</button>
            <button type="button" class="filter-chip ${tab === "cursed" ? "active" : ""}" data-gtab="cursed">Amaldiçoados</button>
          </div>
          <input type="search" class="search-field" id="gearCatalogSearchInput" value="${escapeAttr(state.gearCatalogSearch)}" placeholder="Buscar no catálogo..." style="width:100%;margin-bottom:12px;" />

          <div class="catalog-mini-list">
            ${catalogList.slice(0, 35).map((entry) => {
              const meta = tab === "weapons"
                ? `${entry.damage} · Crít ${entry.crit} · ${entry.spaces} esp · Cat ${formatRomanCat(entry.category)}`
                : tab === "protections"
                ? `+${entry.defense} Defesa · ${entry.spaces} esp · Cat ${formatRomanCat(entry.category)}`
                : tab === "items"
                ? `${entry.group} · ${entry.spaces} esp · Cat ${formatRomanCat(entry.category)}`
                : `${entry.element} · ${entry.spaces} esp · Cat ${formatRomanCat(entry.category)}`;
              return `
                <div class="catalog-entry-row">
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:12.5px;">${escapeHtml(entry.name)}</div>
                    <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--accent);">${escapeHtml(meta)}</div>
                    <div style="font-size:11.5px;color:var(--ink-secondary);margin-top:2px;">${escapeHtml(entry.desc || "")}</div>
                  </div>
                  <button type="button" class="primary-action sm add-catalog-entry" data-etype="${tab}" data-ename="${escapeAttr(entry.name)}">+ Pegar</button>
                </div>
              `;
            }).join("") || "<p class='section-sub'>Nenhum item encontrado.</p>"}
          </div>
        </div>

        <div>
          <div class="surface-box">
            <h3>Arsenal Equipado (${(agent.weapons || []).length} armas · ${(agent.protections || []).length} proteções)</h3>
            <div class="gear-cards-stack">
              ${weaponsCards || "<p class='section-sub' style='margin-bottom:8px;'>Nenhuma arma equipada.</p>"}
              ${protCards}
            </div>
          </div>

          <div class="surface-box">
            <h3>Mochila &amp; Artefatos (${(agent.items || []).length + (agent.cursedItems || []).length})</h3>
            <div class="gear-cards-stack">
              ${generalCards}
              ${cursedCards}
              ${!generalCards && !cursedCards ? "<p class='section-sub' style='margin:0;'>Nenhum item geral ou amaldiçoado na mochila.</p>" : ""}
            </div>
          </div>
        </div>
      </div>
    `;
  }

  function getSurvivorMigrationNex(stage) {
    const st = Number(stage || 1);
    if (st <= 1) return 5;
    if (st === 2) return 10;
    if (st === 3) return 15;
    if (st === 4) return 20;
    return 25;
  }

  async function migrateSurvivorToClass(agent, targetClassId, targetNex, chosenTrailId) {
    const cls = DATA.CLASSES[targetClassId];
    if (!cls || cls.isSurvivor) return;

    const prevDerived = computeDerivedStats(agent);
    agent.previousSurvivorClass = {
      classId: agent.classId,
      stage: agent.stage || 1,
      trailId: agent.trailId || ""
    };

    agent.classId = targetClassId;
    agent.nex = Number(targetNex || getSurvivorMigrationNex(agent.stage || 1));
    agent.stage = undefined;
    if (chosenTrailId) agent.trailId = chosenTrailId;

    const locked = getLockedClassSkills(agent);
    if (locked.length > 0) {
      agent.trainedSkills = Array.from(new Set([...(agent.trainedSkills || []), ...locked]));
      agent.skillDegrees = agent.skillDegrees || {};
      locked.forEach((sk) => {
        agent.skillDegrees[sk] = Math.max(1, Number(agent.skillDegrees[sk] || 0));
      });
    }

    const nextDerived = computeDerivedStats(agent);
    agent.currentPv = Math.min(nextDerived.maxPv, (agent.currentPv ?? prevDerived.maxPv) + Math.max(0, nextDerived.maxPv - prevDerived.maxPv));
    agent.currentPe = Math.min(nextDerived.maxPe, (agent.currentPe ?? prevDerived.maxPe) + Math.max(0, nextDerived.maxPe - prevDerived.maxPe));
    agent.currentSan = Math.min(nextDerived.maxSan, (agent.currentSan ?? prevDerived.maxSan) + Math.max(0, nextDerived.maxSan - prevDerived.maxSan));
    agent.currentPd = Math.min(nextDerived.maxPd, (agent.currentPd ?? prevDerived.maxPd) + Math.max(0, nextDerived.maxPd - prevDerived.maxPd));

    await persistAgentMutation(agent);
    renderActiveSheet();
  }

  function renderSurvivorMigrationBox(agent) {
    const isSurvivor = agent.classId === "sobrevivente" || DATA.CLASSES[agent.classId]?.isSurvivor;
    if (!isSurvivor) return "";

    const curStage = Number(agent.stage || 1);
    const isStage5Mandatory = curStage >= 5;
    const sugNex = getSurvivorMigrationNex(curStage);
    return `
      <div class="surface-box" style="border-color:${isStage5Mandatory ? "var(--warn)" : "var(--accent)"};">
        <h3>${isStage5Mandatory ? "Estágio 5 — Migração de Classe Obrigatória" : "Migração de Sobrevivente (Disponível em Qualquer Estágio)"}</h3>
        <p class="section-sub" style="margin-bottom:12px;">
          ${isStage5Mandatory
            ? "O personagem atingiu o <strong>Estágio 5</strong>: o próximo passo obrigatório é escolher sua classe operacional (<strong>Combatente</strong>, <strong>Especialista</strong> ou <strong>Ocultista</strong>)."
            : `Você pode migrar do <strong>Estágio ${curStage}</strong> para <strong>Combatente</strong>, <strong>Especialista</strong> ou <strong>Ocultista</strong> a qualquer momento, preservando atributos, origem e inventário.`
          }
        </p>
        <div class="dossier-lines">
          <div class="line-field">
            <label>Nova Classe</label>
            <select class="line-select" id="migTargetClass">
              <option value="combatente">Combatente</option>
              <option value="especialista">Especialista</option>
              <option value="ocultista">Ocultista</option>
            </select>
          </div>
          <div class="line-field">
            <label>NEX Inicial Após Migração</label>
            <select class="line-select" id="migTargetNex">
              ${DATA.NEX_LEVELS.map((n) => `<option value="${n}" ${n === sugNex ? "selected" : ""}>NEX ${n}%</option>`).join("")}
            </select>
          </div>
        </div>
        <div style="margin-top:12px;display:flex;justify-content:flex-end;">
          <button type="button" class="primary-action sm" id="btnConfirmSurvivorMigration">Confirmar Migração de Classe</button>
        </div>
      </div>
    `;
  }

  function renderSheetTabContent(agent) {
    const wrap = document.getElementById("sheetTabContent");
    if (!wrap) return;

    if (state.sheetTab === "overview") {
      wrap.innerHTML = `
        <div class="sheet-grid-two">
          <div>
            <div class="surface-box">
              <h3>Atributos (Edição em Tempo Real)</h3>
              <div style="display:grid;grid-template-columns:repeat(5,1fr);gap:8px;text-align:center;">
                ${DATA.ATTRIBUTES.map((attr) => {
                  const v = Number(agent.attributes?.[attr.key] ?? 1);
                  return `
                    <div style="padding:10px 4px;border-radius:8px;background:var(--bg-surface-sunken);border:1px solid var(--border-subtle);">
                      <span class="attr-abbr">${attr.abbr}</span>
                      <div style="font-family:var(--font-mono);font-size:20px;font-weight:700;margin:4px 0;">${v}</div>
                      <div style="display:flex;justify-content:center;gap:4px;">
                        <button type="button" class="adj-btn rt-attr-btn" data-a="${attr.key}" data-d="-1">−</button>
                        <button type="button" class="adj-btn rt-attr-btn" data-a="${attr.key}" data-d="+1">+</button>
                      </div>
                    </div>
                  `;
                }).join("")}
              </div>
            </div>

            <div class="surface-box">
              <h3>Condições Ativas</h3>
              <div class="conditions-wrap">
                ${DATA.CONDITIONS.map((c) => {
                  const active = (agent.conditions || []).includes(c);
                  return `<button type="button" class="cond-chip ${active ? "active" : ""}" data-cond="${escapeAttr(c)}">${escapeHtml(c)}</button>`;
                }).join("")}
              </div>
            </div>
          </div>

          <div class="surface-box">
            <h3>Perícias (Clique no bônus para rolar no Rolador)</h3>
            <div class="skills-table-wrap">
              ${DATA.SKILLS.map((sk) => {
                const { deg, bonus } = getSkillBonus(agent, sk);
                const attrVal = Number(agent.attributes?.[sk.attr] ?? 1);
                const degLabel = deg === 3 ? "EXPERT" : deg === 2 ? "VETERANO" : deg === 1 ? "TREINADO" : "LEIGO";
                const degClass = deg === 3 ? "expert" : deg === 2 ? "veterano" : deg === 1 ? "treinado" : "";
                return `
                  <div class="skill-row">
                    <div>
                      <strong>${escapeHtml(sk.name)}</strong>
                      <span style="color:var(--ink-muted);font-size:11px;"> (${sk.attr.toUpperCase()}${sk.trainedOnly ? "*" : ""}${sk.loadPenalty ? "+" : ""})</span>
                    </div>
                    <span class="deg-badge ${degClass}">${degLabel}</span>
                    <button type="button" class="skill-roll-trigger roll-this-skill" data-sk="${escapeAttr(sk.name)}" data-attr="${attrVal}" data-bonus="${bonus}">
                      ${attrVal <= 0 ? "2d20p" : attrVal + "d20"} ${bonus >= 0 ? "+" + bonus : bonus}
                    </button>
                    <button type="button" class="adj-btn cycle-deg-btn" data-sk="${escapeAttr(sk.name)}" title="Alternar grau de treino">↻</button>
                  </div>
                `;
              }).join("")}
            </div>
          </div>
        </div>
      `;

      wrap.querySelectorAll(".rt-attr-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const k = btn.dataset.a;
          const delta = Number(btn.dataset.d);
          agent.attributes[k] = clamp(Number(agent.attributes[k] ?? 1) + delta, -3, 6);
          const d = computeDerivedStats(agent);
          agent.currentPv = Math.min(agent.currentPv ?? d.maxPv, d.maxPv);
          agent.currentPe = d.maxPe;
          agent.currentSan = d.maxSan;
          agent.currentPd = d.maxPd;
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll("[data-cond]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const c = btn.dataset.cond;
          const list = agent.conditions || [];
          agent.conditions = list.includes(c) ? list.filter((x) => x !== c) : [...list, c];
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".cycle-deg-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const skName = btn.dataset.sk;
          agent.skillDegrees = agent.skillDegrees || {};
          const cur = Number(agent.skillDegrees[skName] || (agent.trainedSkills?.includes(skName) ? 1 : 0));
          const next = (cur + 1) % 4;
          agent.skillDegrees[skName] = next;
          if (next > 0 && !(agent.trainedSkills || []).includes(skName)) {
            agent.trainedSkills = [...(agent.trainedSkills || []), skName];
          }
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".roll-this-skill").forEach((btn) => {
        btn.addEventListener("click", () => {
          openDiceDrawer();
          document.getElementById("diceSkillSelect").value = btn.dataset.sk;
          document.getElementById("dicePoolCount").value = btn.dataset.attr;
          document.getElementById("diceFlatBonus").value = btn.dataset.bonus;
          executeSkillRoll(btn.dataset.sk, Number(btn.dataset.attr), Number(btn.dataset.bonus));
        });
      });
    } else if (state.sheetTab === "abilities") {
      const cls = DATA.CLASSES[agent.classId] || DATA.CLASSES.combatente;
      const orig = DATA.ORIGINS.find((o) => o.id === agent.originId);
      const trail = (cls.trails || []).find((t) => t.id === agent.trailId);

      wrap.innerHTML = `
        <div class="sheet-grid-two">
          <div>
            <div class="surface-box">
              <h3>Origem, Classe &amp; Trilha</h3>
              ${orig ? `<p><strong>${escapeHtml(orig.power.name)} (Origem):</strong> ${escapeHtml(orig.power.desc)}</p>` : ""}
              ${(cls.baseAbilities || []).map((ab) => `<p><strong>${escapeHtml(ab.name)}:</strong> ${escapeHtml(ab.desc)}</p>`).join("")}
              ${trail ? Object.entries(trail.powers).map(([lvl, pw]) =>
                `<p><strong>[${cls.isSurvivor ? "Estágio " + lvl : "NEX " + lvl + "%"}] ${escapeHtml(pw.name)}:</strong> ${escapeHtml(pw.desc)}</p>`
              ).join("") : "<p class='section-sub'>Nenhuma trilha selecionada ainda.</p>"}
            </div>

            ${renderSurvivorMigrationBox(agent)}

            <div class="surface-box">
              <h3>Poderes Selecionados (${(agent.pickedPowers || []).length + (agent.pickedParanormalPowers || []).length})</h3>
              <p>${[...(agent.pickedPowers || []), ...(agent.pickedParanormalPowers || [])].map((p) => escapeHtml(p)).join(" · ") || "Nenhum poder adicional escolhido."}</p>
            </div>
          </div>

          <div class="surface-box">
            <h3>Rituais Conhecidos por Elemento &amp; Círculo (DT ${getRitualDt(agent)})</h3>
            <div style="display:flex;gap:8px;margin-bottom:14px;">
              <select class="line-select" id="sheetAddRitualSel">
                ${DATA.RITUALS.map((r) => `<option value="${escapeAttr(r.name)}">[${r.element} · ${r.circle}º] ${escapeHtml(r.name)}</option>`).join("")}
              </select>
              <button type="button" class="primary-action sm" id="sheetAddRitualBtn">+ Aprender</button>
            </div>
            ${renderGroupedRitualsHtml(agent.pickedRituals, agent)}
          </div>
        </div>
      `;

      document.getElementById("btnConfirmSurvivorMigration")?.addEventListener("click", async () => {
        const targetClass = document.getElementById("migTargetClass")?.value || "combatente";
        const targetNex = Number(document.getElementById("migTargetNex")?.value || 5);
        await migrateSurvivorToClass(agent, targetClass, targetNex, "");
      });

      document.getElementById("sheetAddRitualBtn")?.addEventListener("click", async () => {
        const val = document.getElementById("sheetAddRitualSel").value;
        if (!(agent.pickedRituals || []).includes(val)) {
          agent.pickedRituals = [...(agent.pickedRituals || []), val];
          await persistAgentMutation(agent);
          renderActiveSheet();
        }
      });

      wrap.querySelectorAll(".cast-ritual-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const rName = btn.dataset.rname;
          const totalCost = Number(btn.dataset.cost || 0) + Number(btn.dataset.extra || 0);
          const modeTag = Number(btn.dataset.extra) === 2 ? " (Discente)" : Number(btn.dataset.extra) === 5 ? " (Verdadeiro)" : "";
          await spendAgentEffort(agent, totalCost, `${rName}${modeTag}`);
        });
      });

      wrap.querySelectorAll(".cast-custom-ritual-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const rName = btn.dataset.rname;
          const inputEl = wrap.querySelector(`.custom-ritual-cost[data-rname="${CSS.escape(rName)}"]`);
          const customCost = Number(inputEl?.value || 0);
          await spendAgentEffort(agent, customCost, `${rName} (Custom)`);
        });
      });
    } else if (state.sheetTab === "gear") {
      wrap.innerHTML = renderGearTabHtml(agent);

      wrap.querySelectorAll("[data-gtab]").forEach((btn) => {
        btn.addEventListener("click", () => {
          state.gearCatalogTab = btn.dataset.gtab;
          renderSheetTabContent(agent);
        });
      });

      document.getElementById("gearCatalogSearchInput")?.addEventListener("input", (e) => {
        state.gearCatalogSearch = e.target.value;
        renderSheetTabContent(agent);
        const inp = document.getElementById("gearCatalogSearchInput");
        if (inp) {
          inp.focus();
          inp.setSelectionRange(inp.value.length, inp.value.length);
        }
      });

      wrap.querySelectorAll(".add-catalog-entry").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const etype = btn.dataset.etype;
          const ename = btn.dataset.ename;
          if (etype === "weapons") {
            agent.weapons = [...(agent.weapons || []), { name: ename, mods: [], curses: [] }];
          } else if (etype === "protections") {
            if (!(agent.protections || []).includes(ename)) {
              agent.protections = [...(agent.protections || []), ename];
            }
          } else if (etype === "items") {
            agent.items = agent.items || [];
            const ex = agent.items.find((i) => i.name === ename);
            if (ex) ex.qty = Number(ex.qty || 1) + 1;
            else agent.items.push({ name: ename, qty: 1 });
          } else if (etype === "cursed") {
            agent.cursedItems = [...(agent.cursedItems || []), ename];
          }
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".rm-weapon-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.idx);
          agent.weapons = (agent.weapons || []).filter((_, i) => i !== idx);
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".rm-prot-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.idx);
          agent.protections = (agent.protections || []).filter((_, i) => i !== idx);
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".qty-item-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.idx);
          const delta = Number(btn.dataset.delta);
          agent.items = agent.items || [];
          if (agent.items[idx]) {
            const nextQty = Number(agent.items[idx].qty || 1) + delta;
            if (nextQty <= 0) agent.items.splice(idx, 1);
            else agent.items[idx].qty = nextQty;
          }
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".rm-item-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.idx);
          agent.items = (agent.items || []).filter((_, i) => i !== idx);
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".rm-cursed-btn").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.idx);
          agent.cursedItems = (agent.cursedItems || []).filter((_, i) => i !== idx);
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".roll-wpn-atk").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.widx);
          const nw = normalizeWeaponEntry((agent.weapons || [])[idx]);
          if (nw.name) triggerWeaponAttackRoll(agent, nw);
        });
      });

      wrap.querySelectorAll(".roll-wpn-dmg").forEach((btn) => {
        btn.addEventListener("click", () => {
          const idx = Number(btn.dataset.widx);
          const nw = normalizeWeaponEntry((agent.weapons || [])[idx]);
          if (nw.name) triggerWeaponDamageRoll(agent, nw);
        });
      });

      wrap.querySelectorAll(".wpn-add-mod-sel").forEach((sel) => {
        sel.addEventListener("change", async (e) => {
          const modName = e.target.value;
          if (!modName) return;
          const idx = Number(sel.dataset.widx);
          agent.weapons = agent.weapons || [];
          const nw = normalizeWeaponEntry(agent.weapons[idx]);
          if (!nw.mods.includes(modName)) nw.mods.push(modName);
          agent.weapons[idx] = nw;
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".wpn-add-curse-sel").forEach((sel) => {
        sel.addEventListener("change", async (e) => {
          const curseName = e.target.value;
          if (!curseName) return;
          const idx = Number(sel.dataset.widx);
          agent.weapons = agent.weapons || [];
          const nw = normalizeWeaponEntry(agent.weapons[idx]);
          if (!nw.curses.includes(curseName)) nw.curses.push(curseName);
          agent.weapons[idx] = nw;
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".rm-wpn-mod").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.widx);
          const mName = btn.dataset.mname;
          const nw = normalizeWeaponEntry((agent.weapons || [])[idx]);
          nw.mods = nw.mods.filter((m) => m !== mName);
          agent.weapons[idx] = nw;
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });

      wrap.querySelectorAll(".rm-wpn-curse").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const idx = Number(btn.dataset.widx);
          const cName = btn.dataset.cname;
          const nw = normalizeWeaponEntry((agent.weapons || [])[idx]);
          nw.curses = nw.curses.filter((c) => c !== cName);
          agent.weapons[idx] = nw;
          await persistAgentMutation(agent);
          renderActiveSheet();
        });
      });
    } else {
      wrap.innerHTML = `
        <div class="surface-box">
          <h3>Dossiê Narrativo &amp; Anotações</h3>
          <div class="dossier-lines">
            <div class="line-field">
              <label>Aparência</label>
              <textarea class="line-textarea" id="rtAppearance">${escapeHtml(agent.appearance || "")}</textarea>
            </div>
            <div class="line-field">
              <label>Personalidade</label>
              <textarea class="line-textarea" id="rtPersonality">${escapeHtml(agent.personality || "")}</textarea>
            </div>
            <div class="line-field">
              <label>Histórico &amp; Objetivo</label>
              <textarea class="line-textarea" id="rtHistory">${escapeHtml(agent.history || "")}</textarea>
            </div>
            <div class="line-field">
              <label>Anotações de Missão / Interlúdio</label>
              <textarea class="line-textarea" id="rtNotes">${escapeHtml(agent.notes || "")}</textarea>
            </div>
          </div>
        </div>
      `;
      const bindText = (id, key) => {
        document.getElementById(id)?.addEventListener("change", async (e) => {
          agent[key] = e.target.value;
          await persistAgentMutation(agent);
        });
      };
      bindText("rtAppearance", "appearance");
      bindText("rtPersonality", "personality");
      bindText("rtHistory", "history");
      bindText("rtNotes", "notes");
    }
  }

  async function persistAgentMutation(agent) {
    agent.updatedAt = Date.now();
    const idx = state.agents.findIndex((a) => a.id === agent.id);
    if (idx >= 0) state.agents[idx] = agent;
    if (window.CloudStore) {
      await window.CloudStore.saveAgent(agent);
    }
  }

  /* ==========================================================================
     PROGRESSÃO RÁPIDA POR CLASSE (CARDS DE OPÇÕES ESCOLHÍVEIS)
     ========================================================================== */
  function getNextNex(currentNex) {
    const idx = DATA.NEX_LEVELS.indexOf(Number(currentNex));
    if (idx >= 0 && idx < DATA.NEX_LEVELS.length - 1) return DATA.NEX_LEVELS[idx + 1];
    return 99;
  }

  function openLevelUpModal(agent) {
    const isSurvStage5 = (agent.classId === "sobrevivente" || DATA.CLASSES[agent.classId]?.isSurvivor) && Number(agent.stage || 1) >= 5;
    if (isSurvStage5) {
      state.sheetTab = "abilities";
      renderActiveSheet();
      document.getElementById("migTargetClass")?.focus();
      return;
    }
    const cls = DATA.CLASSES[agent.classId] || DATA.CLASSES.combatente;
    const isSurvivor = cls.isSurvivor || agent.classId === "sobrevivente";
    const nextNex = isSurvivor ? null : getNextNex(agent.nex || 5);
    const nextStage = isSurvivor ? Math.min(5, Number(agent.stage || 1) + 1) : null;

    const choices = {
      attrBonus: null,
      trailId: agent.trailId || "",
      classPower: null,
      paranormalPower: null,
      ritualName: null,
      trainedSkillPick: null
    };

    const hasAttrIncrease = isSurvivor
      ? nextStage === 3
      : [20, 50, 80, 95].includes(nextNex);

    const hasTrailChoice = isSurvivor
      ? nextStage === 2
      : nextNex === 10;

    const hasClassPower = !isSurvivor && (nextNex === 15 || (nextNex > 15 && (nextNex - 15) % 15 === 0));
    const hasRitualGain = agent.classId === "ocultista" && !isSurvivor;
    const hasSurvivorSkillPick = isSurvivor && nextStage === 2;

    state.levelUpSession = { agent, isSurvivor, nextNex, nextStage, choices };

    const modal = document.getElementById("levelUpModal");
    const title = document.getElementById("levelUpTitle");
    const subtitle = document.getElementById("levelUpSubtitle");
    const body = document.getElementById("levelUpBody");

    subtitle.textContent = `CLASSE ${cls.name.toUpperCase()} // PROGRESSÃO RÁPIDA`;
    title.textContent = isSurvivor
      ? `Avançar para o Estágio ${nextStage}`
      : `Avançar de NEX ${agent.nex || 5}% para NEX ${nextNex}%`;

    let sectionsHtml = "";

    if (hasAttrIncrease) {
      const cap = isSurvivor ? 3 : 5;
      sectionsHtml += `
        <div class="levelup-section">
          <h4>Aumento de Atributo (+1 até o limite ${cap})</h4>
          <div class="levelup-cards">
            ${DATA.ATTRIBUTES.map((a) => {
              const cur = Number(agent.attributes?.[a.key] ?? 1);
              return `
                <button type="button" class="pick-card" data-pick-type="attrBonus" data-pick-val="${a.key}">
                  <strong>${a.name} (${a.abbr})</strong>
                  <div class="option-card-desc">Atual: ${cur} → Novo: ${Math.min(cap, cur + 1)}</div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    if (hasTrailChoice || (!agent.trailId && ((isSurvivor && nextStage >= 2) || (!isSurvivor && nextNex >= 10)))) {
      sectionsHtml += `
        <div class="levelup-section">
          <h4>Escolha de Trilha de ${cls.name}</h4>
          <div class="levelup-cards">
            ${(cls.trails || []).map((t) => {
              const firstPower = Object.values(t.powers)[0];
              return `
                <button type="button" class="pick-card ${choices.trailId === t.id ? "active" : ""}" data-pick-type="trailId" data-pick-val="${t.id}">
                  <strong>${escapeHtml(t.name)}</strong>
                  <div class="option-card-desc">${escapeHtml(firstPower?.name || "")}: ${escapeHtml(firstPower?.desc || "")}</div>
                </button>
              `;
            }).join("")}
          </div>
        </div>
      `;
    }

    if (hasClassPower) {
      sectionsHtml += `
        <div class="levelup-section">
          <h4>Poder de ${cls.name} / Poder Geral</h4>
          <div class="levelup-cards">
            ${(cls.powers || []).map((pw) => `
              <button type="button" class="pick-card" data-pick-type="classPower" data-pick-val="${escapeAttr(pw.name)}">
                <strong>${escapeHtml(pw.name)}</strong>
                <div class="option-card-meta">Pré-req: ${escapeHtml(pw.req || "—")}</div>
                <div class="option-card-desc">${escapeHtml(pw.desc)}</div>
              </button>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (hasRitualGain) {
      const allowedCircles = nextNex >= 85 ? 4 : nextNex >= 55 ? 3 : nextNex >= 25 ? 2 : 1;
      const pool = DATA.RITUALS.filter((r) => r.circle <= allowedCircles && !(agent.pickedRituals || []).includes(r.name));
      sectionsHtml += `
        <div class="levelup-section">
          <h4>Aprender Novo Ritual (Até ${allowedCircles}º Círculo)</h4>
          <div class="levelup-cards">
            ${pool.slice(0, 18).map((r) => `
              <button type="button" class="pick-card" data-pick-type="ritualName" data-pick-val="${escapeAttr(r.name)}">
                <strong>${escapeHtml(r.name)}</strong>
                <div class="option-card-meta">${r.element} · ${r.circle}º Círculo</div>
                <div class="option-card-desc">${escapeHtml(r.desc)}</div>
              </button>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (hasSurvivorSkillPick) {
      sectionsHtml += `
        <div class="levelup-section">
          <h4>Trilha Esperto — Perícia Treinada Adicional</h4>
          <div class="levelup-cards">
            ${DATA.SKILLS.filter((s) => !(agent.trainedSkills || []).includes(s.name)).map((s) => `
              <button type="button" class="pick-card" data-pick-type="trainedSkillPick" data-pick-val="${escapeAttr(s.name)}">
                <strong>${escapeHtml(s.name)}</strong>
                <div class="option-card-desc">Torna-se treinado (+5)</div>
              </button>
            `).join("")}
          </div>
        </div>
      `;
    }

    if (!sectionsHtml) {
      sectionsHtml = `
        <div class="overview-box">
          <h4>Ganhos Automáticos do Patamar</h4>
          <p class="section-sub" style="margin:0;">Este avanço aplica os ganhos automáticos de PV, PE/SAN (ou PD) e limite de PE/PD por turno da classe sem exigir seleção manual adicional.</p>
        </div>
      `;
    }

    body.innerHTML = sectionsHtml;
    modal.classList.remove("hidden");

    body.querySelectorAll(".pick-card").forEach((card) => {
      card.addEventListener("click", () => {
        const type = card.dataset.pickType;
        const val = card.dataset.pickVal;
        body.querySelectorAll(`.pick-card[data-pick-type="${type}"]`).forEach((c) => c.classList.remove("active"));
        card.classList.add("active");
        state.levelUpSession.choices[type] = val;
      });
    });
  }

  async function confirmLevelUp() {
    const sess = state.levelUpSession;
    if (!sess) return;
    const { agent, isSurvivor, nextNex, nextStage, choices } = sess;

    const prevDerived = computeDerivedStats(agent);

    if (isSurvivor) {
      agent.stage = nextStage;
    } else {
      agent.nex = nextNex;
    }

    if (choices.trailId) agent.trailId = choices.trailId;
    if (choices.attrBonus) {
      const cap = isSurvivor ? 3 : 5;
      agent.attributes[choices.attrBonus] = Math.min(cap, Number(agent.attributes[choices.attrBonus] ?? 1) + 1);
    }
    if (choices.classPower) {
      agent.pickedPowers = [...(agent.pickedPowers || []), choices.classPower];
      if (choices.classPower === "Transcender") {
        agent.pickedParanormalPowers = [...(agent.pickedParanormalPowers || []), "Transcender"];
      }
    }
    if (choices.ritualName) {
      agent.pickedRituals = [...(agent.pickedRituals || []), choices.ritualName];
    }
    if (choices.trainedSkillPick) {
      agent.trainedSkills = Array.from(new Set([...(agent.trainedSkills || []), choices.trainedSkillPick]));
      agent.skillDegrees = agent.skillDegrees || {};
      agent.skillDegrees[choices.trainedSkillPick] = Math.max(1, Number(agent.skillDegrees[choices.trainedSkillPick] || 0));
    }

    const nextDerived = computeDerivedStats(agent);
    agent.currentPv = Math.min(nextDerived.maxPv, (agent.currentPv ?? prevDerived.maxPv) + Math.max(0, nextDerived.maxPv - prevDerived.maxPv));
    agent.currentPe = Math.min(nextDerived.maxPe, (agent.currentPe ?? prevDerived.maxPe) + Math.max(0, nextDerived.maxPe - prevDerived.maxPe));
    agent.currentSan = Math.min(nextDerived.maxSan, (agent.currentSan ?? prevDerived.maxSan) + Math.max(0, nextDerived.maxSan - prevDerived.maxSan));
    agent.currentPd = Math.min(nextDerived.maxPd, (agent.currentPd ?? prevDerived.maxPd) + Math.max(0, nextDerived.maxPd - prevDerived.maxPd));

    document.getElementById("levelUpModal").classList.add("hidden");
    state.levelUpSession = null;

    await persistAgentMutation(agent);
    renderActiveSheet();
  }

  /* ==========================================================================
     ROLADOR DE DADOS INTEGRADO
     ========================================================================== */
  function openDiceDrawer() {
    const drawer = document.getElementById("diceDrawer");
    if (!drawer) return;
    drawer.classList.add("open-drawer");
    document.body.classList.add("dice-open");
  }

  function closeDiceDrawer() {
    const drawer = document.getElementById("diceDrawer");
    if (!drawer) return;
    drawer.classList.remove("open-drawer");
    document.body.classList.remove("dice-open");
  }

  function populateDiceSkillDropdown(agent) {
    const sel = document.getElementById("diceSkillSelect");
    if (!sel || !agent) return;
    sel.innerHTML = `<option value="">Rolagem avulsa / Atributo</option>` + DATA.SKILLS.map((sk) => {
      const attrVal = Number(agent.attributes?.[sk.attr] ?? 1);
      const { bonus } = getSkillBonus(agent, sk);
      return `<option value="${escapeAttr(sk.name)}" data-attr="${attrVal}" data-bonus="${bonus}">${escapeHtml(sk.name)} (${attrVal}d20 ${bonus >= 0 ? "+" + bonus : bonus})</option>`;
    }).join("");
  }

  function rollDie(sides) {
    return Math.floor(Math.random() * sides) + 1;
  }

  function executeSkillRoll(label, attrVal, flatBonus) {
    const extraD20 = Math.max(0, Number(document.getElementById("diceExtraD20")?.value || 0));
    const penD20 = Math.max(0, Number(document.getElementById("dicePenaltyD20")?.value || 0));

    let rolls = [];
    let total;
    let modeText = "";

    if (attrVal <= 0) {
      const count = 2 + Math.abs(attrVal) + penD20;
      for (let i = 0; i < count; i++) rolls.push(rollDie(20));
      const worst = Math.min(...rolls);
      total = worst + flatBonus;
      modeText = `Pior de [${rolls.join(", ")}]`;
    } else {
      const count = Math.max(1, attrVal + extraD20 - penD20);
      for (let i = 0; i < count; i++) rolls.push(rollDie(20));
      const best = Math.max(...rolls);
      total = best + flatBonus;
      modeText = `Melhor de [${rolls.join(", ")}]`;
    }

    const bonusStr = flatBonus >= 0 ? `+${flatBonus}` : `${flatBonus}`;
    pushDiceResult(label, total, `${modeText} ${bonusStr}`);
  }

  function executeSimpleDie(sides) {
    const r = rollDie(sides);
    pushDiceResult(`1d${sides}`, r, `Dado: [${r}]`);
  }

  function executeCustomFormula(rawFormula) {
    const clean = (rawFormula || "").replace(/\s+/g, "").toLowerCase();
    if (!clean) return;
    const tokens = clean.match(/[+-]?[^+-]+/g) || [];
    let sum = 0;
    const parts = [];

    for (const tok of tokens) {
      const sign = tok.startsWith("-") ? -1 : 1;
      const body = tok.replace(/^[+-]/, "");
      const m = body.match(/^(\d*)d(\d+)$/);
      if (m) {
        const qtd = Math.min(30, Math.max(1, Number(m[1] || 1)));
        const faces = Math.min(1000, Math.max(2, Number(m[2])));
        const rolls = [];
        for (let i = 0; i < qtd; i++) rolls.push(rollDie(faces));
        const sub = rolls.reduce((a, b) => a + b, 0) * sign;
        sum += sub;
        parts.push(`${sign < 0 ? "-" : ""}${qtd}d${faces}[${rolls.join(",")}]`);
      } else if (/^\d+$/.test(body)) {
        const n = Number(body) * sign;
        sum += n;
        parts.push(n >= 0 ? `+${n}` : `${n}`);
      }
    }

    pushDiceResult(rawFormula.trim(), sum, parts.join(" "));
  }

  function pushDiceResult(title, total, detail) {
    const spot = document.getElementById("diceSpotlight");
    if (spot) {
      spot.querySelector(".spotlight-label").textContent = title.toUpperCase();
      spot.querySelector(".spotlight-value").textContent = String(total);
      spot.querySelector(".spotlight-detail").textContent = detail;
    }
    state.diceLog.unshift({ title, total, detail });
    if (state.diceLog.length > 25) state.diceLog.pop();

    const logEl = document.getElementById("diceLog");
    if (logEl) {
      logEl.innerHTML = state.diceLog.map((item) => `
        <div class="dice-log-item">
          <strong>${escapeHtml(item.title)} = ${item.total}</strong>
          <div style="color:var(--ink-secondary);">${escapeHtml(item.detail)}</div>
        </div>
      `).join("");
    }
  }

  /* ==========================================================================
     HELPERS & CONTA FIREBASE
     ========================================================================== */
  function getPatentByPp(pp) {
    const n = Number(pp || 0);
    let current = DATA.PATENT_TIERS[0];
    for (const t of DATA.PATENT_TIERS) {
      if (n >= t.minPp) current = t;
    }
    return current;
  }

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  function bindGlobalControls() {
    document.querySelectorAll(".nav-pill[data-view]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });

    document.getElementById("btnStartWizard")?.addEventListener("click", () => {
      state.wizardDraft = createDefaultDraft();
      state.wizardStep = 0;
      switchView("wizard");
    });

    document.getElementById("searchAgentsInput")?.addEventListener("input", (e) => {
      state.filters.search = e.target.value;
      renderLibrary();
    });

    document.querySelectorAll("#classFilterGroup .filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#classFilterGroup .filter-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.filters.classFilter = btn.dataset.class;
        renderLibrary();
      });
    });

    document.querySelectorAll("#modeFilterGroup .filter-chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#modeFilterGroup .filter-chip").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        state.filters.modeFilter = btn.dataset.mode;
        renderLibrary();
      });
    });

    document.getElementById("importJsonInput")?.addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const text = await file.text();
        const parsed = JSON.parse(text);
        if (parsed && parsed.name) {
          parsed.id = parsed.id || ("ag_" + Date.now().toString(36));
          state.agents.unshift(parsed);
          if (window.CloudStore) await window.CloudStore.saveAgent(parsed);
          renderLibrary();
        }
      } catch (err) {
        console.warn("Erro ao importar JSON:", err);
      }
      e.target.value = "";
    });

    // Wizard Prev / Next / Reset
    document.getElementById("btnWizardPrev")?.addEventListener("click", () => {
      if (state.wizardStep > 0) {
        state.wizardStep -= 1;
        renderWizard();
      }
    });

    document.getElementById("btnWizardNext")?.addEventListener("click", async () => {
      if (state.wizardStep < WIZARD_STEPS.length - 1) {
        state.wizardStep += 1;
        renderWizard();
      } else {
        await finalizeWizardDraft();
      }
    });

    document.getElementById("btnWizardReset")?.addEventListener("click", () => {
      state.wizardDraft = createDefaultDraft();
      state.wizardStep = 0;
      renderWizard();
    });

    // Rolador de Dados
    document.getElementById("btnToggleDice")?.addEventListener("click", () => {
      const drawer = document.getElementById("diceDrawer");
      if (drawer?.classList.contains("open-drawer")) closeDiceDrawer();
      else openDiceDrawer();
    });
    document.getElementById("btnCloseDice")?.addEventListener("click", closeDiceDrawer);

    document.querySelectorAll(".die-btn[data-die]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const die = btn.dataset.die;
        if (die === "d20") {
          const pool = Number(document.getElementById("dicePoolCount")?.value || 1);
          const bonus = Number(document.getElementById("diceFlatBonus")?.value || 0);
          const sel = document.getElementById("diceSkillSelect");
          const skLabel = sel?.value || "Rolagem d20";
          executeSkillRoll(skLabel, pool, bonus);
        } else {
          const faces = Number(die.replace("d", ""));
          executeSimpleDie(faces);
        }
      });
    });

    document.getElementById("diceSkillSelect")?.addEventListener("change", (e) => {
      const opt = e.target.selectedOptions[0];
      if (!opt || !opt.value) return;
      document.getElementById("dicePoolCount").value = opt.dataset.attr || 1;
      document.getElementById("diceFlatBonus").value = opt.dataset.bonus || 0;
    });

    document.getElementById("btnRollSelectedSkill")?.addEventListener("click", () => {
      const pool = Number(document.getElementById("dicePoolCount")?.value || 1);
      const bonus = Number(document.getElementById("diceFlatBonus")?.value || 0);
      const label = document.getElementById("diceSkillSelect")?.value || `Teste (${pool}d20)`;
      executeSkillRoll(label, pool, bonus);
    });

    document.getElementById("btnRollFormula")?.addEventListener("click", () => {
      executeCustomFormula(document.getElementById("customDiceFormula")?.value || "");
    });

    document.getElementById("btnClearDiceLog")?.addEventListener("click", () => {
      state.diceLog = [];
      document.getElementById("diceLog").innerHTML = "";
    });

    // Modal de Conta Firebase
    const accModal = document.getElementById("accountModal");
    document.getElementById("btnAccount")?.addEventListener("click", () => accModal.classList.remove("hidden"));
    document.getElementById("btnCloseAccountModal")?.addEventListener("click", () => accModal.classList.add("hidden"));

    const fbMsg = document.getElementById("authFeedback");
    document.getElementById("btnSignIn")?.addEventListener("click", async () => {
      const email = document.getElementById("authEmail").value.trim();
      const pass = document.getElementById("authPassword").value;
      try {
        await window.CloudStore.signInEmail(email, pass);
        fbMsg.textContent = "Autenticado com sucesso.";
      } catch (err) {
        fbMsg.textContent = err.message || "Falha ao entrar.";
      }
    });

    document.getElementById("btnSignUp")?.addEventListener("click", async () => {
      const email = document.getElementById("authEmail").value.trim();
      const pass = document.getElementById("authPassword").value;
      try {
        await window.CloudStore.signUpEmail(email, pass);
        fbMsg.textContent = "Conta criada com sucesso.";
      } catch (err) {
        fbMsg.textContent = err.message || "Falha ao cadastrar.";
      }
    });

    document.getElementById("btnSignOut")?.addEventListener("click", async () => {
      try {
        await window.CloudStore.signOutUser();
        fbMsg.textContent = "Sessão encerrada; retornando ao modo anônimo.";
      } catch (err) {
        fbMsg.textContent = err.message || "Erro ao sair.";
      }
    });

    // Modal de Progressão Rápida
    const lvlModal = document.getElementById("levelUpModal");
    document.getElementById("btnCloseLevelModal")?.addEventListener("click", () => lvlModal.classList.add("hidden"));
    document.getElementById("btnCancelLevelUp")?.addEventListener("click", () => lvlModal.classList.add("hidden"));
    document.getElementById("btnConfirmLevelUp")?.addEventListener("click", confirmLevelUp);
  }

  window.App = {
    async onCloudReady() {
      if (window.CloudStore) {
        state.agents = await window.CloudStore.loadAgents();
        if (!state.activeAgentId && state.agents.length > 0) {
          state.activeAgentId = state.agents[0].id;
        }
      }
      renderLibrary();
      if (state.view === "sheet") renderActiveSheet();
    }
  };

  document.addEventListener("DOMContentLoaded", () => {
    bindGlobalControls();
    if (window.CloudStore && typeof window.CloudStore.loadAgents === "function") {
      window.CloudStore.loadAgents().then((list) => {
        state.agents = list || [];
        if (!state.activeAgentId && state.agents.length > 0) state.activeAgentId = state.agents[0].id;
        renderLibrary();
      });
    } else {
      renderLibrary();
    }
  });
})();
