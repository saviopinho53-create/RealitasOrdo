// app.js — C.R.I.S. Ordem Paranormal RPG (v1.3)
const App = {
  state: {
    view: "library",
    agents: [],
    activeId: null,
    sheetTab: "ficha",
    wizard: {
      step: 0,
      draft: null,
      ritualQuery: "",
      ritualElem: "",
      ritualCircle: ""
    }
  },

  init() {
    this.state.agents = [];
    this.renderLibrary();
    this.bindGlobalHook();
  },

  bindGlobalHook() {
    window.App = this;
  },

  async onCloudReady() {
    if (window.CloudStore && typeof window.CloudStore.loadAgents === "function") {
      this.state.agents = await window.CloudStore.loadAgents();
    }
    this.renderLibrary();
    if (this.state.view === "sheet" && this.state.activeId) {
      this.renderSheet();
    }
  },

  switchView(viewId) {
    document.querySelectorAll(".view").forEach((el) => el.classList.remove("active"));
    const target = document.getElementById(viewId);
    if (target) target.classList.add("active");
  },

  goLibrary() {
    this.state.view = "library";
    this.state.activeId = null;
    this.switchView("view-library");
    this.renderLibrary();
  },

  toast(message) {
    const box = document.getElementById("toastBox");
    if (!box) return;
    const item = document.createElement("div");
    item.className = "toast";
    item.textContent = message;
    box.appendChild(item);
    setTimeout(() => item.remove(), 3000);
  },

  closeModal() {
    const overlay = document.getElementById("modalOverlay");
    if (overlay) overlay.classList.remove("open");
  },

  openModal(html) {
    const panel = document.getElementById("modalPanel");
    const overlay = document.getElementById("modalOverlay");
    if (!panel || !overlay) return;
    panel.innerHTML = html;
    overlay.classList.add("open");
  },

  openAccountModal() {
    const user = window.CloudStore?.getUser?.();
    const statusText = user
      ? (user.email ? `${user.email} (${user.uid.slice(0, 8)}...)` : `Anônimo (${user.uid.slice(0, 8)}...)`)
      : "Sem sessão ativa";

    this.openModal(`
      <div class="sheet-card-head">
        <span>CONTA DE USUÁRIO // FIREBASE</span>
        <button class="btn-sm" onclick="App.closeModal()">✕</button>
      </div>
      <p style="font-size:12.5px;color:var(--ink-dim);margin-bottom:12px;">
        Sessão atual: <strong>${this.esc(statusText)}</strong>
      </p>
      <div class="grid-2" style="margin-bottom:12px;">
        <div>
          <label class="lbl">E-mail</label>
          <input type="email" id="accEmail" placeholder="agente@ordem.org" />
        </div>
        <div>
          <label class="lbl">Senha</label>
          <input type="password" id="accPass" placeholder="mínimo 6 caracteres" />
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:8px;">
        <button class="btn-dark btn-sm" onclick="App.doSignIn()">Entrar</button>
        <button class="btn-sm" onclick="App.doSignUp()">Criar Conta</button>
        ${user && !user.isAnonymous ? `<button class="btn-danger btn-sm" onclick="App.doSignOut()">Sair</button>` : ""}
      </div>
    `);
  },

  async doSignIn() {
    const email = document.getElementById("accEmail")?.value?.trim() || "";
    const pass = document.getElementById("accPass")?.value || "";
    try {
      await window.CloudStore.signInEmail(email, pass);
      this.toast("Login realizado.");
      this.closeModal();
    } catch (err) {
      this.toast("Erro no login: " + err.message);
    }
  },

  async doSignUp() {
    const email = document.getElementById("accEmail")?.value?.trim() || "";
    const pass = document.getElementById("accPass")?.value || "";
    try {
      await window.CloudStore.signUpEmail(email, pass);
      this.toast("Conta criada.");
      this.closeModal();
    } catch (err) {
      this.toast("Erro ao criar conta: " + err.message);
    }
  },

  async doSignOut() {
    try {
      await window.CloudStore.signOutUser();
      this.toast("Sessão encerrada.");
      this.closeModal();
    } catch (err) {
      this.toast("Erro ao sair: " + err.message);
    }
  },

  createBlankDraft() {
    return {
      id: "ag_" + Date.now() + "_" + Math.random().toString(36).slice(2, 7),
      nome: "",
      jogador: "",
      conceito: "",
      nex: 5,
      patente: "Recruta",
      pp: 0,
      atributos: { agi: 1, for: 1, int: 1, pre: 1, vig: 1 },
      origem: "Acadêmico",
      classe: "Combatente",
      trilha: "",
      afinidade: "",
      periciasTreinadas: [],
      periciasVeteranas: [],
      periciasExperts: [],
      poderes: [],
      poderesParanormais: [],
      rituais: [],
      armas: [],
      protecao: "",
      itens: [],
      descricao: {
        idade: "",
        genero: "",
        aparencia: "",
        personalidade: "",
        historico: "",
        objetivo: ""
      },
      atual: { pv: 0, pe: 0, san: 0 }
    };
  },

  computeStats(ag) {
    const cls = ORDEM_DATA.classes[ag.classe] || ORDEM_DATA.classes.Combatente;
    const attr = ag.atributos || { agi: 1, for: 1, int: 1, pre: 1, vig: 1 };
    const nex = Number(ag.nex || 5);
    const passos = nex > 0 ? Math.max(0, Math.floor((nex - 5) / 5)) : 0;
    const passos5 = Math.floor(nex / 5);

    let pvMax = cls.pvInicial + attr.vig + passos * (cls.pvPorNex + attr.vig);
    let peMax = cls.peInicial + attr.pre + passos * (cls.pePorNex + attr.pre);
    let sanMax = cls.sanInicial + passos * cls.sanPorNex;
    let peLimite = ORDEM_DATA.peLimitByNex[nex] ?? 1;

    if (ag.origem === "Desgarrado") pvMax += passos5;
    if (ag.origem === "Vítima") sanMax += passos5;
    if (ag.origem === "Universitário") {
      const impares = ORDEM_DATA.nexLevels.filter((n) => n <= nex && (n / 5) % 2 === 1).length;
      peMax += 1 + impares;
      peLimite += 1;
    }
    if (ag.origem === "Cultista Arrependido") {
      sanMax = Math.floor(sanMax / 2);
    }

    if (ag.trilha === "Tropa de Choque" && nex >= 10) {
      pvMax += passos5;
    }

    let defesa = 10 + attr.agi;
    if (ag.origem === "Policial") defesa += 2;
    const protObj = ORDEM_DATA.protecoes.find((p) => p.nome === ag.protecao);
    if (protObj) defesa += protObj.def;

    const dtRituais = 10 + peLimite + attr.pre;

    let cargaMax = attr.for > 0 ? attr.for * 5 : 2;
    if (ag.classe === "Especialista" && ag.trilha === "Técnico" && nex >= 10) {
      cargaMax += attr.int;
    }
    if ((ag.itens || []).some((i) => i.nome === "Mochila Militar")) {
      cargaMax += 2;
    }

    let cargaAtual = 0;
    (ag.armas || []).forEach((w) => {
      let esp = Number(w.esp || 1);
      if ((w.mods || []).includes("Discreta")) esp = Math.max(1, esp - 1);
      cargaAtual += esp;
    });
    if (protObj) cargaAtual += protObj.esp;
    (ag.itens || []).forEach((it) => {
      cargaAtual += Number(it.esp || 1);
    });

    return {
      pvMax,
      peMax,
      sanMax,
      peLimite,
      defesa,
      dtRituais,
      cargaMax,
      cargaAtual,
      sobrecarregado: cargaAtual > cargaMax
    };
  },

  getSkillBonus(ag, skill) {
    let bonus = 0;
    if ((ag.periciasTreinadas || []).includes(skill.nome)) bonus = 5;
    if ((ag.periciasVeteranas || []).includes(skill.nome)) bonus = 10;
    if ((ag.periciasExperts || []).includes(skill.nome)) bonus = 15;
    return bonus;
  },

  formatDice(attrVal) {
    const v = Number(attrVal ?? 1);
    if (v > 0) return `${v}d20`;
    if (v === 0) return "2d20p";
    return `${Math.abs(v) + 2}d20p`;
  },

  renderLibrary() {
    const listEl = document.getElementById("libraryList");
    if (!listEl) return;

    if (!this.state.agents.length) {
      listEl.innerHTML = `
        <div class="sheet-card" style="grid-column:1/-1;text-align:center;padding:34px 20px;">
          <p style="font-family:var(--font-mono);font-size:13px;font-weight:700;margin-bottom:6px;">ARQUIVO LIMPO</p>
          <p style="font-size:13px;color:var(--ink-dim);margin-bottom:14px;">Nenhum agente registrado. Use <strong>+ Novo Agente</strong> para iniciar o Wizard ou importe um arquivo <code>.json</code>.</p>
          <button class="btn-dark" onclick="App.startWizard()">+ Novo Agente</button>
        </div>
      `;
      return;
    }

    listEl.innerHTML = this.state.agents
      .map((ag) => {
        const st = this.computeStats(ag);
        return `
          <div class="agent-card">
            <div>
              <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
                <strong style="font-size:15px;">${this.esc(ag.nome || "Agente Sem Nome")}</strong>
                <span class="badge badge-crimson">NEX ${ag.nex ?? 5}%</span>
              </div>
              <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-dim);margin-top:4px;">
                ${this.esc(ag.classe)}${ag.trilha ? " • " + this.esc(ag.trilha) : ""} • ${this.esc(ag.origem)}
              </div>
              <div style="font-family:var(--font-mono);font-size:11.5px;margin-top:8px;display:flex;gap:10px;">
                <span>PV ${st.pvMax}</span>
                <span>PE ${st.peMax}</span>
                <span>SAN ${st.sanMax}</span>
                <span>DEF ${st.defesa}</span>
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;gap:8px;padding-top:10px;border-top:1px solid var(--border);">
              <button class="btn-dark btn-sm" onclick="App.openSheet('${ag.id}')">Abrir Ficha</button>
              <button class="btn-danger btn-sm" onclick="App.deleteAgent('${ag.id}')">Excluir</button>
            </div>
          </div>
        `;
      })
      .join("");
  },

  startWizard() {
    this.state.wizard = {
      step: 0,
      draft: this.createBlankDraft(),
      ritualQuery: "",
      ritualElem: "",
      ritualCircle: ""
    };
    this.switchView("view-wizard");
    this.renderWizard();
  },

  wizGo(stepIndex) {
    this.state.wizard.step = stepIndex;
    this.renderWizard();
  },

  wizPrev() {
    if (this.state.wizard.step > 0) {
      this.state.wizard.step--;
      this.renderWizard();
    }
  },

  async wizNext() {
    const d = this.state.wizard.draft;
    if (this.state.wizard.step === 0 && !d.nome.trim()) {
      d.nome = "Agente Sem Nome";
    }
    if (this.state.wizard.step < 5) {
      this.state.wizard.step++;
      this.renderWizard();
      return;
    }

    const st = this.computeStats(d);
    d.atual = { pv: st.pvMax, pe: st.peMax, san: st.sanMax };
    this.state.agents.unshift(d);
    await window.CloudStore?.saveAgent?.(d);
    this.toast(`Ficha "${d.nome}" salva.`);
    this.openSheet(d.id);
  },

  renderWizard() {
    const step = this.state.wizard.step;
    const d = this.state.wizard.draft;
    const labels = [
      "1. Conceito",
      "2. Atributos",
      "3. Origem",
      "4. Classe & Trilha",
      "5. Perícias",
      "6. Equipamentos & Rituais"
    ];

    const nav = document.getElementById("wizNav");
    if (nav) {
      nav.innerHTML = labels
        .map(
          (lbl, i) => `
          <button class="wiz-step-btn ${i === step ? "active" : ""} ${i < step ? "done" : ""}" onclick="App.wizGo(${i})">${lbl}</button>
        `
        )
        .join("");
    }

    const stage = document.getElementById("wizardStage");
    if (!stage) return;

    if (step === 0) {
      stage.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head"><span>CONCEITO & IDENTIDADE</span></div>
          <div class="grid-2" style="margin-bottom:12px;">
            <div>
              <label class="lbl">Nome do Agente</label>
              <input type="text" value="${this.esc(d.nome)}" oninput="App.setDraft('nome', this.value)" placeholder="Nome do personagem" />
            </div>
            <div>
              <label class="lbl">Jogador</label>
              <input type="text" value="${this.esc(d.jogador)}" oninput="App.setDraft('jogador', this.value)" placeholder="Seu nome" />
            </div>
          </div>
          <div style="margin-bottom:12px;">
            <label class="lbl">Conceito (Frase Curta)</label>
            <input type="text" value="${this.esc(d.conceito)}" oninput="App.setDraft('conceito', this.value)" placeholder="O que fazia antes da Ordem e como age em investigação e combate" />
          </div>
          <div class="grid-3">
            <div>
              <label class="lbl">Idade</label>
              <input type="text" value="${this.esc(d.descricao.idade)}" oninput="App.setDesc('idade', this.value)" placeholder="Ex.: 21" />
            </div>
            <div>
              <label class="lbl">Gênero</label>
              <input type="text" value="${this.esc(d.descricao.genero)}" oninput="App.setDesc('genero', this.value)" placeholder="Gênero" />
            </div>
            <div>
              <label class="lbl">Objetivo</label>
              <input type="text" value="${this.esc(d.descricao.objetivo)}" oninput="App.setDesc('objetivo', this.value)" placeholder="Objetivo principal" />
            </div>
          </div>
        </div>
      `;
    } else if (step === 1) {
      const basePool = d.classe === "Mundano" || Number(d.nex) === 0 ? 3 : 4;
      const zeroBonus = Object.values(d.atributos).some((v) => v === 0) ? 1 : 0;
      const totalPool = basePool + zeroBonus;
      const spent = Object.values(d.atributos).reduce((acc, v) => acc + Math.max(0, v - 1), 0);
      const remaining = totalPool - spent;

      const pos = {
        agi: { left: "50%", top: "14%" },
        int: { left: "84%", top: "39%" },
        vig: { left: "71%", top: "79%" },
        pre: { left: "29%", top: "79%" },
        for: { left: "16%", top: "39%" }
      };

      stage.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head">
            <span>ATRIBUTOS (PENTÁGONO)</span>
            <span class="badge ${remaining < 0 ? "badge-crimson" : ""}">PONTOS: ${remaining} / ${totalPool}</span>
          </div>
          <div class="pent-layout">
            <div class="pent-stage">
              <svg viewBox="0 0 300 285" width="300" height="285" style="position:absolute;inset:0;">
                <polygon points="150,38 252,111 213,225 87,225 48,111" fill="rgba(22,22,24,0.03)" stroke="#161618" stroke-width="1.5" />
                <polygon points="150,80 212,124 188,194 112,194 88,124" fill="none" stroke="#c8c4b8" stroke-width="1" stroke-dasharray="3 3" />
              </svg>
              ${["agi", "int", "vig", "pre", "for"]
                .map(
                  (k) => `
                  <div class="pent-node" style="left:${pos[k].left};top:${pos[k].top};">
                    <div class="k">${k.toUpperCase()}</div>
                    <div class="v">${d.atributos[k]}</div>
                    <div class="btns">
                      <button class="btn-sm" onclick="App.adjAttr('${k}', -1)">-</button>
                      <button class="btn-sm" onclick="App.adjAttr('${k}', 1)">+</button>
                    </div>
                  </div>
                `
                )
                .join("")}
            </div>
            <div>
              <p style="font-size:13px;color:var(--ink-dim);margin-bottom:8px;">
                Cada atributo começa em <strong>1</strong>; máximo inicial <strong>3</strong>. Você pode reduzir um único atributo a <strong>0</strong> (rola 2d20 e usa o pior) para receber <strong>+1 ponto</strong>.
              </p>
              <div style="font-size:12px;color:var(--ink-dim);display:grid;gap:5px;">
                <div><strong>AGI (Agilidade):</strong> Acrobacia, Crime, Furtividade, Iniciativa, Pilotagem, Pontaria, Reflexos.</div>
                <div><strong>FOR (Força):</strong> Atletismo, Luta e dano corpo a corpo / arremesso.</div>
                <div><strong>INT (Intelecto):</strong> Atualidades, Ciências, Investigação, Medicina, Ocultismo, Profissão, Sobrevivência, Tática, Tecnologia + perícias extras.</div>
                <div><strong>PRE (Presença):</strong> Diplomacia, Enganação, Intimidação, Intuição, Percepção, Religião, Vontade + PE.</div>
                <div><strong>VIG (Vigor):</strong> Fortitude + PV.</div>
              </div>
            </div>
          </div>
        </div>
      `;
    } else if (step === 2) {
      const entries = Object.entries(ORDEM_DATA.origens);
      stage.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head"><span>ORIGENS (${entries.length})</span></div>
          <div class="pick-grid">
            ${entries
              .map(
                ([nome, info]) => `
                <div class="pick-item ${d.origem === nome ? "selected" : ""}" onclick="App.pickOrigem('${this.escAttr(nome)}')">
                  <div style="font-weight:700;font-size:13px;">${this.esc(nome)}</div>
                  <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--crimson);margin:2px 0 4px;">
                    ${info.pericias.length ? info.pericias.join(", ") : "À escolha do Mestre"} • ${info.poder}
                  </div>
                  <div style="font-size:12px;color:var(--ink-dim);">${this.esc(info.desc)}</div>
                </div>
              `
              )
              .join("")}
          </div>
        </div>
      `;
    } else if (step === 3) {
      const clsObj = ORDEM_DATA.classes[d.classe] || ORDEM_DATA.classes.Combatente;
      const trilhas = Object.keys(clsObj.trilhas || {});
      const isMundano = d.classe === "Mundano";

      stage.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head"><span>CLASSE, NEX E TRILHA</span></div>
          <div class="grid-3" style="margin-bottom:12px;">
            <div>
              <label class="lbl">Classe</label>
              <select onchange="App.pickClasse(this.value)">
                ${Object.keys(ORDEM_DATA.classes)
                  .map((c) => `<option value="${c}" ${d.classe === c ? "selected" : ""}>${c}</option>`)
                  .join("")}
              </select>
            </div>
            <div>
              <label class="lbl">NEX</label>
              ${
                isMundano
                  ? `<input type="text" value="0% (Mundano)" disabled />`
                  : `<select onchange="App.setDraft('nex', Number(this.value))">
                      ${ORDEM_DATA.nexLevels
                        .map((n) => `<option value="${n}" ${Number(d.nex) === n ? "selected" : ""}>NEX ${n}%</option>`)
                        .join("")}
                    </select>`
              }
            </div>
            <div>
              <label class="lbl">Trilha (NEX 10%+)</label>
              <select onchange="App.setDraft('trilha', this.value)">
                <option value="">— Sem trilha —</option>
                ${trilhas.map((t) => `<option value="${t}" ${d.trilha === t ? "selected" : ""}>${t}</option>`).join("")}
              </select>
            </div>
          </div>
          <div style="font-size:12px;color:var(--ink-dim);padding:10px;background:var(--paper-bg);border:1px solid var(--border);">
            <strong>Proficiências:</strong> ${clsObj.proficiencias.join(", ")} •
            <strong>PV:</strong> ${clsObj.pvInicial} + VIG (${clsObj.pvPorNex} + VIG/NEX) •
            <strong>PE:</strong> ${clsObj.peInicial} + PRE (${clsObj.pePorNex} + PRE/NEX) •
            <strong>SAN:</strong> ${clsObj.sanInicial} (${clsObj.sanPorNex}/NEX)
          </div>
        </div>
      `;
    } else if (step === 4) {
      const clsObj = ORDEM_DATA.classes[d.classe] || ORDEM_DATA.classes.Combatente;
      const origPer = ORDEM_DATA.origens[d.origem]?.pericias || [];
      const maxFree = clsObj.periciasLivresBase + Math.max(0, d.atributos.int);
      const freeChosen = (d.periciasTreinadas || []).filter((p) => !origPer.includes(p));

      stage.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head">
            <span>PERÍCIAS TREINADAS (+5)</span>
            <span class="badge">LIVRES: ${freeChosen.length} / ${maxFree}</span>
          </div>
          <p style="font-size:12px;color:var(--ink-dim);margin-bottom:10px;">
            Origem fornece: <strong>${origPer.length ? origPer.join(", ") : "nenhuma fixa"}</strong>.
          </p>
          <div class="pick-grid">
            ${ORDEM_DATA.pericias
              .map((p) => {
                const isFixed = origPer.includes(p.nome);
                const isSelected = isFixed || (d.periciasTreinadas || []).includes(p.nome);
                return `
                  <div class="pick-item ${isSelected ? "selected" : ""}" onclick="App.toggleSkill('${p.nome}', ${isFixed}, ${maxFree})">
                    <div style="font-weight:700;font-size:12.5px;">${p.nome} <span style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">(${p.attr.toUpperCase()})</span></div>
                    <div style="font-size:11.5px;color:var(--ink-dim);">${isFixed ? "Da Origem" : (p.treinada ? "Somente Treinada" : "Geral")}${p.carga ? " • Carga" : ""}</div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      `;
    } else {
      const q = (this.state.wizard.ritualQuery || "").toLowerCase();
      const fElem = this.state.wizard.ritualElem;
      const fCirc = this.state.wizard.ritualCircle;
      const rituaisFiltrados = ORDEM_DATA.rituais.filter((r) => {
        if (fElem && r.elem !== fElem) return false;
        if (fCirc && String(r.circulo) !== String(fCirc)) return false;
        if (q && !r.nome.toLowerCase().includes(q) && !r.resumo.toLowerCase().includes(q)) return false;
        return true;
      });

      stage.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head"><span>ARMAS (${ORDEM_DATA.armas.length})</span></div>
          <div class="pick-grid">
            ${ORDEM_DATA.armas
              .map((w) => {
                const has = (d.armas || []).some((x) => x.nome === w.nome);
                return `
                  <div class="pick-item ${has ? "selected" : ""}" onclick="App.toggleWeapon('${this.escAttr(w.nome)}')">
                    <div style="font-weight:700;font-size:12.5px;">${w.nome} <span style="font-family:var(--font-mono);font-size:11px;">(${w.dano})</span></div>
                    <div style="font-size:11.5px;color:var(--ink-dim);">${w.tipo} • Crítico ${w.crit} • Cat ${w.cat} • ${w.esp} esp.</div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="sheet-card">
          <div class="sheet-card-head"><span>PROTEÇÕES & EQUIPAMENTOS GERAIS</span></div>
          <div class="pick-grid">
            ${[...ORDEM_DATA.protecoes, ...ORDEM_DATA.equipamentosGerais]
              .map((it) => {
                const has = (d.itens || []).some((x) => x.nome === it.nome);
                return `
                  <div class="pick-item ${has ? "selected" : ""}" onclick="App.toggleItem('${this.escAttr(it.nome)}')">
                    <div style="font-weight:700;font-size:12.5px;">${it.nome}</div>
                    <div style="font-size:11.5px;color:var(--ink-dim);">Cat ${it.cat} • ${it.esp} esp. — ${it.desc}</div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>

        <div class="sheet-card">
          <div class="sheet-card-head"><span>RITUAIS (${rituaisFiltrados.length})</span></div>
          <div class="grid-3" style="margin-bottom:12px;">
            <div>
              <label class="lbl">Buscar</label>
              <input type="text" value="${this.esc(this.state.wizard.ritualQuery)}" oninput="App.setWizardFilter('ritualQuery', this.value)" placeholder="Nome ou efeito..." />
            </div>
            <div>
              <label class="lbl">Elemento</label>
              <select onchange="App.setWizardFilter('ritualElem', this.value)">
                <option value="">Todos</option>
                ${["Sangue", "Morte", "Conhecimento", "Energia", "Medo"]
                  .map((el) => `<option value="${el}" ${fElem === el ? "selected" : ""}>${el}</option>`)
                  .join("")}
              </select>
            </div>
            <div>
              <label class="lbl">Círculo</label>
              <select onchange="App.setWizardFilter('ritualCircle', this.value)">
                <option value="">Todos</option>
                ${[1, 2, 3, 4]
                  .map((c) => `<option value="${c}" ${String(fCirc) === String(c) ? "selected" : ""}>${c}º Círculo</option>`)
                  .join("")}
              </select>
            </div>
          </div>
          <div class="pick-grid">
            ${rituaisFiltrados
              .map((r) => {
                const has = (d.rituais || []).includes(r.nome);
                return `
                  <div class="pick-item ${has ? "selected" : ""}" onclick="App.toggleRitual('${this.escAttr(r.nome)}')">
                    <div style="font-weight:700;font-size:12.5px;">${r.nome} <span class="badge">${r.elem} ${r.circulo}º</span></div>
                    <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);margin:2px 0;">${r.exec} • ${r.alcance} • ${r.custo} PE</div>
                    <div style="font-size:12px;color:var(--ink-dim);">${r.resumo}</div>
                  </div>
                `;
              })
              .join("")}
          </div>
        </div>
      `;
    }

    const prevBtn = document.getElementById("btnWizPrev");
    const nextBtn = document.getElementById("btnWizNext");
    if (prevBtn) prevBtn.disabled = step === 0;
    if (nextBtn) nextBtn.textContent = step === 5 ? "Finalizar e Salvar Ficha ✓" : "Próximo →";
  },

  setDraft(key, val) {
    this.state.wizard.draft[key] = val;
    this.renderWizard();
  },

  setDesc(key, val) {
    this.state.wizard.draft.descricao[key] = val;
  },

  setWizardFilter(key, val) {
    this.state.wizard[key] = val;
    this.renderWizard();
  },

  adjAttr(attrKey, delta) {
    const a = this.state.wizard.draft.atributos;
    const next = a[attrKey] + delta;
    if (next < 0 || next > 3) return;
    a[attrKey] = next;
    this.renderWizard();
  },

  pickOrigem(nome) {
    const d = this.state.wizard.draft;
    d.origem = nome;
    const origPer = ORDEM_DATA.origens[nome]?.pericias || [];
    const free = (d.periciasTreinadas || []).filter((p) => !origPer.includes(p));
    d.periciasTreinadas = Array.from(new Set([...origPer, ...free]));
    this.renderWizard();
  },

  pickClasse(classe) {
    this.state.wizard.draft.classe = classe;
    this.state.wizard.draft.trilha = "";
    this.renderWizard();
  },

  toggleSkill(nome, isFixed, maxFree) {
    if (isFixed) return;
    const d = this.state.wizard.draft;
    const origPer = ORDEM_DATA.origens[d.origem]?.pericias || [];
    let free = (d.periciasTreinadas || []).filter((p) => !origPer.includes(p));
    if (free.includes(nome)) {
      free = free.filter((p) => p !== nome);
    } else {
      if (free.length >= maxFree) {
        this.toast(`Limite de ${maxFree} perícia(s) livre(s).`);
        return;
      }
      free.push(nome);
    }
    d.periciasTreinadas = Array.from(new Set([...origPer, ...free]));
    this.renderWizard();
  },

  toggleWeapon(nome) {
    const d = this.state.wizard.draft;
    const idx = (d.armas || []).findIndex((w) => w.nome === nome);
    if (idx >= 0) d.armas.splice(idx, 1);
    else {
      const base = ORDEM_DATA.armas.find((w) => w.nome === nome);
      if (base) d.armas.push({ ...base, mods: [], maldicoes: [] });
    }
    this.renderWizard();
  },

  toggleItem(nome) {
    const d = this.state.wizard.draft;
    const idx = (d.itens || []).findIndex((i) => i.nome === nome);
    if (idx >= 0) d.itens.splice(idx, 1);
    else {
      const all = [...ORDEM_DATA.protecoes, ...ORDEM_DATA.equipamentosGerais];
      const found = all.find((x) => x.nome === nome);
      if (found) d.itens.push({ ...found });
    }
    this.renderWizard();
  },

  toggleRitual(nome) {
    const d = this.state.wizard.draft;
    if ((d.rituais || []).includes(nome)) {
      d.rituais = d.rituais.filter((r) => r !== nome);
    } else {
      d.rituais.push(nome);
    }
    this.renderWizard();
  },

  openSheet(id) {
    if (!this.state.agents.some((a) => a.id === id)) return;
    this.state.activeId = id;
    this.state.sheetTab = "ficha";
    this.switchView("view-sheet");
    this.renderSheet();
  },

  async deleteAgent(id) {
    await window.CloudStore?.deleteAgent?.(id);
    this.state.agents = this.state.agents.filter((a) => a.id !== id);
    this.toast("Agente excluído.");
    this.goLibrary();
  },

  renderSheet() {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag) return this.goLibrary();

    const st = this.computeStats(ag);
    if (!ag.atual) ag.atual = { pv: st.pvMax, pe: st.peMax, san: st.sanMax };

    const root = document.getElementById("sheetRoot");
    if (!root) return;

    root.innerHTML = `
      <div class="doc-header">
        <div>
          <div class="doc-kicker">DOSSIÊ // NEX ${ag.nex ?? 5}%</div>
          <h1 class="doc-title">${this.esc(ag.nome || "Agente Sem Nome")}</h1>
          <p class="doc-sub">
            ${this.esc(ag.classe)}${ag.trilha ? " • " + this.esc(ag.trilha) : ""} • Origem: <strong>${this.esc(ag.origem)}</strong>
            • Limite PE/Turno: <strong>${st.peLimite}</strong> • DT Rituais: <strong>${st.dtRituais}</strong>
          </p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn-accent btn-sm" onclick="App.openLevelUpModal()">▲ Subir NEX / Transcender</button>
          <button class="btn-sm" onclick="App.saveActiveAgent()">Salvar</button>
          <button class="btn-sm" onclick="App.goLibrary()">← Arquivo</button>
        </div>
      </div>

      <div class="vitals-grid">
        <div class="vital-card">
          <div class="vital-top"><span>PV</span><span>${ag.atual.pv <= Math.floor(st.pvMax / 2) && ag.atual.pv > 0 ? "MACHUCADO" : (ag.atual.pv <= 0 ? "MORRENDO" : "OK")}</span></div>
          <div class="vital-row">
            <input type="number" value="${ag.atual.pv}" onchange="App.setVital('pv', this.value)" />
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-dim);">/ ${st.pvMax}</span>
          </div>
          <div style="display:flex;gap:4px;">
            <button class="btn-sm" onclick="App.modVital('pv', -5)">-5</button>
            <button class="btn-sm" onclick="App.modVital('pv', -1)">-1</button>
            <button class="btn-sm" onclick="App.modVital('pv', 1)">+1</button>
            <button class="btn-sm" onclick="App.modVital('pv', 5)">+5</button>
          </div>
        </div>

        <div class="vital-card">
          <div class="vital-top"><span>PE</span><span>LIM ${st.peLimite}/T</span></div>
          <div class="vital-row">
            <input type="number" value="${ag.atual.pe}" onchange="App.setVital('pe', this.value)" />
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-dim);">/ ${st.peMax}</span>
          </div>
          <div style="display:flex;gap:4px;">
            <button class="btn-sm" onclick="App.modVital('pe', -2)">-2</button>
            <button class="btn-sm" onclick="App.modVital('pe', -1)">-1</button>
            <button class="btn-sm" onclick="App.modVital('pe', 1)">+1</button>
            <button class="btn-sm" onclick="App.modVital('pe', 2)">+2</button>
          </div>
        </div>

        <div class="vital-card">
          <div class="vital-top"><span>SAN</span><span>${ag.atual.san < Math.floor(st.sanMax / 2) && ag.atual.san > 0 ? "PERTURBADO" : (ag.atual.san <= 0 ? "ENLOUQUECENDO" : "OK")}</span></div>
          <div class="vital-row">
            <input type="number" value="${ag.atual.san}" onchange="App.setVital('san', this.value)" />
            <span style="font-family:var(--font-mono);font-size:12px;color:var(--ink-dim);">/ ${st.sanMax}</span>
          </div>
          <div style="display:flex;gap:4px;">
            <button class="btn-sm" onclick="App.modVital('san', -3)">-3</button>
            <button class="btn-sm" onclick="App.modVital('san', -1)">-1</button>
            <button class="btn-sm" onclick="App.modVital('san', 1)">+1</button>
            <button class="btn-sm" onclick="App.modVital('san', 3)">+3</button>
          </div>
        </div>

        <div class="vital-card">
          <div class="vital-top"><span>DEFESA & CARGA</span><span>${st.sobrecarregado ? "SOBRECARGA" : "OK"}</span></div>
          <div style="font-family:var(--font-mono);font-size:19px;font-weight:700;margin:6px 0 8px;">DEF ${st.defesa}</div>
          <div style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-dim);">Carga: ${st.cargaAtual} / ${st.cargaMax} esp.</div>
        </div>
      </div>

      <div class="sheet-tabs">
        ${[
          ["ficha", "Atributos & Perícias"],
          ["poderes", "Poderes & Rituais"],
          ["oficina", "Arsenal & Oficina"],
          ["dossie", "Descrição & Notas"]
        ]
          .map(
            ([k, lbl]) =>
              `<button class="${this.state.sheetTab === k ? "active" : ""}" onclick="App.setSheetTab('${k}')">${lbl}</button>`
          )
          .join("")}
      </div>

      <div id="sheetTabBody"></div>
    `;

    this.renderSheetTab(ag);
  },

  renderSheetTab(ag) {
    const body = document.getElementById("sheetTabBody");
    if (!body) return;

    if (this.state.sheetTab === "ficha") {
      const a = ag.atributos;
      body.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head"><span>ATRIBUTOS</span></div>
          <div class="grid-5" style="text-align:center;">
            ${Object.entries(a)
              .map(
                ([k, v]) => `
                <div style="background:var(--paper-bg);border:1px solid var(--border);padding:10px;">
                  <div style="font-family:var(--font-mono);font-size:10.5px;color:var(--ink-muted);">${k.toUpperCase()}</div>
                  <div style="font-family:var(--font-mono);font-size:21px;font-weight:700;">${v}</div>
                  <div style="font-family:var(--font-mono);font-size:11px;color:var(--crimson);">${this.formatDice(v)}</div>
                </div>
              `
              )
              .join("")}
          </div>
        </div>

        <div class="sheet-card" style="overflow-x:auto;">
          <div class="sheet-card-head"><span>PERÍCIAS (${ORDEM_DATA.pericias.length})</span></div>
          <table class="sheet-table">
            <thead>
              <tr><th>Perícia</th><th>Atr.</th><th>Dados</th><th>Bônus</th><th>Grau</th></tr>
            </thead>
            <tbody>
              ${ORDEM_DATA.pericias
                .map((p) => {
                  const val = a[p.attr] ?? 1;
                  const bon = this.getSkillBonus(ag, p);
                  const grau = bon >= 15 ? "Expert" : bon >= 10 ? "Veterano" : bon >= 5 ? "Treinado" : "Leigo";
                  return `
                    <tr>
                      <td><strong>${p.nome}</strong>${p.treinada ? " *" : ""}${p.carga ? " +" : ""}</td>
                      <td style="font-family:var(--font-mono);font-size:11px;">${p.attr.toUpperCase()}</td>
                      <td style="font-family:var(--font-mono);">${this.formatDice(val)}</td>
                      <td style="font-family:var(--font-mono);font-weight:700;">+${bon}</td>
                      <td style="font-family:var(--font-mono);font-size:11px;">${grau}</td>
                    </tr>
                  `;
                })
                .join("")}
            </tbody>
          </table>
        </div>
      `;
    } else if (this.state.sheetTab === "poderes") {
      const orig = ORDEM_DATA.origens[ag.origem];
      body.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head"><span>ORIGEM & PODERES</span></div>
          <p style="font-size:13px;margin-bottom:10px;">
            <strong>${this.esc(ag.origem)} — ${this.esc(orig?.poder || "")}:</strong> ${this.esc(orig?.desc || "")}
          </p>
          <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
            ${[...(ag.poderes || []), ...(ag.poderesParanormais || [])]
              .map((p) => `<span class="badge">${this.esc(p)}</span>`)
              .join("") || '<span style="font-size:12px;color:var(--ink-muted);">Nenhum poder adicional escolhido.</span>'}
          </div>
          <div class="sheet-card-head"><span>RITUAIS CONHECIDOS</span></div>
          ${
            (ag.rituais || []).length
              ? (ag.rituais || [])
                  .map((rNome) => {
                    const r = ORDEM_DATA.rituais.find((x) => x.nome === rNome);
                    return r
                      ? `
                      <div style="padding:10px;background:var(--paper-bg);border:1px solid var(--border);margin-bottom:8px;">
                        <strong>${this.esc(r.nome)}</strong> <span class="badge badge-crimson">${r.elem} • ${r.circulo}º Círculo • ${r.custo} PE</span>
                        <div style="font-size:12px;color:var(--ink-dim);margin-top:4px;">${this.esc(r.resumo)}</div>
                      </div>
                    `
                      : "";
                  })
                  .join("")
              : '<p style="font-size:12px;color:var(--ink-muted);">Nenhum ritual selecionado.</p>'
          }
        </div>
      `;
    } else if (this.state.sheetTab === "oficina") {
      const armas = ag.armas || [];
      body.innerHTML = `
        <div class="sheet-card">
          <div class="sheet-card-head"><span>ARSENAL & OFICINA DE MELHORIAS</span></div>
          ${
            !armas.length
              ? '<p style="font-size:12px;color:var(--ink-muted);margin-bottom:10px;">Nenhuma arma equipada.</p>'
              : armas
                  .map((w, idx) => {
                    const mods = w.mods || [];
                    const mald = w.maldicoes || [];
                    const cat = (w.cat || 0) + mods.length + (mald.length > 0 ? 1 + Math.max(0, mald.length - 1) : 0);
                    return `
                      <div style="padding:12px;background:var(--paper-bg);border:1px solid var(--border);margin-bottom:10px;">
                        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
                          <strong>${this.esc(w.nome)}</strong>
                          <span class="badge badge-crimson">Categoria ${cat}</span>
                        </div>
                        <div style="font-family:var(--font-mono);font-size:11px;color:var(--ink-dim);margin:4px 0 8px;">
                          Dano ${w.dano} (${w.tipo}) • Crítico ${w.crit} • Mods: ${mods.join(", ") || "nenhuma"} • Maldições: ${mald.join(", ") || "nenhuma"}
                        </div>
                        <div class="grid-2" style="gap:8px;">
                          <select onchange="if(this.value){App.addMod(${idx}, this.value);this.value='';}">
                            <option value="">+ Modificação (+I Cat)</option>
                            ${ORDEM_DATA.modificacoesArma.map((m) => `<option value="${m}">${m}</option>`).join("")}
                          </select>
                          <select onchange="if(this.value){App.addMald(${idx}, this.value);this.value='';}">
                            <option value="">+ Maldição (+II na 1ª, +I extra)</option>
                            ${ORDEM_DATA.maldicoesArma.map((m) => `<option value="${m}">${m}</option>`).join("")}
                          </select>
                        </div>
                      </div>
                    `;
                  })
                  .join("")
          }
          <div class="grid-2" style="margin-top:12px;">
            <div>
              <label class="lbl">Adicionar Arma</label>
              <select onchange="if(this.value){App.addWeaponToSheet(this.value);this.value='';}">
                <option value="">Escolher arma...</option>
                ${ORDEM_DATA.armas.map((w) => `<option value="${w.nome}">${w.nome} (${w.dano} ${w.tipo})</option>`).join("")}
              </select>
            </div>
            <div>
              <label class="lbl">Itens (${(ag.itens || []).length})</label>
              <div style="font-size:12px;color:var(--ink-dim);padding:6px 0;">
                ${(ag.itens || []).map((i) => this.esc(i.nome)).join(", ") || "Nenhum item adicional"}
              </div>
            </div>
          </div>
        </div>
      `;
    } else {
      body.innerHTML = `
        <div class="sheet-card grid-2">
          <div>
            <div class="sheet-card-head"><span>DESCRIÇÃO DO AGENTE</span></div>
            <label class="lbl">Aparência</label>
            <textarea rows="3" onchange="App.setAgentDesc('aparencia', this.value)" style="margin-bottom:8px;">${this.esc(ag.descricao?.aparencia || "")}</textarea>
            <label class="lbl">Personalidade</label>
            <textarea rows="3" onchange="App.setAgentDesc('personalidade', this.value)">${this.esc(ag.descricao?.personalidade || "")}</textarea>
          </div>
          <div>
            <div class="sheet-card-head"><span>HISTÓRICO & ANOTAÇÕES</span></div>
            <label class="lbl">Histórico</label>
            <textarea rows="7" onchange="App.setAgentDesc('historico', this.value)">${this.esc(ag.descricao?.historico || "")}</textarea>
          </div>
        </div>
      `;
    }
  },

  setSheetTab(tab) {
    this.state.sheetTab = tab;
    this.renderSheet();
  },

  async setVital(key, value) {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag) return;
    ag.atual[key] = Number(value || 0);
    await window.CloudStore?.saveAgent?.(ag);
    this.renderSheet();
  },

  async modVital(key, delta) {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag) return;
    ag.atual[key] = Number(ag.atual[key] || 0) + delta;
    await window.CloudStore?.saveAgent?.(ag);
    this.renderSheet();
  },

  async addWeaponToSheet(nome) {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    const base = ORDEM_DATA.armas.find((w) => w.nome === nome);
    if (!ag || !base) return;
    ag.armas = ag.armas || [];
    ag.armas.push({ ...base, mods: [], maldicoes: [] });
    await window.CloudStore?.saveAgent?.(ag);
    this.renderSheet();
  },

  async addMod(idx, mod) {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag || !ag.armas?.[idx]) return;
    ag.armas[idx].mods = ag.armas[idx].mods || [];
    if (!ag.armas[idx].mods.includes(mod)) {
      ag.armas[idx].mods.push(mod);
      await window.CloudStore?.saveAgent?.(ag);
      this.renderSheet();
    }
  },

  async addMald(idx, mald) {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag || !ag.armas?.[idx]) return;
    ag.armas[idx].maldicoes = ag.armas[idx].maldicoes || [];
    if (!ag.armas[idx].maldicoes.includes(mald)) {
      ag.armas[idx].maldicoes.push(mald);
      await window.CloudStore?.saveAgent?.(ag);
      this.renderSheet();
    }
  },

  async setAgentDesc(key, val) {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag) return;
    ag.descricao = ag.descricao || {};
    ag.descricao[key] = val;
    await window.CloudStore?.saveAgent?.(ag);
  },

  async saveActiveAgent() {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag) return;
    await window.CloudStore?.saveAgent?.(ag);
    this.toast("Ficha salva.");
  },

  openLevelUpModal() {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag) return;

    const curNex = Number(ag.nex || 5);
    const nextNex = ORDEM_DATA.nexLevels.find((n) => n > curNex) || 99;
    const isAttrNex = [20, 50, 80, 95].includes(nextNex);
    const classPowers = ORDEM_DATA.classes[ag.classe]?.poderes || [];
    const trilhas = Object.keys(ORDEM_DATA.classes[ag.classe]?.trilhas || {});

    this.openModal(`
      <div class="sheet-card-head">
        <span>EVOLUÇÃO → NEX ${nextNex}%</span>
        <button class="btn-sm" onclick="App.closeModal()">✕</button>
      </div>

      <div class="grid-2" style="margin-bottom:12px;">
        ${
          isAttrNex
            ? `<div>
                <label class="lbl">Aumento de Atributo (+1, máx 5)</label>
                <select id="evAttr">
                  <option value="">Não aumentar agora</option>
                  ${["agi", "for", "int", "pre", "vig"]
                    .map((k) => `<option value="${k}">${k.toUpperCase()} (atual: ${ag.atributos[k]})</option>`)
                    .join("")}
                </select>
              </div>`
            : ""
        }

        ${
          nextNex >= 10 && !ag.trilha && trilhas.length
            ? `<div>
                <label class="lbl">Escolher Trilha</label>
                <select id="evTrilha">
                  <option value="">Manter sem trilha</option>
                  ${trilhas.map((t) => `<option value="${t}">${t}</option>`).join("")}
                </select>
              </div>`
            : ""
        }

        ${
          nextNex >= 50 && !ag.afinidade
            ? `<div>
                <label class="lbl">Afinidade Elemental (NEX 50%+)</label>
                <select id="evAfin">
                  <option value="">Definir depois</option>
                  ${["Sangue", "Morte", "Conhecimento", "Energia"]
                    .map((el) => `<option value="${el}">${el}</option>`)
                    .join("")}
                </select>
              </div>`
            : ""
        }

        <div>
          <label class="lbl">Poder de Classe</label>
          <select id="evPClass">
            <option value="">Nenhum</option>
            ${classPowers.map((p) => `<option value="${p}">${p}</option>`).join("")}
          </select>
        </div>

        <div>
          <label class="lbl">Transcender (Poder Paranormal — sem SAN no NEX)</label>
          <select id="evPPara">
            <option value="">Não transcender</option>
            ${ORDEM_DATA.poderesParanormais
              .map((p) => `<option value="${p.nome}">${p.nome} (${p.elem})</option>`)
              .join("")}
          </select>
        </div>
      </div>

      <button class="btn-dark" onclick="App.confirmLevelUp(${nextNex})">Confirmar NEX ${nextNex}%</button>
    `);
  },

  async confirmLevelUp(nextNex) {
    const ag = this.state.agents.find((a) => a.id === this.state.activeId);
    if (!ag) return;

    const evAttr = document.getElementById("evAttr");
    if (evAttr && evAttr.value) {
      ag.atributos[evAttr.value] = Math.min(5, (ag.atributos[evAttr.value] || 1) + 1);
    }

    const evTrilha = document.getElementById("evTrilha");
    if (evTrilha && evTrilha.value) ag.trilha = evTrilha.value;

    const evAfin = document.getElementById("evAfin");
    if (evAfin && evAfin.value) ag.afinidade = evAfin.value;

    const evPClass = document.getElementById("evPClass");
    if (evPClass && evPClass.value) {
      ag.poderes = ag.poderes || [];
      if (!ag.poderes.includes(evPClass.value)) ag.poderes.push(evPClass.value);
    }

    const evPPara = document.getElementById("evPPara");
    let transcendeu = false;
    if (evPPara && evPPara.value) {
      ag.poderesParanormais = ag.poderesParanormais || [];
      if (!ag.poderesParanormais.includes(evPPara.value)) ag.poderesParanormais.push(evPPara.value);
      ag.poderes = ag.poderes || [];
      if (!ag.poderes.includes("Transcender")) ag.poderes.push("Transcender");
      transcendeu = true;
    }

    ag.nex = nextNex;
    const st = this.computeStats(ag);
    ag.atual.pv = st.pvMax;
    ag.atual.pe = st.peMax;
    if (!transcendeu) ag.atual.san = st.sanMax;

    await window.CloudStore?.saveAgent?.(ag);
    this.closeModal();
    this.toast(`Avançou para NEX ${nextNex}%.`);
    this.renderSheet();
  },

  exportJson() {
    const blob = new Blob([JSON.stringify(this.state.agents, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "agentes-ordem-v1.3.json";
    a.click();
    URL.revokeObjectURL(url);
  },

  async importJson(ev) {
    const file = ev.target.files?.[0];
    if (!file) return;
    try {
      const parsed = JSON.parse(await file.text());
      const items = Array.isArray(parsed) ? parsed : [parsed];
      for (const item of items) {
        if (!item.id) item.id = "ag_" + Date.now() + "_" + Math.random().toString(36).slice(2, 6);
        const idx = this.state.agents.findIndex((x) => x.id === item.id);
        if (idx >= 0) this.state.agents[idx] = item;
        else this.state.agents.unshift(item);
        await window.CloudStore?.saveAgent?.(item);
      }
      this.renderLibrary();
      this.toast(`${items.length} ficha(s) importada(s).`);
    } catch {
      this.toast("Arquivo JSON inválido.");
    }
    ev.target.value = "";
  },

  esc(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  },

  escAttr(str) {
    return String(str || "").replace(/'/g, "\\'");
  }
};

App.init();
