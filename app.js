/* ==========================================================================
   DOSSIÊ PARANORMAL — APP.JS (PARTE 1: ESTADO, WIZARD & FICHA 3 COLUNAS)
   ========================================================================== */

(function () {
  const DATA = window.ORDEM_DATA || {};
  const STORAGE_AGENTS = "dossie_paranormal_agentes_v1";
  const STORAGE_CAMPAIGNS = "dossie_paranormal_campanhas_v1";

  function readStorage(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function writeStorage(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }

  let agents = readStorage(STORAGE_AGENTS, []);
  let campaigns = readStorage(STORAGE_CAMPAIGNS, []);
  let currentAgent = null;
  let wizardStep = 1;
  let activeSheetTab = "combat";

  const WIZARD_STEPS = [
    { step: 1, label: "1. Identidade & Origem" },
    { step: 2, label: "2. Classe & Trilha" },
    { step: 3, label: "3. Atributos & Status" },
    { step: 4, label: "4. Perícias" },
    { step: 5, label: "5. Itens & Rituais" }
  ];

  function createEmptyAgent() {
    const skills = {};
    const skillOther = {};
    (DATA.pericias || []).forEach(p => {
      skills[p.nome] = 0;
      skillOther[p.nome] = 0;
    });

    const classes = Object.keys(DATA.classes || {});
    const defaultClass = classes.includes("Combatente") ? "Combatente" : (classes[0] || "Combatente");
    const tracks = (DATA.classes && DATA.classes[defaultClass]?.trilhas) || [];
    const defaultTrack = tracks[0]?.nome || "";
    const defaultOrigin = (DATA.origens && DATA.origens[0]?.nome) || "Acadêmico";

    return {
      id: "ag_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      name: "",
      player: "",
      origin: defaultOrigin,
      className: defaultClass,
      track: defaultTrack,
      nex: 5,
      peTurn: 1,
      mov: "9m / 6q",
      attributes: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
      pv: 21,
      pe: 3,
      san: 12,
      defEquip: 0,
      defOther: 0,
      block: 0,
      dodge: 0,
      protection: "",
      resistances: "",
      skills,
      skillOther,
      inventory: [],
      rituals: [],
      abilitiesNotes: "",
      description: ""
    };
  }

  function calcReferences(ag) {
    const cls = (DATA.classes && DATA.classes[ag.className]) || {
      pvInicial: 12, pvNivel: 2, peInicial: 2, peNivel: 2, sanInicial: 12, sanNivel: 3
    };
    const orig = (DATA.origens || []).find(o => o.nome === ag.origin);
    const tril = (cls.trilhas || []).find(t => t.nome === ag.track);

    const nex = Math.max(0, Number(ag.nex) || 0);
    const extraStages = nex >= 5 ? Math.floor((nex - 5) / 5) : 0;

    const agi = Number(ag.attributes.AGI) || 0;
    const forca = Number(ag.attributes.FOR) || 0;
    const pre = Number(ag.attributes.PRE) || 0;
    const vig = Number(ag.attributes.VIG) || 0;

    let pvRef = cls.pvInicial + vig + (extraStages * (cls.pvNivel + vig));
    let peRef = cls.peInicial + pre + (extraStages * (cls.peNivel + pre));
    let sanRef = cls.sanInicial + (extraStages * cls.sanNivel);

    const steps5 = Math.floor(nex / 5);
    if (ag.origin === "Desgarrado") pvRef += steps5;
    if (ag.origin === "Vítima") sanRef += steps5;
    if (ag.origin === "Cultista Arrependido") sanRef = Math.floor(sanRef / 2);
    if (ag.origin === "Universitário") {
      peRef += 1 + Math.floor((nex + 5) / 10);
    }

    const loadRef = Math.max(2, forca * 5);
    const loadCur = (ag.inventory || []).reduce((acc, item) => {
      return acc + ((Number(item.espacos) || 0) * (Number(item.qtd) || 1));
    }, 0);

    const defRef = 10 + agi + (Number(ag.defEquip) || 0) + (Number(ag.defOther) || 0) + (ag.origin === "Policial" ? 2 : 0);

    return { pvRef, peRef, sanRef, loadRef, loadCur, defRef, cls, orig, tril };
  }

  function calcSkillTotal(ag, pericia) {
    const attrVal = Number(ag.attributes[pericia.atributo]) || 0;
    const trainVal = Number((ag.skills && ag.skills[pericia.nome]) || 0);
    const otherVal = Number((ag.skillOther && ag.skillOther[pericia.nome]) || 0);
    return attrVal + trainVal + otherVal;
  }

  function buildPentagonHTML(ag) {
    const cx = 130;
    const cy = 130;
    const vertices = [
      { attr: "AGI", x: 130, y: 34 },
      { attr: "INT", x: 226, y: 104 },
      { attr: "VIG", x: 190, y: 215 },
      { attr: "PRE", x: 70, y: 215 },
      { attr: "FOR", x: 34, y: 104 }
    ];

    const outerPts = vertices.map(v => `${v.x},${v.y}`).join(" ");
    const midPts = vertices.map(v => {
      const px = cx + (v.x - cx) * 0.5;
      const py = cy + (v.y - cy) * 0.5;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    }).join(" ");

    const spokes = vertices.map(v =>
      `<line x1="${cx}" y1="${cy}" x2="${v.x}" y2="${v.y}" stroke="#9ca3af" stroke-width="1" />`
    ).join("");

    const valPts = vertices.map(v => {
      const val = Math.max(0, Number(ag.attributes[v.attr]) || 0);
      const ratio = Math.min(1.15, val / 5);
      const px = cx + (v.x - cx) * ratio;
      const py = cy + (v.y - cy) * ratio;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    }).join(" ");

    return `
      <svg viewBox="0 0 260 260" aria-hidden="true">
        <polygon points="${outerPts}" fill="rgba(31,41,55,0.03)" stroke="#374151" stroke-width="1.6" />
        <polygon points="${midPts}" fill="none" stroke="#cbd5e1" stroke-width="1" stroke-dasharray="2,2" />
        ${spokes}
        <polygon points="${valPts}" fill="rgba(153,27,27,0.14)" stroke="#991b1b" stroke-width="1.6" />
      </svg>
      <div class="pentagon-center">ATRIBUTOS</div>
      <div class="attr-node node-agi">
        <input type="number" id="pent-AGI" value="${ag.attributes.AGI ?? 1}" onchange="App.updateAttr('AGI', Number(this.value) || 0)">
        <span>AGI</span>
      </div>
      <div class="attr-node node-int">
        <input type="number" id="pent-INT" value="${ag.attributes.INT ?? 1}" onchange="App.updateAttr('INT', Number(this.value) || 0)">
        <span>INT</span>
      </div>
      <div class="attr-node node-vig">
        <input type="number" id="pent-VIG" value="${ag.attributes.VIG ?? 1}" onchange="App.updateAttr('VIG', Number(this.value) || 0)">
        <span>VIG</span>
      </div>
      <div class="attr-node node-pre">
        <input type="number" id="pent-PRE" value="${ag.attributes.PRE ?? 1}" onchange="App.updateAttr('PRE', Number(this.value) || 0)">
        <span>PRE</span>
      </div>
      <div class="attr-node node-for">
        <input type="number" id="pent-FOR" value="${ag.attributes.FOR ?? 1}" onchange="App.updateAttr('FOR', Number(this.value) || 0)">
        <span>FOR</span>
      </div>
    `;
  }

  // WIZARD DE 5 ETAPAS
  function renderWizard() {
    if (!currentAgent) currentAgent = createEmptyAgent();
    const ref = calcReferences(currentAgent);

    const stepperEl = document.getElementById("wizard-stepper");
    const bodyEl = document.getElementById("wizard-body");
    const titleEl = document.getElementById("wiz-header-title");
    const prevBtn = document.getElementById("wiz-prev-btn");
    const nextBtn = document.getElementById("wiz-next-btn");

    if (stepperEl) {
      stepperEl.innerHTML = WIZARD_STEPS.map(s => {
        const cls = s.step === wizardStep ? "active" : (s.step < wizardStep ? "done" : "");
        return `<button type="button" class="wiz-step-pill ${cls}" onclick="App.goToWizardStep(${s.step})">${s.label}</button>`;
      }).join("");
    }

    if (titleEl) {
      titleEl.textContent = `Etapa ${wizardStep} de 5: ${WIZARD_STEPS[wizardStep - 1].label.replace(/^\d+\.\s*/, "")}`;
    }

    if (prevBtn) prevBtn.style.visibility = wizardStep > 1 ? "visible" : "hidden";
    if (nextBtn) nextBtn.textContent = wizardStep < 5 ? "Próxima Etapa →" : "Concluir & Abrir Ficha ✓";

    if (!bodyEl) return;

    if (wizardStep === 1) {
      const origOpts = (DATA.origens || []).map(o =>
        `<option value="${o.nome}" ${currentAgent.origin === o.nome ? "selected" : ""}>${o.nome} (${o.fonte})</option>`
      ).join("");

      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:0.9rem;">
          <label style="display:flex;flex-direction:column;gap:0.25rem;font-size:0.84rem;font-weight:600;">
            Nome do Agente
            <input type="text" id="wiz-name" value="${currentAgent.name || ""}" placeholder="Ex: Arthur Cervero" oninput="currentAgentField('name', this.value)">
          </label>
          <label style="display:flex;flex-direction:column;gap:0.25rem;font-size:0.84rem;font-weight:600;">
            Jogador
            <input type="text" id="wiz-player" value="${currentAgent.player || ""}" placeholder="Seu nome" oninput="currentAgentField('player', this.value)">
          </label>
          <label style="display:flex;flex-direction:column;gap:0.25rem;font-size:0.84rem;font-weight:600;">
            NEX (%)
            <input type="number" step="5" id="wiz-nex" value="${currentAgent.nex ?? 5}" onchange="App.updateAgentField('nex', Number(this.value) || 0); App.renderWizard();">
          </label>
          <label style="display:flex;flex-direction:column;gap:0.25rem;font-size:0.84rem;font-weight:600;">
            Origem (Livro Base / Sobrevivendo ao Horror)
            <select id="wiz-origin" onchange="App.updateAgentField('origin', this.value); App.renderWizard();">${origOpts}</select>
          </label>
        </div>
        <div class="dossier-card" style="margin-top:1rem;background:var(--bg-subtle);">
          <h3>Poder de Origem: ${ref.orig?.poder?.nome || "—"}</h3>
          <p class="hint" style="margin-top:0.25rem;">${ref.orig?.poder?.descricao || ""}</p>
          <p class="hint" style="margin-top:0.35rem;"><strong>Perícias associadas:</strong> ${(ref.orig?.pericias || []).join(", ")}</p>
        </div>
      `;
    } else if (wizardStep === 2) {
      const clsOpts = Object.keys(DATA.classes || {}).map(c =>
        `<option value="${c}" ${currentAgent.className === c ? "selected" : ""}>${c}</option>`
      ).join("");
      const tracks = (DATA.classes && DATA.classes[currentAgent.className]?.trilhas) || [];
      const trackOpts = tracks.map(t =>
        `<option value="${t.nome}" ${currentAgent.track === t.nome ? "selected" : ""}>${t.nome} (${t.fonte})</option>`
      ).join("");

      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:0.9rem;">
          <label style="display:flex;flex-direction:column;gap:0.25rem;font-size:0.84rem;font-weight:600;">
            Classe
            <select id="wiz-class" onchange="App.changeClass(this.value)">${clsOpts}</select>
          </label>
          <label style="display:flex;flex-direction:column;gap:0.25rem;font-size:0.84rem;font-weight:600;">
            Trilha
            <select id="wiz-track" onchange="App.updateAgentField('track', this.value); App.renderWizard();">${trackOpts}</select>
          </label>
        </div>
        <div class="dossier-card" style="margin-top:1rem;background:var(--bg-subtle);">
          <h3>${ref.cls?.habilidadeBase?.nome || "Habilidade de Classe"}</h3>
          <p class="hint" style="margin-top:0.25rem;">${ref.cls?.habilidadeBase?.descricao || ""}</p>
          <p class="hint" style="margin-top:0.35rem;"><strong>Trilha (${currentAgent.track || "—"}):</strong> ${ref.tril?.descricao || ""}</p>
          <p class="hint" style="margin-top:0.35rem;"><strong>Proficiências:</strong> ${ref.cls?.proficiencias || "Armas simples"}</p>
        </div>
      `;
    } else if (wizardStep === 3) {
      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1.25rem;align-items:center;">
          <div class="pentagon-card" style="margin:0;">
            <div class="pentagon-box" id="wiz-pentagon-box">${buildPentagonHTML(currentAgent)}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:0.75rem;">
            <p class="hint">Ajuste os atributos no pentágono. PV, PE e SAN não têm limite máximo rígido — use a referência base como guia e edite livremente.</p>
            <div class="vital-strip hp" style="margin:0;">
              <div class="vital-top"><span>VIDA (PV)</span><small>Ref. base: ${ref.pvRef}</small></div>
              <div class="vital-controls">
                <input type="number" value="${currentAgent.pv}" onchange="App.updateAgentField('pv', Number(this.value) || 0)">
                <button type="button" onclick="App.updateAgentField('pv', ${ref.pvRef}); App.renderWizard();">Usar Ref. (${ref.pvRef})</button>
              </div>
            </div>
            <div class="vital-strip san" style="margin:0;">
              <div class="vital-top"><span>SANIDADE (SAN)</span><small>Ref. base: ${ref.sanRef}</small></div>
              <div class="vital-controls">
                <input type="number" value="${currentAgent.san}" onchange="App.updateAgentField('san', Number(this.value) || 0)">
                <button type="button" onclick="App.updateAgentField('san', ${ref.sanRef}); App.renderWizard();">Usar Ref. (${ref.sanRef})</button>
              </div>
            </div>
            <div class="vital-strip pe" style="margin:0;">
              <div class="vital-top"><span>ESFORÇO (PE)</span><small>Ref. base: ${ref.peRef}</small></div>
              <div class="vital-controls">
                <input type="number" value="${currentAgent.pe}" onchange="App.updateAgentField('pe', Number(this.value) || 0)">
                <button type="button" onclick="App.updateAgentField('pe', ${ref.peRef}); App.renderWizard();">Usar Ref. (${ref.peRef})</button>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (wizardStep === 4) {
      const rows = (DATA.pericias || []).map(p => {
        const tr = Number(currentAgent.skills[p.nome] || 0);
        const tot = calcSkillTotal(currentAgent, p);
        return `
          <div class="skill-row ${tr > 0 ? "trained" : ""}">
            <span class="skill-name">${p.nome} <span class="hint">(${p.atributo})</span></span>
            <span>${Math.max(1, Number(currentAgent.attributes[p.atributo]) || 1)}d</span>
            <strong>${tot >= 0 ? "+" + tot : tot}</strong>
            <select onchange="App.setSkillTrain('${p.nome}', Number(this.value) || 0)">
              <option value="0" ${tr === 0 ? "selected" : ""}>+0</option>
              <option value="5" ${tr === 5 ? "selected" : ""}>+5</option>
              <option value="10" ${tr === 10 ? "selected" : ""}>+10</option>
              <option value="15" ${tr === 15 ? "selected" : ""}>+15</option>
            </select>
            <span></span>
          </div>
        `;
      }).join("");
      bodyEl.innerHTML = `<div class="skills-table">${rows}</div>`;
    } else if (wizardStep === 5) {
      const eqOpts = (DATA.equipamentos || []).map((eq, i) =>
        `<option value="${i}">${eq.nome} (${eq.tipo} • Cat ${eq.categoria ?? 0} • ${eq.espacos ?? 1} esp)</option>`
      ).join("");
      const ritOpts = (DATA.rituais || []).map(r =>
        `<option value="${r.nome}">${r.nome} (${r.circulo}º • ${r.elemento})</option>`
      ).join("");

      bodyEl.innerHTML = `
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:1rem;">
          <div class="dossier-card" style="background:var(--bg-subtle);">
            <h3>Equipamentos (${ref.loadCur} / ${ref.loadRef} esp.)</h3>
            <div style="display:flex;gap:0.4rem;margin:0.6rem 0;">
              <select id="wiz-eq-sel" style="flex:1;">${eqOpts}</select>
              <button type="button" class="btn btn-sm btn-primary" onclick="App.addCatalogEquip(document.getElementById('wiz-eq-sel').value, 1); App.renderWizard();">+ Add</button>
            </div>
            ${(currentAgent.inventory || []).map((it, idx) =>
              `<div style="display:flex;justify-content:space-between;align-items:center;padding:0.25rem 0;border-bottom:1px solid var(--border-light);font-size:0.85rem;">
                <span>${it.nome} (${it.espacos} esp)</span>
                <button type="button" class="btn btn-sm btn-danger" onclick="App.removeInventoryItem(${idx}); App.renderWizard();">x</button>
              </div>`
            ).join("") || `<p class="hint">Nenhum equipamento adicionado.</p>`}
          </div>

          <div class="dossier-card" style="background:var(--bg-subtle);">
            <h3>Rituais Conhecidos</h3>
            <div style="display:flex;gap:0.4rem;margin:0.6rem 0;">
              <select id="wiz-rit-sel" style="flex:1;">${ritOpts}</select>
              <button type="button" class="btn btn-sm btn-primary" onclick="App.addAgentRitual(document.getElementById('wiz-rit-sel').value); App.renderWizard();">+ Add</button>
            </div>
            ${(currentAgent.rituals || []).map((rn, idx) =>
              `<div style="display:flex;justify-content:space-between;align-items:center;padding:0.25rem 0;border-bottom:1px solid var(--border-light);font-size:0.85rem;">
                <span>${rn}</span>
                <button type="button" class="btn btn-sm btn-danger" onclick="App.removeAgentRitual(${idx}); App.renderWizard();">x</button>
              </div>`
            ).join("") || `<p class="hint">Nenhum ritual selecionado.</p>`}
          </div>
        </div>
      `;
    }
  }

  window.currentAgentField = function (field, val) {
    if (currentAgent) currentAgent[field] = val;
  };

  window.__PARANORMAL_P1 = {
    getState: () => ({ DATA, STORAGE_AGENTS, STORAGE_CAMPAIGNS, agents, campaigns, currentAgent, wizardStep, activeSheetTab }),
    setAgents: v => { agents = v; },
    setCampaigns: v => { campaigns = v; },
    setCurrentAgent: v => { currentAgent = v; },
    setWizardStep: v => { wizardStep = v; },
    setActiveSheetTab: v => { activeSheetTab = v; },
    readStorage,
    writeStorage,
    createEmptyAgent,
    calcReferences,
    calcSkillTotal,
    buildPentagonHTML,
    renderWizard
  };
})();
/* ==========================================================================
   DOSSIÊ PARANORMAL — APP.JS (PARTE 2: FICHA 3 COLUNAS, ABAS & LISTAS)
   ========================================================================== */

(function () {
  const P = window.__PARANORMAL_P1;
  if (!P) return;

  function persistCurrentAgent() {
    const st = P.getState();
    const ag = st.currentAgent;
    if (!ag) return;

    const list = [...st.agents];
    const idx = list.findIndex(x => x.id === ag.id);
    if (idx >= 0) list[idx] = ag;
    else list.push(ag);

    P.setAgents(list);
    P.writeStorage(st.STORAGE_AGENTS, list);
    updateHomeCounters();
  }

  function updateHomeCounters() {
    const st = P.getState();
    const DATA = st.DATA;
    const setTxt = (id, txt) => {
      const el = document.getElementById(id);
      if (el) el.textContent = txt;
    };
    setTxt("home-agent-count", `${st.agents.length} agente(s) arquivado(s)`);
    setTxt("home-ritual-count", `${(DATA.rituais || []).length} rituais catalogados`);
    setTxt("home-bestiary-count", `${(DATA.ameacas || []).length} ameaças catalogadas`);
    setTxt("home-camp-count", `${st.campaigns.length} campanha(s) ativa(s)`);
  }

  function renderSkills() {
    const st = P.getState();
    const ag = st.currentAgent;
    const DATA = st.DATA;
    const box = document.getElementById("skills-list");
    if (!ag || !box) return;

    const query = (document.getElementById("skill-search")?.value || "").toLowerCase().trim();
    const filtered = (DATA.pericias || []).filter(p => !query || p.nome.toLowerCase().includes(query));

    box.innerHTML = filtered.map(p => {
      const train = Number((ag.skills && ag.skills[p.nome]) || 0);
      const other = Number((ag.skillOther && ag.skillOther[p.nome]) || 0);
      const total = P.calcSkillTotal(ag, p);
      const dice = Math.max(1, Number(ag.attributes[p.atributo]) || 1);

      return `
        <div class="skill-row ${train > 0 ? "trained" : ""}">
          <span class="skill-name">${p.nome}${p.treino ? "*" : ""}${p.carga ? "+" : ""} <small class="hint">(${p.atributo})</small></span>
          <span style="font-family:'JetBrains Mono',monospace;font-size:0.74rem;text-align:center;">${dice}d</span>
          <strong style="font-family:'JetBrains Mono',monospace;font-size:0.78rem;text-align:center;">${total >= 0 ? "+" + total : total}</strong>
          <select onchange="App.setSkillTrain('${p.nome}', Number(this.value) || 0)">
            <option value="0" ${train === 0 ? "selected" : ""}>+0</option>
            <option value="5" ${train === 5 ? "selected" : ""}>+5</option>
            <option value="10" ${train === 10 ? "selected" : ""}>+10</option>
            <option value="15" ${train === 15 ? "selected" : ""}>+15</option>
          </select>
          <input type="number" value="${other}" onchange="App.setSkillOther('${p.nome}', Number(this.value) || 0)">
        </div>
      `;
    }).join("");
  }

  function renderRightColumn(ag, ref) {
    const st = P.getState();
    const DATA = st.DATA;

    const weapons = (ag.inventory || []).filter(i => (i.tipo || "").toLowerCase().includes("arma"));
    const combatEl = document.getElementById("stab-combat");
    if (combatEl) {
      combatEl.innerHTML = weapons.length
        ? weapons.map(w => `
            <div class="dossier-card" style="margin-bottom:0.65rem;padding:0.85rem;">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>${w.nome}</strong>
                <span class="badge">${w.tipo}</span>
              </div>
              <p class="hint" style="margin-top:0.3rem;">
                Dano: <strong>${w.dano || "—"}</strong> • Crítico: <strong>${w.critico || "x2"}</strong> • Alcance: ${w.alcance || "Adjacente"}
              </p>
            </div>
          `).join("")
        : `<div class="empty-state">Nenhuma arma no inventário. Adicione armas na aba <strong>Inventário</strong>.</div>`;
    }

    const abilitiesEl = document.getElementById("stab-abilities");
    if (abilitiesEl) {
      abilitiesEl.innerHTML = `
        <div class="dossier-card" style="margin-bottom:0.75rem;padding:0.9rem;">
          <h4>Origem: ${ag.origin}</h4>
          <p class="hint" style="margin-top:0.25rem;"><strong>${ref.orig?.poder?.nome || "Poder"}:</strong> ${ref.orig?.poder?.descricao || ""}</p>
        </div>
        <div class="dossier-card" style="margin-bottom:0.75rem;padding:0.9rem;">
          <h4>Classe: ${ag.className} ${ag.track ? `• ${ag.track}` : ""}</h4>
          <p class="hint" style="margin-top:0.25rem;"><strong>${ref.cls?.habilidadeBase?.nome || "Habilidade"}:</strong> ${ref.cls?.habilidadeBase?.descricao || ""}</p>
          ${ref.tril?.descricao ? `<p class="hint" style="margin-top:0.25rem;"><strong>Trilha:</strong> ${ref.tril.descricao}</p>` : ""}
        </div>
        <label style="display:flex;flex-direction:column;gap:0.3rem;font-size:0.84rem;font-weight:600;">
          Poderes &amp; Habilidades Extras
          <textarea rows="6" placeholder="Anote poderes de classe, trilha ou paranormais..." onchange="App.updateAgentField('abilitiesNotes', this.value)">${ag.abilitiesNotes || ""}</textarea>
        </label>
      `;
    }

    const ritualsEl = document.getElementById("stab-rituals");
    if (ritualsEl) {
      const ritOpts = (DATA.rituais || []).map(r =>
        `<option value="${r.nome}">${r.nome} (${r.circulo}º Círculo • ${r.elemento})</option>`
      ).join("");

      const knownHTML = (ag.rituals || []).map((rn, idx) => {
        const rObj = (DATA.rituais || []).find(x => x.nome === rn);
        return `
          <div class="dossier-card" style="margin-bottom:0.6rem;padding:0.85rem;">
            <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
              <strong>${rn}</strong>
              <button type="button" class="btn btn-sm btn-danger" onclick="App.removeAgentRitual(${idx})">Remover</button>
            </div>
            ${rObj ? `<p class="hint" style="margin-top:0.25rem;">${rObj.circulo}º Círculo • ${rObj.elemento} • ${rObj.execucao} • ${rObj.alcance}</p>
            <p style="font-size:0.84rem;margin-top:0.25rem;">${rObj.descricao}</p>` : ""}
          </div>
        `;
      }).join("") || `<div class="empty-state">Nenhum ritual vinculado a este agente.</div>`;

      ritualsEl.innerHTML = `
        <div style="display:flex;gap:0.45rem;margin-bottom:0.75rem;">
          <select id="sheet-rit-sel" style="flex:1;">${ritOpts}</select>
          <button type="button" class="btn btn-sm btn-primary" onclick="App.addAgentRitual(document.getElementById('sheet-rit-sel').value)">+ Vincular</button>
        </div>
        ${knownHTML}
      `;
    }

    const invEl = document.getElementById("stab-inventory");
    if (invEl) {
      const eqOpts = (DATA.equipamentos || []).map((eq, i) =>
        `<option value="${i}">${eq.nome} (${eq.tipo} • Cat ${eq.categoria ?? 0} • ${eq.espacos ?? 1} esp)</option>`
      ).join("");

      const itemsHTML = (ag.inventory || []).map((item, idx) => `
        <div class="dossier-card" style="margin-bottom:0.55rem;padding:0.75rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
            <div>
              <strong>${item.nome}</strong> <small class="hint">(x${item.qtd || 1})</small>
              <p class="hint">${item.tipo || "Item"} • Cat ${item.categoria ?? 0} • ${item.espacos ?? 1} esp ${item.dano ? `• Dano ${item.dano}` : ""}</p>
            </div>
            <button type="button" class="btn btn-sm btn-danger" onclick="App.removeInventoryItem(${idx})">Remover</button>
          </div>
        </div>
      `).join("") || `<div class="empty-state">Nenhum equipamento registrado.</div>`;

      invEl.innerHTML = `
        <p class="hint" style="margin-bottom:0.5rem;"><strong>Carga Atual:</strong> ${ref.loadCur} / ${ref.loadRef} espaços (FOR x 5)</p>
        <div style="display:flex;gap:0.4rem;margin-bottom:0.45rem;flex-wrap:wrap;">
          <select id="sheet-eq-sel" style="flex:1;min-width:170px;">${eqOpts}</select>
          <input type="number" id="sheet-eq-qtd" value="1" min="1" style="width:60px;">
          <button type="button" class="btn btn-sm btn-primary" onclick="App.addCatalogEquip(document.getElementById('sheet-eq-sel').value, Number(document.getElementById('sheet-eq-qtd').value) || 1)">+ Catálogo</button>
        </div>
        <div style="display:flex;gap:0.4rem;margin-bottom:0.75rem;flex-wrap:wrap;">
          <input type="text" id="sheet-custom-item" placeholder="Ou item livre..." style="flex:1;min-width:140px;">
          <input type="number" id="sheet-custom-esp" value="1" style="width:64px;" title="Espaços">
          <button type="button" class="btn btn-sm btn-outline" onclick="App.addCustomInventoryItem()">+ Livre</button>
        </div>
        ${itemsHTML}
      `;
    }

    const notesEl = document.getElementById("stab-notes");
    if (notesEl) {
      notesEl.innerHTML = `
        <label style="display:flex;flex-direction:column;gap:0.35rem;font-size:0.84rem;font-weight:600;">
          Histórico, Aparência &amp; Notas de Campo
          <textarea rows="10" placeholder="Anotações do agente, pistas, contatos..." onchange="App.updateAgentField('description', this.value)">${ag.description || ""}</textarea>
        </label>
      `;
    }
  }

  function renderSheet() {
    const ag = P.getState().currentAgent;
    if (!ag) return;

    const ref = P.calcReferences(ag);

    document.getElementById("sheet-title-name").textContent = ag.name || "Agente Sem Identificação";
    document.getElementById("sheet-subtitle-meta").textContent = `${ag.origin} • ${ag.className}${ag.track ? " (" + ag.track + ")" : ""}${ag.player ? " • Jogador: " + ag.player : ""}`;

    const pentBox = document.getElementById("sheet-pentagon-box");
    if (pentBox) pentBox.innerHTML = P.buildPentagonHTML(ag);

    document.getElementById("f-nex").value = ag.nex ?? 5;
    document.getElementById("f-pe-turn").value = ag.peTurn ?? 1;
    document.getElementById("f-mov").value = ag.mov || "9m / 6q";

    document.getElementById("f-pv").value = ag.pv;
    document.getElementById("f-pv-ref").textContent = `Ref. base: ${ref.pvRef}`;

    document.getElementById("f-san").value = ag.san;
    document.getElementById("f-san-ref").textContent = `Ref. base: ${ref.sanRef}`;

    document.getElementById("f-pe").value = ag.pe;
    document.getElementById("f-pe-ref").textContent = `Ref. base: ${ref.peRef}`;

    document.getElementById("f-def-total").textContent = ref.defRef;
    document.getElementById("f-def-equip").value = ag.defEquip || 0;
    document.getElementById("f-def-other").value = ag.defOther || 0;
    document.getElementById("f-block").value = ag.block || 0;
    document.getElementById("f-dodge").value = ag.dodge || 0;

    document.getElementById("f-protection").value = ag.protection || "";
    document.getElementById("f-resistances").value = ag.resistances || "";
    document.getElementById("f-proficiencies").textContent = ref.cls?.proficiencias || "Armas simples";

    renderSkills();
    renderRightColumn(ag, ref);
  }

  function renderAgentList() {
    const st = P.getState();
    const box = document.getElementById("agent-list");
    if (!box) return;

    if (!st.agents.length) {
      box.innerHTML = `
        <div class="empty-state">
          <p>Nenhum agente arquivado ainda.</p>
          <button type="button" class="btn btn-primary" style="margin-top:0.75rem;" onclick="App.startWizard()">+ Criar Primeiro Agente</button>
        </div>
      `;
      return;
    }

    box.innerHTML = st.agents.map(ag => {
      const ref = P.calcReferences(ag);
      return `
        <article class="dossier-card">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
              <div>
                <h3>${ag.name || "Agente Sem Nome"}</h3>
                <p class="hint">${ag.origin} • ${ag.className}${ag.track ? " (" + ag.track + ")" : ""}</p>
              </div>
              <span class="badge">NEX ${ag.nex ?? 5}%</span>
            </div>
            <p class="hint" style="margin-top:0.6rem;font-family:'JetBrains Mono',monospace;font-size:0.76rem;">
              PV ${ag.pv} • SAN ${ag.san} • PE ${ag.pe} • DEF ${ref.defRef}
            </p>
          </div>
          <div class="btn-group" style="margin-top:0.85rem;padding-top:0.65rem;border-top:1px solid var(--border-light);">
            <button type="button" class="btn btn-sm btn-primary" onclick="App.openAgent('${ag.id}')">Abrir Ficha</button>
            <button type="button" class="btn btn-sm btn-outline" onclick="App.exportAgentById('${ag.id}')">JSON</button>
            <button type="button" class="btn btn-sm btn-danger" onclick="App.deleteAgent('${ag.id}')">Excluir</button>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderRituals() {
    const DATA = P.getState().DATA;
    const box = document.getElementById("rituals-grid");
    if (!box) return;

    const q = (document.getElementById("ritual-search")?.value || "").toLowerCase().trim();
    const circ = document.getElementById("ritual-circle")?.value || "all";
    const elem = document.getElementById("ritual-element")?.value || "all";

    const list = (DATA.rituais || []).filter(r => {
      const okQ = !q || r.nome.toLowerCase().includes(q) || r.descricao.toLowerCase().includes(q);
      const okC = circ === "all" || String(r.circulo) === circ;
      const okE = elem === "all" || r.elemento === elem;
      return okQ && okC && okE;
    });

    box.innerHTML = list.length
      ? list.map(r => `
          <article class="dossier-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
              <div>
                <h3>${r.nome}</h3>
                <p class="hint">${r.circulo}º Círculo • ${r.execucao} • Alcance: ${r.alcance}</p>
              </div>
              <span class="badge">${r.elemento}</span>
            </div>
            <p style="margin-top:0.55rem;font-size:0.88rem;">${r.descricao}</p>
            ${r.discente ? `<p class="hint" style="margin-top:0.35rem;"><strong>Discente:</strong> ${r.discente}</p>` : ""}
            ${r.verdadeiro ? `<p class="hint" style="margin-top:0.2rem;"><strong>Verdadeiro:</strong> ${r.verdadeiro}</p>` : ""}
          </article>
        `).join("")
      : `<div class="empty-state">Nenhum ritual encontrado com esses filtros.</div>`;
  }

  function renderBestiary() {
    const DATA = P.getState().DATA;
    const box = document.getElementById("bestiary-grid");
    if (!box) return;

    const q = (document.getElementById("bestiary-search")?.value || "").toLowerCase().trim();
    const elem = document.getElementById("bestiary-element")?.value || "all";

    const list = (DATA.ameacas || []).filter(a => {
      const okQ = !q || a.nome.toLowerCase().includes(q) || String(a.vd).includes(q);
      const okE = elem === "all" || a.elemento === elem;
      return okQ && okE;
    });

    box.innerHTML = list.length
      ? list.map(a => `
          <article class="dossier-card">
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
              <div>
                <h3>${a.nome}</h3>
                <p class="hint">${a.tamanho} • PV ${a.pv} • DEF ${a.defesa} • ${a.deslocamento}</p>
              </div>
              <span class="badge">VD ${a.vd} • ${a.elemento}</span>
            </div>
            <p style="margin-top:0.55rem;font-size:0.88rem;">${a.descricao}</p>
            <p class="hint" style="margin-top:0.35rem;"><strong>Ataques:</strong> ${a.ataques}</p>
          </article>
        `).join("")
      : `<div class="empty-state">Nenhuma ameaça encontrada.</div>`;
  }

  function renderCampaigns() {
    const st = P.getState();
    const box = document.getElementById("campaigns-list");
    if (!box) return;

    if (!st.campaigns.length) {
      box.innerHTML = `
        <div class="empty-state">
          <p>Nenhuma operação registrada no momento.</p>
          <button type="button" class="btn btn-primary" style="margin-top:0.75rem;" onclick="App.openCreateCampaignModal()">+ Criar Nova Campanha</button>
        </div>
      `;
      return;
    }

    box.innerHTML = st.campaigns.map((c, idx) => `
      <article class="dossier-card">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
          <div>
            <h3>${c.title}</h3>
            <p class="hint">${c.notes || "Sem descrição da missão."}</p>
          </div>
          <span class="badge">Ativa</span>
        </div>
        <div class="btn-group" style="margin-top:0.85rem;padding-top:0.65rem;border-top:1px solid var(--border-light);">
          <button type="button" class="btn btn-sm btn-danger" onclick="App.deleteCampaign(${idx})">Remover</button>
        </div>
      </article>
    `).join("");
  }

  function renderQuickRules() {
    const box = document.getElementById("quick-rules-container");
    if (!box) return;
    box.innerHTML = `
      <article class="rule-box">
        <h3>Testes de Perícia</h3>
        <p class="hint" style="margin-top:0.35rem;">Role uma quantidade de <strong>d20 igual ao Atributo-base</strong> (se Atributo = 0, role 2d20 e fique com o menor) e some o bônus da perícia (+5 Treinado, +10 Veterano, +15 Expert).</p>
      </article>
      <article class="rule-box">
        <h3>Estados Críticos</h3>
        <p class="hint" style="margin-top:0.35rem;"><strong>Machucado:</strong> metade ou menos dos PV. <strong>Morrendo:</strong> 0 PV (3 rodadas para estabilizar). <strong>Perturbado / Enlouquecendo:</strong> quedas críticas de Sanidade.</p>
      </article>
      <article class="rule-box">
        <h3>Carga &amp; Inventário</h3>
        <p class="hint" style="margin-top:0.35rem;">Capacidade base de espaços igual a <strong>Força × 5</strong> (mínimo 2). Carregar além do limite aplica sobrecarga (-5 em perícias afetadas e -3m de deslocamento).</p>
      </article>
    `;
  }

  // API GLOBAL
  window.App = {
    navigate(view) {
      document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
      document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

      document.getElementById("view-" + view)?.classList.add("active");
      document.querySelector(`.nav-btn[data-view="${view}"]`)?.classList.add("active");

      if (view === "agents") renderAgentList();
      if (view === "rituals") renderRituals();
      if (view === "bestiary") renderBestiary();
      if (view === "campaigns") renderCampaigns();
      if (view === "rules") renderQuickRules();
      updateHomeCounters();
    },

    startWizard() {
      const ag = P.createEmptyAgent();
      const ref = P.calcReferences(ag);
      ag.pv = ref.pvRef;
      ag.pe = ref.peRef;
      ag.san = ref.sanRef;
      P.setCurrentAgent(ag);
      P.setWizardStep(1);
      this.navigate("wizard");
      P.renderWizard();
    },

    goToWizardStep(step) {
      P.setWizardStep(Math.max(1, Math.min(5, step)));
      P.renderWizard();
    },

    wizardPrev() {
      const s = P.getState().wizardStep;
      if (s > 1) this.goToWizardStep(s - 1);
    },

    wizardNext() {
      const s = P.getState().wizardStep;
      if (s < 5) {
        this.goToWizardStep(s + 1);
      } else {
        persistCurrentAgent();
        this.navigate("sheet");
        renderSheet();
      }
    },

    cancelWizard() {
      this.navigate("agents");
    },

    renderWizard: () => P.renderWizard(),

    openAgent(id) {
      const found = P.getState().agents.find(x => x.id === id);
      if (!found) return;
      P.setCurrentAgent(JSON.parse(JSON.stringify(found)));
      this.navigate("sheet");
      renderSheet();
    },

    deleteAgent(id) {
      const st = P.getState();
      const next = st.agents.filter(x => x.id !== id);
      P.setAgents(next);
      P.writeStorage(st.STORAGE_AGENTS, next);
      renderAgentList();
      updateHomeCounters();
    },

    updateAgentField(field, value) {
      const ag = P.getState().currentAgent;
      if (!ag) return;
      ag[field] = value;
      persistCurrentAgent();
      if (document.getElementById("view-sheet")?.classList.contains("active")) renderSheet();
    },

    changeClass(newClass) {
      const st = P.getState();
      const ag = st.currentAgent;
      if (!ag) return;
      ag.className = newClass;
      const tracks = (st.DATA.classes && st.DATA.classes[newClass]?.trilhas) || [];
      ag.track = tracks[0]?.nome || "";
      persistCurrentAgent();
      if (document.getElementById("view-wizard")?.classList.contains("active")) P.renderWizard();
      if (document.getElementById("view-sheet")?.classList.contains("active")) renderSheet();
    },

    updateAttr(attr, val) {
      const ag = P.getState().currentAgent;
      if (!ag) return;
      ag.attributes[attr] = val;
      persistCurrentAgent();
      if (document.getElementById("view-wizard")?.classList.contains("active")) P.renderWizard();
      if (document.getElementById("view-sheet")?.classList.contains("active")) renderSheet();
    },

    adjustVital(field, delta) {
      const ag = P.getState().currentAgent;
      if (!ag) return;
      ag[field] = (Number(ag[field]) || 0) + delta;
      persistCurrentAgent();
      renderSheet();
    },

    setSkillTrain(skillName, val) {
      const ag = P.getState().currentAgent;
      if (!ag) return;
      ag.skills[skillName] = val;
      persistCurrentAgent();
      if (document.getElementById("view-wizard")?.classList.contains("active")) P.renderWizard();
      if (document.getElementById("view-sheet")?.classList.contains("active")) renderSheet();
    },

    setSkillOther(skillName, val) {
      const ag = P.getState().currentAgent;
      if (!ag) return;
      ag.skillOther[skillName] = val;
      persistCurrentAgent();
      renderSheet();
    },

    switchSheetTab(tab) {
      P.setActiveSheetTab(tab);
      document.querySelectorAll(".stab").forEach(b => b.classList.toggle("active", b.dataset.stab === tab));
      document.querySelectorAll(".stab-content").forEach(c => c.classList.toggle("active", c.id === "stab-" + tab));
    },

    addCatalogEquip(idxStr, qtd) {
      const st = P.getState();
      const ag = st.currentAgent;
      const base = (st.DATA.equipamentos || [])[Number(idxStr)];
      if (!ag || !base) return;
      ag.inventory.push({
        nome: base.nome,
        tipo: base.tipo || "Item",
        categoria: base.categoria ?? 0,
        espacos: base.espacos ?? 1,
        dano: base.dano || "",
        critico: base.critico || "",
        alcance: base.alcance || "",
        qtd: Math.max(1, qtd)
      });
      persistCurrentAgent();
      if (document.getElementById("view-sheet")?.classList.contains("active")) renderSheet();
    },

    addCustomInventoryItem() {
      const ag = P.getState().currentAgent;
      const nameEl = document.getElementById("sheet-custom-item");
      const espEl = document.getElementById("sheet-custom-esp");
      if (!ag || !nameEl || !nameEl.value.trim()) return;
      ag.inventory.push({
        nome: nameEl.value.trim(),
        tipo: "Item",
        categoria: 0,
        espacos: Number(espEl?.value) || 0,
        qtd: 1
      });
      persistCurrentAgent();
      renderSheet();
    },

    removeInventoryItem(idx) {
      const ag = P.getState().currentAgent;
      if (!ag) return;
      ag.inventory.splice(idx, 1);
      persistCurrentAgent();
      if (document.getElementById("view-sheet")?.classList.contains("active")) renderSheet();
    },

    addAgentRitual(name) {
      const ag = P.getState().currentAgent;
      if (!ag || !name || ag.rituals.includes(name)) return;
      ag.rituals.push(name);
      persistCurrentAgent();
      if (document.getElementById("view-sheet")?.classList.contains("active")) renderSheet();
    },

    removeAgentRitual(idx) {
      const ag = P.getState().currentAgent;
      if (!ag) return;
      ag.rituals.splice(idx, 1);
      persistCurrentAgent();
      if (document.getElementById("view-sheet")?.classList.contains("active")) renderSheet();
    },

    openIdentityModal() {
      const st = P.getState();
      const ag = st.currentAgent;
      if (!ag) return;

      const origOpts = (st.DATA.origens || []).map(o =>
        `<option value="${o.nome}" ${ag.origin === o.nome ? "selected" : ""}>${o.nome}</option>`
      ).join("");
      const clsOpts = Object.keys(st.DATA.classes || {}).map(c =>
        `<option value="${c}" ${ag.className === c ? "selected" : ""}>${c}</option>`
      ).join("");
      const tracks = (st.DATA.classes && st.DATA.classes[ag.className]?.trilhas) || [];
      const trackOpts = tracks.map(t =>
        `<option value="${t.nome}" ${ag.track === t.nome ? "selected" : ""}>${t.nome}</option>`
      ).join("");

      document.getElementById("modal-title").textContent = "Editar Identidade do Agente";
      document.getElementById("modal-body").innerHTML = `
        <div style="display:flex;flex-direction:column;gap:0.75rem;">
          <label style="display:flex;flex-direction:column;font-size:0.84rem;font-weight:600;">Nome
            <input type="text" id="m-ag-name" value="${ag.name || ""}">
          </label>
          <label style="display:flex;flex-direction:column;font-size:0.84rem;font-weight:600;">Jogador
            <input type="text" id="m-ag-player" value="${ag.player || ""}">
          </label>
          <label style="display:flex;flex-direction:column;font-size:0.84rem;font-weight:600;">Origem
            <select id="m-ag-origin">${origOpts}</select>
          </label>
          <label style="display:flex;flex-direction:column;font-size:0.84rem;font-weight:600;">Classe
            <select id="m-ag-class" onchange="App.changeClass(this.value); App.openIdentityModal();">${clsOpts}</select>
          </label>
          <label style="display:flex;flex-direction:column;font-size:0.84rem;font-weight:600;">Trilha
            <select id="m-ag-track">${trackOpts}</select>
          </label>
          <button type="button" class="btn btn-primary" onclick="App.saveIdentityModal()">Aplicar Alterações</button>
        </div>
      `;
      document.getElementById("modal-backdrop").classList.remove("hidden");
    },

    saveIdentityModal() {
      const ag = P.getState().currentAgent;
      if (!ag) return;
      ag.name = document.getElementById("m-ag-name").value;
      ag.player = document.getElementById("m-ag-player").value;
      ag.origin = document.getElementById("m-ag-origin").value;
      ag.className = document.getElementById("m-ag-class").value;
      ag.track = document.getElementById("m-ag-track").value;
      persistCurrentAgent();
      this.closeModal();
      renderSheet();
    },

    openCreateCampaignModal() {
      document.getElementById("modal-title").textContent = "Nova Campanha / Operação";
      document.getElementById("modal-body").innerHTML = `
        <div style="display:flex;flex-direction:column;gap:0.75rem;">
          <label style="display:flex;flex-direction:column;font-size:0.84rem;font-weight:600;">Título da Missão
            <input type="text" id="m-camp-title" placeholder="Ex: O Segredo na Floresta">
          </label>
          <label style="display:flex;flex-direction:column;font-size:0.84rem;font-weight:600;">Notas / Briefing
            <textarea id="m-camp-notes" rows="4" placeholder="Objetivos, local e pistas iniciais..."></textarea>
          </label>
          <button type="button" class="btn btn-primary" onclick="App.saveCampaignModal()">Criar Campanha</button>
        </div>
      `;
      document.getElementById("modal-backdrop").classList.remove("hidden");
    },

    saveCampaignModal() {
      const title = (document.getElementById("m-camp-title")?.value || "").trim();
      if (!title) return;
      const notes = (document.getElementById("m-camp-notes")?.value || "").trim();
      const st = P.getState();
      const next = [...st.campaigns, { title, notes }];
      P.setCampaigns(next);
      P.writeStorage(st.STORAGE_CAMPAIGNS, next);
      this.closeModal();
      renderCampaigns();
      updateHomeCounters();
    },

    deleteCampaign(idx) {
      const st = P.getState();
      const next = st.campaigns.filter((_, i) => i !== idx);
      P.setCampaigns(next);
      P.writeStorage(st.STORAGE_CAMPAIGNS, next);
      renderCampaigns();
      updateHomeCounters();
    },

    closeModal() {
      document.getElementById("modal-backdrop")?.classList.add("hidden");
    },

    exportCurrentAgent() {
      const ag = P.getState().currentAgent;
      if (ag) this.exportAgentObj(ag);
    },

    exportAgentById(id) {
      const ag = P.getState().agents.find(x => x.id === id);
      if (ag) this.exportAgentObj(ag);
    },

    exportAgentObj(ag) {
      const blob = new Blob([JSON.stringify(ag, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(ag.name || "agente_ordem").toLowerCase().replace(/\s+/g, "_")}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },

    importAgentJSON(event) {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(reader.result);
          if (parsed && typeof parsed === "object") {
            parsed.id = "ag_" + Date.now();
            const st = P.getState();
            const next = [...st.agents, parsed];
            P.setAgents(next);
            P.writeStorage(st.STORAGE_AGENTS, next);
            renderAgentList();
            updateHomeCounters();
          }
        } catch (err) {
          alert("Arquivo JSON inválido.");
        }
      };
      reader.readAsText(file);
    },

    renderSkills,
    renderRituals,
    renderBestiary
  };

  updateHomeCounters();
})();
