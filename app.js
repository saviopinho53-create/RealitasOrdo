(function () {
  const STORAGE_KEY = "ordem_paranormal_agents_v1";

  const state = {
    view: "library",
    agents: loadAgents(),
    search: "",
    activeAgentId: null,
    activeTab: "resumo",
    wizardStep: 0,
    editingId: null,
    draft: createEmptyDraft()
  };

  const els = {
    viewLibrary: document.getElementById("view-library"),
    viewWizard: document.getElementById("view-wizard"),
    viewSheet: document.getElementById("view-sheet"),
    btnViewLibrary: document.getElementById("btn-view-library"),
    btnViewWizard: document.getElementById("btn-view-wizard"),
    btnCancelWizard: document.getElementById("btn-cancel-wizard"),
    btnPrevStep: document.getElementById("btn-prev-step"),
    btnNextStep: document.getElementById("btn-next-step"),
    btnSaveAgent: document.getElementById("btn-save-agent"),
    wizardSteps: document.getElementById("wizard-steps"),
    wizardBody: document.getElementById("wizard-body"),
    wizardTitle: document.getElementById("wizard-title"),
    agentsList: document.getElementById("agents-list"),
    searchAgents: document.getElementById("search-agents"),
    btnImportJson: document.getElementById("btn-import-json"),
    fileImportJson: document.getElementById("file-import-json"),
    sheetContainer: document.getElementById("sheet-container")
  };

  const STEPS = [
    "Identidade & NEX",
    "Atributos",
    "Classe & Trilha",
    "Origem & Perícias",
    "Poderes, Rituais & Itens"
  ];

  function createEmptyDraft() {
    return {
      id: null,
      name: "",
      player: "",
      nex: 5,
      attributes: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
      className: "Combatente",
      trackId: "aniquilador",
      originId: "academico",
      trainedSkills: [],
      powers: [],
      rituals: [],
      items: [],
      modifications: [],
      notes: "",
      currentPv: null,
      currentPe: null,
      currentSan: null
    };
  }

  function loadAgents() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveAgents() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state.agents));
    } catch (err) {
      console.error("Erro ao salvar no localStorage:", err);
    }
  }

  function getNexInfo(nex) {
    return ORDEM_DATA.nexTable.find((row) => row.nex === Number(nex)) || ORDEM_DATA.nexTable[0];
  }

  function getClassInfo(className) {
    return ORDEM_DATA.classes[className] || ORDEM_DATA.classes.Combatente;
  }

  function getOriginInfo(originId) {
    return ORDEM_DATA.origins.find((o) => o.id === originId) || ORDEM_DATA.origins[0];
  }

  function getRequiredSkillsCount(agent) {
    const cls = getClassInfo(agent.className);
    const intBonus = Math.max(0, Number(agent.attributes.INT || 0));
    return cls.baseSkillsCount + intBonus;
  }

  function calculateStats(agent) {
    const nexRow = getNexInfo(agent.nex);
    const cls = getClassInfo(agent.className);
    const origin = getOriginInfo(agent.originId);
    const stepsAbove5 = Math.max(0, (Number(agent.nex) - 5) / 5);

    const vig = Number(agent.attributes.VIG || 0);
    const pre = Number(agent.attributes.PRE || 0);
    const agi = Number(agent.attributes.AGI || 0);

    let maxPv = cls.pvInit + vig + stepsAbove5 * (cls.pvLevel + vig);
    let maxPe = cls.peInit + pre + stepsAbove5 * (cls.peLevel + pre);
    let maxSan = cls.sanInit + stepsAbove5 * cls.sanLevel;

    if (origin.id === "desgarrado") {
      maxPv += stepsAbove5 * 1;
    }
    if (origin.id === "universitario") {
      maxPe += 1 + stepsAbove5 * 1;
    }
    if (origin.id === "vitima") {
      maxSan += stepsAbove5 * 1;
    }
    if (origin.id === "cultista_arrependido") {
      maxSan = Math.max(1, maxSan - 10);
    }
    if (agent.powers.includes("sangue_de_ferro")) {
      maxPv += stepsAbove5 * 2;
    }
    if (agent.powers.includes("potencial_aprimorado")) {
      maxPe += stepsAbove5 * 1;
    }

    const defense = 10 + agi;
    const displacement = 9; // 6 quadrados / 9 metros padrão

    return {
      rank: nexRow.rank,
      peLimit: nexRow.peLimit,
      maxPv: Math.max(1, Math.round(maxPv)),
      maxPe: Math.max(1, Math.round(maxPe)),
      maxSan: Math.max(1, Math.round(maxSan)),
      defense,
      displacement
    };
  }

  function getSkillTrainingBonus(agent, skillName) {
    const origin = getOriginInfo(agent.originId);
    const isOriginSkill = origin.skill === skillName;
    const isTrained = isOriginSkill || agent.trainedSkills.includes(skillName);
    if (!isTrained) return 0;
    if (Number(agent.nex) >= 70) return 15;
    if (Number(agent.nex) >= 35) return 10;
    return 5;
  }

  function setView(viewName) {
    state.view = viewName;
    els.viewLibrary.classList.toggle("is-active", viewName === "library");
    els.viewWizard.classList.toggle("is-active", viewName === "wizard");
    els.viewSheet.classList.toggle("is-active", viewName === "sheet");

    els.btnViewLibrary.classList.toggle("is-active", viewName === "library");
    els.btnViewWizard.classList.toggle("is-active", viewName === "wizard");

    if (viewName === "library") renderLibrary();
    if (viewName === "wizard") renderWizard();
    if (viewName === "sheet") renderSheet();
  }

  function openWizard(existingAgent = null) {
    if (existingAgent) {
      state.editingId = existingAgent.id;
      state.draft = JSON.parse(JSON.stringify(existingAgent));
      els.wizardTitle.textContent = `Editando Agente — ${existingAgent.name || "Sem Nome"}`;
    } else {
      state.editingId = null;
      state.draft = createEmptyDraft();
      els.wizardTitle.textContent = "Criação de Agente";
    }
    state.wizardStep = 0;
    setView("wizard");
  }

  function renderLibrary() {
    const q = state.search.trim().toLowerCase();
    const filtered = state.agents.filter((a) => {
      const cls = getClassInfo(a.className);
      const track = cls.tracks.find((t) => t.id === a.trackId);
      const text = `${a.name} ${a.player} ${a.className} ${track ? track.name : ""} ${a.nex}%`.toLowerCase();
      return !q || text.includes(q);
    });

    if (!filtered.length) {
      els.agentsList.innerHTML = `
        <div class="empty-state" style="grid-column: 1 / -1;">
          <h3>Nenhuma ficha encontrada</h3>
          <p class="muted">Crie um novo agente ou importe um arquivo JSON para começar.</p>
          <div style="margin-top: 14px;">
            <button type="button" id="btn-empty-create" class="btn btn-primary">+ Criar Primeiro Agente</button>
          </div>
        </div>
      `;
      const btnEmpty = document.getElementById("btn-empty-create");
      if (btnEmpty) btnEmpty.addEventListener("click", () => openWizard());
      return;
    }

    els.agentsList.innerHTML = filtered
      .map((agent) => {
        const stats = calculateStats(agent);
        const cls = getClassInfo(agent.className);
        const track = cls.tracks.find((t) => t.id === agent.trackId);
        return `
          <article class="agent-card">
            <div>
              <div class="agent-meta">NEX ${agent.nex}% · ${stats.rank}</div>
              <h3>${escapeHtml(agent.name || "Agente sem nome")}</h3>
              <div class="muted">${escapeHtml(agent.className)} — ${escapeHtml(track ? track.name : "")}</div>
              <div class="agent-meta" style="margin-top: 10px;">
                PV ${stats.maxPv} · PE ${stats.maxPe} · SAN ${stats.maxSan} · DEF ${stats.defense}
              </div>
            </div>
            <div style="display: flex; gap: 8px; flex-wrap: wrap;">
              <button type="button" class="btn btn-primary btn-sm" data-open-agent="${agent.id}">Abrir Dossiê</button>
              <button type="button" class="btn btn-ghost btn-sm" data-edit-agent="${agent.id}">Editar</button>
              <button type="button" class="btn btn-danger btn-sm" data-delete-agent="${agent.id}">Excluir</button>
            </div>
          </article>
        `;
      })
      .join("");

    els.agentsList.querySelectorAll("[data-open-agent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeAgentId = btn.dataset.openAgent;
        state.activeTab = "resumo";
        setView("sheet");
      });
    });

    els.agentsList.querySelectorAll("[data-edit-agent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const found = state.agents.find((a) => a.id === btn.dataset.editAgent);
        if (found) openWizard(found);
      });
    });

    els.agentsList.querySelectorAll("[data-delete-agent]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.deleteAgent;
        state.agents = state.agents.filter((a) => a.id !== id);
        saveAgents();
        renderLibrary();
      });
    });
  }

  function renderWizard() {
    els.wizardSteps.innerHTML = STEPS.map((label, idx) => {
      const cls =
        idx === state.wizardStep
          ? "step-item is-current"
          : idx < state.wizardStep
          ? "step-item is-done"
          : "step-item";
      return `<li class="${cls}" data-step-jump="${idx}"><strong>ETAPA 0${idx + 1}</strong>${label}</li>`;
    }).join("");

    els.wizardSteps.querySelectorAll("[data-step-jump]").forEach((el) => {
      el.addEventListener("click", () => {
        state.wizardStep = Number(el.dataset.stepJump);
        renderWizard();
      });
    });

    els.btnPrevStep.disabled = state.wizardStep === 0;
    const isLast = state.wizardStep === STEPS.length - 1;
    els.btnNextStep.hidden = isLast;
    els.btnSaveAgent.hidden = !isLast;

    if (state.wizardStep === 0) renderStepIdentity();
    if (state.wizardStep === 1) renderStepAttributes();
    if (state.wizardStep === 2) renderStepClassTrack();
    if (state.wizardStep === 3) renderStepOriginSkills();
    if (state.wizardStep === 4) renderStepPowersRitualsItems();
  }

  function renderStepIdentity() {
    const d = state.draft;
    const nexInfo = getNexInfo(d.nex);
    els.wizardBody.innerHTML = `
      <div class="grid-3">
        <div class="field">
          <label for="wiz-name">Nome do Agente</label>
          <input id="wiz-name" type="text" class="input" value="${escapeAttr(d.name)}" placeholder="Ex: Arthur Cervero" />
        </div>
        <div class="field">
          <label for="wiz-player">Jogador</label>
          <input id="wiz-player" type="text" class="input" value="${escapeAttr(d.player)}" placeholder="Seu nome" />
        </div>
        <div class="field">
          <label for="wiz-nex">NEX (Exposição Paranormal)</label>
          <select id="wiz-nex" class="select">
            ${ORDEM_DATA.nexTable
              .map(
                (row) =>
                  `<option value="${row.nex}" ${Number(d.nex) === row.nex ? "selected" : ""}>${row.nex}% — ${row.rank}</option>`
              )
              .join("")}
          </select>
        </div>
      </div>
      <div style="margin-top: 16px;" class="agent-meta">
        Patente automática: <strong>${nexInfo.rank}</strong> · Limite de PE por turno: <strong>${nexInfo.peLimit} PE</strong>
      </div>
    `;

    // Atualiza draft sem destruir o input em foco
    document.getElementById("wiz-name").addEventListener("input", (e) => {
      state.draft.name = e.target.value;
    });
    document.getElementById("wiz-player").addEventListener("input", (e) => {
      state.draft.player = e.target.value;
    });
    document.getElementById("wiz-nex").addEventListener("change", (e) => {
      state.draft.nex = Number(e.target.value);
      renderStepIdentity();
    });
  }

  function buildPentagonSvg(attrs) {
    const order = ["AGI", "FOR", "INT", "PRE", "VIG"];
    const cx = 135;
    const cy = 128;
    const maxR = 82;
    const maxVal = 5;

    const pointAt = (index, ratio) => {
      const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5;
      const r = maxR * ratio;
      return {
        x: cx + r * Math.cos(angle),
        y: cy + r * Math.sin(angle)
      };
    };

    const rings = [0.25, 0.5, 0.75, 1]
      .map((ratio) => {
        const pts = order
          .map((_, i) => {
            const p = pointAt(i, ratio);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          })
          .join(" ");
        return `<polygon class="pentagon-web" points="${pts}" />`;
      })
      .join("");

    const axes = order
      .map((_, i) => {
        const p = pointAt(i, 1);
        return `<line class="pentagon-axis" x1="${cx}" y1="${cy}" x2="${p.x.toFixed(1)}" y2="${p.y.toFixed(1)}" />`;
      })
      .join("");

    const valuePoints = order
      .map((code, i) => {
        const val = Math.max(0, Math.min(maxVal, Number(attrs[code] || 0)));
        const ratio = Math.max(0.08, val / maxVal);
        const p = pointAt(i, ratio);
        return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
      })
      .join(" ");

    const labels = order
      .map((code, i) => {
        const p = pointAt(i, 1.24);
        const val = Number(attrs[code] || 0);
        return `
          <text class="pentagon-label" x="${p.x.toFixed(1)}" y="${(p.y - 4).toFixed(1)}" text-anchor="middle">${code}</text>
          <text class="pentagon-val" x="${p.x.toFixed(1)}" y="${(p.y + 10).toFixed(1)}" text-anchor="middle">(${val})</text>
        `;
      })
      .join("");

    return `
      <svg class="pentagon-svg" viewBox="0 0 270 255" role="img" aria-label="Pentágono de Atributos">
        ${rings}
        ${axes}
        <polygon class="pentagon-shape" points="${valuePoints}" />
        ${labels}
      </svg>
    `;
  }

  function renderStepAttributes() {
    const attrs = state.draft.attributes;
    const nexInfo = getNexInfo(state.draft.nex);
    const totalPointsAllowed = 4 + nexInfo.attrIncreases;
    const currentSum = Object.values(attrs).reduce((acc, v) => acc + Number(v || 0), 0);

    els.wizardBody.innerHTML = `
      <div class="attr-layout">
        <div class="pentagon-box">
          ${buildPentagonSvg(attrs)}
          <div class="agent-meta">Pontos alocados: <strong>${currentSum}</strong> / ${totalPointsAllowed} (NEX ${state.draft.nex}%)</div>
        </div>
        <div>
          <p class="muted" style="margin-bottom: 14px;">
            Distribua os pontos entre os 5 atributos (padrão inicial 1 em cada, até 5).
          </p>
          <div class="grid-5">
            ${ORDEM_DATA.attributes
              .map((a) => {
                const val = Number(attrs[a.code] || 0);
                return `
                  <div class="attr-card">
                    <div class="attr-code">${a.code}</div>
                    <div style="font-size: 0.78rem; color: var(--muted);">${a.name}</div>
                    <div class="attr-value">${val}</div>
                    <div class="attr-controls">
                      <button type="button" class="btn btn-ghost btn-sm" data-attr-dec="${a.code}">-</button>
                      <button type="button" class="btn btn-ghost btn-sm" data-attr-inc="${a.code}">+</button>
                    </div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>
    `;

    els.wizardBody.querySelectorAll("[data-attr-dec]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.attrDec;
        state.draft.attributes[code] = Math.max(0, Number(state.draft.attributes[code] || 0) - 1);
        renderStepAttributes();
      });
    });

    els.wizardBody.querySelectorAll("[data-attr-inc]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const code = btn.dataset.attrInc;
        state.draft.attributes[code] = Math.min(5, Number(state.draft.attributes[code] || 0) + 1);
        renderStepAttributes();
      });
    });
  }

  function renderStepClassTrack() {
    const d = state.draft;
    const cls = getClassInfo(d.className);

    els.wizardBody.innerHTML = `
      <div class="field">
        <label>Classe</label>
        <div class="option-grid">
          ${Object.keys(ORDEM_DATA.classes)
            .map((cName) => {
              const cInfo = ORDEM_DATA.classes[cName];
              return `
                <button type="button" class="option-card ${d.className === cName ? "is-selected" : ""}" data-select-class="${cName}">
                  <span class="option-title">${cName}</span>
                  <span class="option-desc">${cInfo.summary}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="field" style="margin-top: 20px;">
        <label>Trilha de ${d.className}</label>
        <div class="option-grid">
          ${cls.tracks
            .map(
              (tr) => `
                <button type="button" class="option-card ${d.trackId === tr.id ? "is-selected" : ""}" data-select-track="${tr.id}">
                  <span class="option-title">${tr.name}</span>
                  <span class="option-desc">${tr.desc}</span>
                </button>
              `
            )
            .join("")}
        </div>
      </div>
    `;

    els.wizardBody.querySelectorAll("[data-select-class]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const chosen = btn.dataset.selectClass;
        state.draft.className = chosen;
        const firstTrack = ORDEM_DATA.classes[chosen].tracks[0];
        state.draft.trackId = firstTrack ? firstTrack.id : "";
        renderStepClassTrack();
      });
    });

    els.wizardBody.querySelectorAll("[data-select-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.draft.trackId = btn.dataset.selectTrack;
        renderStepClassTrack();
      });
    });
  }

  function renderStepOriginSkills() {
    const d = state.draft;
    const origin = getOriginInfo(d.originId);
    const maxSkills = getRequiredSkillsCount(d);

    els.wizardBody.innerHTML = `
      <div class="field">
        <label for="wiz-origin">Origem</label>
        <select id="wiz-origin" class="select">
          ${ORDEM_DATA.origins
            .map(
              (o) =>
                `<option value="${o.id}" ${d.originId === o.id ? "selected" : ""}>${o.name} (Perícia: ${o.skill})</option>`
            )
            .join("")}
        </select>
        <div class="panel" style="margin-top: 10px; background: var(--surface-alt);">
          <strong>Poder da Origem — ${origin.powerName}:</strong>
          <p class="muted">${origin.powerDesc}</p>
        </div>
      </div>

      <div class="field" style="margin-top: 20px;">
        <label>
          Perícias Treinadas adicionais: <strong>${d.trainedSkills.length}</strong> / ${maxSkills}
          <span class="muted">(Perícia da origem <strong>${origin.skill}</strong> já aplicada automaticamente)</span>
        </label>
        <div class="skills-grid">
          ${ORDEM_DATA.skills
            .map((sk) => {
              const isOrigin = origin.skill === sk.name;
              const isSelected = isOrigin || d.trainedSkills.includes(sk.name);
              return `
                <button type="button" class="skill-chip ${isSelected ? "is-selected" : ""}" data-skill-name="${sk.name}" ${isOrigin ? "disabled" : ""}>
                  <span>${sk.name} <small class="muted">(${sk.attr})</small></span>
                  <span>${isOrigin ? "Origem" : isSelected ? "✓" : "+"}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>
    `;

    document.getElementById("wiz-origin").addEventListener("change", (e) => {
      state.draft.originId = e.target.value;
      const newOrigin = getOriginInfo(e.target.value);
      state.draft.trainedSkills = state.draft.trainedSkills.filter((s) => s !== newOrigin.skill);
      renderStepOriginSkills();
    });

    els.wizardBody.querySelectorAll("[data-skill-name]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const sName = btn.dataset.skillName;
        const idx = state.draft.trainedSkills.indexOf(sName);
        if (idx >= 0) {
          state.draft.trainedSkills.splice(idx, 1);
        } else if (state.draft.trainedSkills.length < maxSkills) {
          state.draft.trainedSkills.push(sName);
        }
        renderStepOriginSkills();
      });
    });
  }

  function renderStepPowersRitualsItems() {
    const d = state.draft;
    const itemsText = d.items.join("\n");

    els.wizardBody.innerHTML = `
      <div class="field">
        <label>Poderes</label>
        <div class="option-grid">
          ${ORDEM_DATA.powers
            .map((pw) => {
              const active = d.powers.includes(pw.id);
              return `
                <button type="button" class="option-card ${active ? "is-selected" : ""}" data-toggle-power="${pw.id}">
                  <span class="option-title">${pw.name} <span class="badge">${pw.type}</span></span>
                  <span class="option-desc">${pw.desc}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="field" style="margin-top: 22px;">
        <label>Rituais (inclui Amaldiçoar Arma em Sangue, Morte, Conhecimento e Energia)</label>
        <div class="option-grid">
          ${ORDEM_DATA.rituals
            .map((rt) => {
              const active = d.rituals.includes(rt.id);
              return `
                <button type="button" class="option-card ${active ? "is-selected" : ""}" data-toggle-ritual="${rt.id}">
                  <span class="option-title">${rt.name} <span class="badge">${rt.element}</span></span>
                  <span class="option-desc">${rt.desc}</span>
                </button>
              `;
            })
            .join("")}
        </div>
      </div>

      <div class="grid-2" style="margin-top: 22px;">
        <div class="field">
          <label for="wiz-items">Inventário (um item por linha)</label>
          <textarea id="wiz-items" class="textarea" placeholder="Ex: Pistola (Cat. I)&#10;Bandoleira (Cat. I)">${escapeHtml(itemsText)}</textarea>
        </div>
        <div class="field">
          <label>Melhorias de Item</label>
          <div class="option-grid">
            ${ORDEM_DATA.modifications
              .map((mod) => {
                const active = d.modifications.includes(mod.id);
                return `
                  <button type="button" class="option-card ${active ? "is-selected" : ""}" data-toggle-mod="${mod.id}">
                    <span class="option-title">${mod.name} (+Cat. ${mod.categoryCost})</span>
                    <span class="option-desc">${mod.desc}</span>
                  </button>
                `;
              })
              .join("")}
          </div>
        </div>
      </div>

      <div class="field" style="margin-top: 18px;">
        <label for="wiz-notes">Anotações / Histórico</label>
        <textarea id="wiz-notes" class="textarea" placeholder="Anotações de investigação, aparências ou objetivos...">${escapeHtml(d.notes)}</textarea>
      </div>
    `;

    els.wizardBody.querySelectorAll("[data-toggle-power]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.togglePower;
        toggleInArray(state.draft.powers, id);
        renderStepPowersRitualsItems();
      });
    });

    els.wizardBody.querySelectorAll("[data-toggle-ritual]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleRitual;
        toggleInArray(state.draft.rituals, id);
        renderStepPowersRitualsItems();
      });
    });

    els.wizardBody.querySelectorAll("[data-toggle-mod]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleMod;
        toggleInArray(state.draft.modifications, id);
        renderStepPowersRitualsItems();
      });
    });

    document.getElementById("wiz-items").addEventListener("input", (e) => {
      state.draft.items = e.target.value
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
    });

    document.getElementById("wiz-notes").addEventListener("input", (e) => {
      state.draft.notes = e.target.value;
    });
  }

  function toggleInArray(arr, value) {
    const idx = arr.indexOf(value);
    if (idx >= 0) arr.splice(idx, 1);
    else arr.push(value);
  }

  function saveDraftAgent() {
    const stats = calculateStats(state.draft);
    const agent = {
      ...state.draft,
      id: state.editingId || `agent_${Date.now()}`,
      name: (state.draft.name || "Agente sem nome").trim(),
      currentPv: state.draft.currentPv !== null ? state.draft.currentPv : stats.maxPv,
      currentPe: state.draft.currentPe !== null ? state.draft.currentPe : stats.maxPe,
      currentSan: state.draft.currentSan !== null ? state.draft.currentSan : stats.maxSan
    };

    const existingIdx = state.agents.findIndex((a) => a.id === agent.id);
    if (existingIdx >= 0) state.agents[existingIdx] = agent;
    else state.agents.unshift(agent);

    saveAgents();
    state.activeAgentId = agent.id;
    state.activeTab = "resumo";
    setView("sheet");
  }

  function renderSheet() {
    const agent = state.agents.find((a) => a.id === state.activeAgentId);
    if (!agent) {
      setView("library");
      return;
    }

    const stats = calculateStats(agent);
    const cls = getClassInfo(agent.className);
    const track = cls.tracks.find((t) => t.id === agent.trackId);
    const origin = getOriginInfo(agent.originId);

    const curPv = agent.currentPv ?? stats.maxPv;
    const curPe = agent.currentPe ?? stats.maxPe;
    const curSan = agent.currentSan ?? stats.maxSan;

    els.sheetContainer.innerHTML = `
      <div class="sheet-header">
        <div>
          <div class="agent-meta">NEX ${agent.nex}% · ${stats.rank} · Limite PE/Turno: ${stats.peLimit}</div>
          <h2 style="margin: 2px 0;">${escapeHtml(agent.name)}</h2>
          <div class="muted">${escapeHtml(agent.className)} (${escapeHtml(track ? track.name : "")}) · Origem: ${escapeHtml(origin.name)}</div>
        </div>
        <div style="display: flex; gap: 8px; flex-wrap: wrap;">
          <button type="button" id="btn-sheet-nex-up" class="btn btn-ghost btn-sm">+5% NEX</button>
          <button type="button" id="btn-sheet-edit" class="btn btn-ghost btn-sm">Editar</button>
          <button type="button" id="btn-sheet-export" class="btn btn-ghost btn-sm">Exportar JSON</button>
          <button type="button" id="btn-sheet-back" class="btn btn-primary btn-sm">Voltar</button>
        </div>
      </div>

      <div class="stats-strip">
        <div class="stat-box">
          <div class="stat-label">PONTOS DE VIDA (PV)</div>
          <div class="stat-num">${curPv} / ${stats.maxPv}</div>
          <div class="stat-adjust">
            <button type="button" class="btn btn-ghost btn-sm" data-delta-stat="currentPv:-1">-1</button>
            <button type="button" class="btn btn-ghost btn-sm" data-delta-stat="currentPv:1">+1</button>
          </div>
        </div>
        <div class="stat-box">
          <div class="stat-label">PONTOS DE ESFORÇO (PE)</div>
          <div class="stat-num">${curPe} / ${stats.maxPe}</div>
          <div class="stat-adjust">
            <button type="button" class="btn btn-ghost btn-sm" data-delta-stat="currentPe:-1">-1</button>
            <button type="button" class="btn btn-ghost btn-sm" data-delta-stat="currentPe:1">+1</button>
          </div>
        </div>
        <div class="stat-box">
          <div class="stat-label">SANIDADE (SAN)</div>
          <div class="stat-num">${curSan} / ${stats.maxSan}</div>
          <div class="stat-adjust">
            <button type="button" class="btn btn-ghost btn-sm" data-delta-stat="currentSan:-1">-1</button>
            <button type="button" class="btn btn-ghost btn-sm" data-delta-stat="currentSan:1">+1</button>
          </div>
        </div>
        <div class="stat-box">
          <div class="stat-label">DEFESA</div>
          <div class="stat-num">${stats.defense}</div>
          <div class="muted" style="font-size: 0.78rem;">10 + AGI (${agent.attributes.AGI})</div>
        </div>
        <div class="stat-box">
          <div class="stat-label">DESLOCAMENTO</div>
          <div class="stat-num">${stats.displacement}m</div>
          <div class="muted" style="font-size: 0.78rem;">6 quadrados</div>
        </div>
      </div>

      <div class="tabs" role="tablist">
        ${["resumo", "pericias", "poderes_rituais", "inventario"]
          .map((tab) => {
            const labels = {
              resumo: "Atributos & Resumo",
              pericias: "Perícias",
              poderes_rituais: "Poderes & Rituais",
              inventario: "Inventário & Notas"
            };
            return `<button type="button" class="tab-btn ${state.activeTab === tab ? "is-active" : ""}" data-tab="${tab}">${labels[tab]}</button>`;
          })
          .join("")}
      </div>

      <div id="sheet-tab-content" class="panel"></div>
    `;

    document.getElementById("btn-sheet-back").addEventListener("click", () => setView("library"));
    document.getElementById("btn-sheet-edit").addEventListener("click", () => openWizard(agent));
    document.getElementById("btn-sheet-export").addEventListener("click", () => exportAgentJson(agent));

    document.getElementById("btn-sheet-nex-up").addEventListener("click", () => {
      const idx = ORDEM_DATA.nexTable.findIndex((r) => r.nex === Number(agent.nex));
      if (idx >= 0 && idx < ORDEM_DATA.nexTable.length - 1) {
        agent.nex = ORDEM_DATA.nexTable[idx + 1].nex;
        const nextStats = calculateStats(agent);
        agent.currentPv = nextStats.maxPv;
        agent.currentPe = nextStats.maxPe;
        agent.currentSan = nextStats.maxSan;
        saveAgents();
        renderSheet();
      }
    });

    els.sheetContainer.querySelectorAll("[data-delta-stat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const [field, deltaStr] = btn.dataset.deltaStat.split(":");
        const delta = Number(deltaStr);
        agent[field] = Math.max(0, Number(agent[field] ?? 0) + delta);
        saveAgents();
        renderSheet();
      });
    });

    els.sheetContainer.querySelectorAll("[data-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeTab = btn.dataset.tab;
        renderSheet();
      });
    });

    renderSheetTab(agent, origin, track);
  }

  function renderSheetTab(agent, origin, track) {
    const tabEl = document.getElementById("sheet-tab-content");

    if (state.activeTab === "resumo") {
      tabEl.innerHTML = `
        <div class="attr-layout">
          <div class="pentagon-box">
            ${buildPentagonSvg(agent.attributes)}
          </div>
          <div>
            <h3>Origem: ${escapeHtml(origin.name)}</h3>
            <p class="muted"><strong>${escapeHtml(origin.powerName)}:</strong> ${escapeHtml(origin.powerDesc)}</p>
            <h3 style="margin-top: 18px;">Trilha: ${escapeHtml(track ? track.name : "")}</h3>
            <p class="muted">${escapeHtml(track ? track.desc : "")}</p>
          </div>
        </div>
      `;
    }

    if (state.activeTab === "pericias") {
      tabEl.innerHTML = `
        <table class="table">
          <thead>
            <tr>
              <th>Perícia</th>
              <th>Atributo</th>
              <th>Bônus Treino</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            ${ORDEM_DATA.skills
              .map((sk) => {
                const attrVal = Number(agent.attributes[sk.attr] || 0);
                const trainBonus = getSkillTrainingBonus(agent, sk.name);
                const total = attrVal + trainBonus;
                return `
                  <tr>
                    <td>${escapeHtml(sk.name)}</td>
                    <td><span class="badge">${sk.attr} (${attrVal})</span></td>
                    <td>+${trainBonus}</td>
                    <td><strong>+${total}</strong></td>
                  </tr>
                `;
              })
              .join("")}
          </tbody>
        </table>
      `;
    }

    if (state.activeTab === "poderes_rituais") {
      const selectedPowers = ORDEM_DATA.powers.filter((p) => agent.powers.includes(p.id));
      const selectedRituals = ORDEM_DATA.rituals.filter((r) => agent.rituals.includes(r.id));

      tabEl.innerHTML = `
        <h3>Poderes (${selectedPowers.length})</h3>
        ${
          selectedPowers.length
            ? `<div class="option-grid">${selectedPowers
                .map(
                  (p) =>
                    `<div class="option-card"><span class="option-title">${escapeHtml(p.name)}</span><span class="option-desc">${escapeHtml(p.desc)}</span></div>`
                )
                .join("")}</div>`
            : `<p class="muted">Nenhum poder selecionado.</p>`
        }

        <h3 style="margin-top: 22px;">Rituais (${selectedRituals.length})</h3>
        ${
          selectedRituals.length
            ? `<div class="option-grid">${selectedRituals
                .map(
                  (r) =>
                    `<div class="option-card"><span class="option-title">${escapeHtml(r.name)} <span class="badge">${r.element}</span></span><span class="option-desc">${escapeHtml(r.desc)}</span></div>`
                )
                .join("")}</div>`
            : `<p class="muted">Nenhum ritual selecionado.</p>`
        }
      `;
    }

    if (state.activeTab === "inventario") {
      const mods = ORDEM_DATA.modifications.filter((m) => agent.modifications.includes(m.id));
      tabEl.innerHTML = `
        <h3>Itens</h3>
        ${
          agent.items.length
            ? `<ul>${agent.items.map((it) => `<li>${escapeHtml(it)}</li>`).join("")}</ul>`
            : `<p class="muted">Nenhum item registrado.</p>`
        }

        <h3 style="margin-top: 18px;">Melhorias</h3>
        ${
          mods.length
            ? `<ul>${mods.map((m) => `<li><strong>${escapeHtml(m.name)}</strong> — ${escapeHtml(m.desc)}</li>`).join("")}</ul>`
            : `<p class="muted">Nenhuma melhoria selecionada.</p>`
        }

        <h3 style="margin-top: 18px;">Anotações</h3>
        <p class="muted" style="white-space: pre-wrap;">${escapeHtml(agent.notes || "Sem anotações.")}</p>
      `;
    }
  }

  function exportAgentJson(agent) {
    const blob = new Blob([JSON.stringify(agent, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${(agent.name || "agente").toLowerCase().replace(/\s+/g, "_")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportJson(file) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const data = JSON.parse(String(reader.result));
        if (!data || typeof data !== "object") return;
        const imported = {
          ...createEmptyDraft(),
          ...data,
          id: `agent_${Date.now()}`
        };
        state.agents.unshift(imported);
        saveAgents();
        renderLibrary();
      } catch (err) {
        console.error("JSON inválido:", err);
      }
    };
    reader.readAsText(file);
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escapeAttr(str) {
    return escapeHtml(str).replace(/'/g, "&#39;");
  }

  // Eventos globais
  els.btnViewLibrary.addEventListener("click", () => setView("library"));
  els.btnViewWizard.addEventListener("click", () => openWizard());
  els.btnCancelWizard.addEventListener("click", () => setView("library"));

  els.btnPrevStep.addEventListener("click", () => {
    if (state.wizardStep > 0) {
      state.wizardStep -= 1;
      renderWizard();
    }
  });

  els.btnNextStep.addEventListener("click", () => {
    if (state.wizardStep < STEPS.length - 1) {
      state.wizardStep += 1;
      renderWizard();
    }
  });

  els.btnSaveAgent.addEventListener("click", saveDraftAgent);

  els.searchAgents.addEventListener("input", (e) => {
    state.search = e.target.value;
    renderLibrary();
  });

  els.btnImportJson.addEventListener("click", () => els.fileImportJson.click());
  els.fileImportJson.addEventListener("change", (e) => {
    handleImportJson(e.target.files[0]);
    e.target.value = "";
  });

  renderLibrary();
})();
