/* =========================================================
   ARQUIVO C.R.I.S. // FICHA CLARA (3 COLUNAS) & WIZARD
   ========================================================= */

(function () {
  const DATA = window.ORDEM_DATA || {};
  const KEY_AGENTES = "cris_claro_agentes_v1";
  const KEY_CAMPANHAS = "cris_claro_campanhas_v1";

  function loadStore(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveStore(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
  }

  let agentes = loadStore(KEY_AGENTES, []);
  let campanhas = loadStore(KEY_CAMPANHAS, []);
  let agenteAtual = null;
  let etapaWizard = 1;
  let wizardAberto = true;
  let abaDireita = "combate";

  function criarAgenteNovo() {
    const pericias = {};
    const outrosPericias = {};
    (DATA.pericias || []).forEach(p => {
      pericias[p.nome] = 0;
      outrosPericias[p.nome] = 0;
    });

    const classes = Object.keys(DATA.classes || {});
    const classe = classes.includes("Combatente") ? "Combatente" : (classes[0] || "Combatente");
    const trilhas = (DATA.classes && DATA.classes[classe]?.trilhas) || [];
    const trilha = trilhas[0]?.nome || "";
    const origem = (DATA.origens && DATA.origens[0]?.nome) || "Acadêmico";

    return {
      id: "ag_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      nome: "",
      jogador: "",
      nex: 5,
      peTurno: 1,
      deslocamento: "9m / 6q",
      origem,
      classe,
      trilha,
      defesaEquip: 0,
      defesaOutros: 0,
      bloqueio: 0,
      esquiva: 0,
      protecao: "",
      resistencias: "",
      atributos: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
      pv: 21,
      pe: 3,
      san: 12,
      pericias,
      outrosPericias,
      inventario: [],
      rituais: [],
      habilidadesNotas: "",
      descricao: ""
    };
  }

  function calcularReferencias(ag) {
    const cls = (DATA.classes && DATA.classes[ag.classe]) || {
      pvInicial: 12, pvNivel: 2, peInicial: 2, peNivel: 2, sanInicial: 12, sanNivel: 3
    };
    const orig = (DATA.origens || []).find(o => o.nome === ag.origem);
    const tril = (cls.trilhas || []).find(t => t.nome === ag.trilha);

    const nex = Math.max(0, Number(ag.nex) || 0);
    const estagiosExtra = nex >= 5 ? Math.floor((nex - 5) / 5) : 0;

    const agi = Number(ag.atributos.AGI) || 0;
    const forca = Number(ag.atributos.FOR) || 0;
    const pre = Number(ag.atributos.PRE) || 0;
    const vig = Number(ag.atributos.VIG) || 0;

    let pvRef = cls.pvInicial + vig + (estagiosExtra * (cls.pvNivel + vig));
    let peRef = cls.peInicial + pre + (estagiosExtra * (cls.peNivel + pre));
    let sanRef = cls.sanInicial + (estagiosExtra * cls.sanNivel);

    const passos5 = Math.floor(nex / 5);
    if (ag.origem === "Desgarrado") pvRef += passos5;
    if (ag.origem === "Vítima") sanRef += passos5;
    if (ag.origem === "Cultista Arrependido") sanRef = Math.floor(sanRef / 2);
    if (ag.origem === "Universitário") {
      peRef += 1 + Math.floor((nex + 5) / 10);
    }

    const cargaRef = Math.max(2, forca * 5);
    const cargaAtual = (ag.inventario || []).reduce((soma, item) => {
      return soma + ((Number(item.espacos) || 0) * (Number(item.qtd) || 1));
    }, 0);

    const defesaRef = 10 + agi + (Number(ag.defesaEquip) || 0) + (Number(ag.defesaOutros) || 0) + (ag.origem === "Policial" ? 2 : 0);

    return { pvRef, peRef, sanRef, cargaRef, cargaAtual, defesaRef, cls, orig, tril };
  }

  function totalPericia(ag, p) {
    const attr = Number(ag.atributos[p.atributo]) || 0;
    const treino = Number((ag.pericias && ag.pericias[p.nome]) || 0);
    const outros = Number((ag.outrosPericias && ag.outrosPericias[p.nome]) || 0);
    return attr + treino + outros;
  }

  function pentagonoSVG(atributos) {
    const cx = 132.5;
    const cy = 132.5;
    const pts = [
      { attr: "AGI", x: 132.5, y: 34 },
      { attr: "INT", x: 230.5, y: 106 },
      { attr: "VIG", x: 193.5, y: 220 },
      { attr: "PRE", x: 71.5, y: 220 },
      { attr: "FOR", x: 34.5, y: 106 }
    ];

    const externo = pts.map(p => `${p.x},${p.y}`).join(" ");
    const anel = pts.map(p => {
      const px = cx + (p.x - cx) * 0.5;
      const py = cy + (p.y - cy) * 0.5;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    }).join(" ");

    const raios = pts.map(p =>
      `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="#7c818e" stroke-width="1" />`
    ).join("");

    const atual = pts.map(p => {
      const val = Math.max(0, Number(atributos[p.attr]) || 0);
      const prop = Math.min(1.15, val / 5);
      const px = cx + (p.x - cx) * prop;
      const py = cy + (p.y - cy) * prop;
      return `${px.toFixed(1)},${py.toFixed(1)}`;
    }).join(" ");

    return `
      <svg class="pentagon-svg" viewBox="0 0 265 265" aria-hidden="true">
        <polygon points="${externo}" fill="rgba(27,28,32,0.03)" stroke="#2c2f38" stroke-width="1.6" />
        <polygon points="${anel}" fill="none" stroke="#b6b0a2" stroke-width="1" stroke-dasharray="2,2" />
        ${raios}
        <polygon points="${atual}" fill="rgba(27,28,32,0.14)" stroke="#1b1c20" stroke-width="1.6" />
      </svg>
    `;
  }

  function guiaWizardBox(ref) {
    if (!wizardAberto) return "";

    const etapasTexto = {
      1: "<strong>Guia — Etapa 1 (Identidade):</strong> Preencha nome, origem, classe e trilha. O NEX padrão inicial começa em 5% (ou ajuste se for campanha em estágios/Sobrevivendo ao Horror).",
      2: "<strong>Guia — Etapa 2 (Atributos):</strong> Distribua AGI, FOR, INT, PRE e VIG no pentágono. PV, PE e SAN não têm limite máximo rígido: o valor de referência aparece ao lado, mas você pode alterar livremente.",
      3: "<strong>Guia — Etapa 3 (Perícias):</strong> Marque o grau de treino (+0, +5, +10 ou +15) e bônus extras na coluna <em>Outros</em>. Perícias treinadas ficam destacadas em verde.",
      4: "<strong>Guia — Etapa 4 (Itens & Rituais):</strong> Use as abas à direita para adicionar equipamentos do catálogo, itens avulsos, rituais, poderes e anotações."
    };

    return `
      <div class="wizard-banner">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;">
          <p style="font-size:0.84rem;">${etapasTexto[etapaWizard] || etapasTexto[1]}</p>
          <div style="display:flex;gap:0.4rem;">
            ${etapaWizard > 1 ? `<button type="button" class="btn-outline" id="wiz-prev">← Anterior</button>` : ""}
            ${etapaWizard < 4 ? `<button type="button" class="btn-primary" id="wiz-next">Próximo passo →</button>` : ""}
          </div>
        </div>
        <p class="muted" style="margin-top:0.45rem;">
          <strong>Origem (${agenteAtual.origem}):</strong> ${ref.orig?.poder?.nome || ""} — ${ref.orig?.poder?.descricao || ""}
        </p>
      </div>
    `;
  }

  window.__CRIS_CLARO_3A = {
    getState: () => ({
      DATA, KEY_AGENTES, KEY_CAMPANHAS,
      agentes, campanhas, agenteAtual, etapaWizard, wizardAberto, abaDireita
    }),
    setAgentes: v => { agentes = v; },
    setCampanhas: v => { campanhas = v; },
    setAgenteAtual: v => { agenteAtual = v; },
    setEtapaWizard: v => { etapaWizard = v; },
    setWizardAberto: v => { wizardAberto = v; },
    setAbaDireita: v => { abaDireita = v; },
    loadStore,
    saveStore,
    criarAgenteNovo,
    calcularReferencias,
    totalPericia,
    pentagonoSVG,
    guiaWizardBox
  };
})();
/* =========================================================
   ARQUIVO C.R.I.S. // PARTE 3B: FOLHA 3 COLUNAS, ABAS & LISTAS
   ========================================================= */

(function () {
  const P = window.__CRIS_CLARO_3A;
  if (!P) return;

  function lerInputsParaAgente() {
    const ag = P.getState().agenteAtual;
    if (!ag) return;

    const el = id => document.getElementById(id);
    if (el("f-nome")) ag.nome = el("f-nome").value;
    if (el("f-jogador")) ag.jogador = el("f-jogador").value;
    if (el("f-origem")) ag.origem = el("f-origem").value;
    if (el("f-classe")) ag.classe = el("f-classe").value;
    if (el("f-trilha")) ag.trilha = el("f-trilha").value;

    if (el("f-nex")) ag.nex = Number(el("f-nex").value) || 0;
    if (el("f-pe-turno")) ag.peTurno = Number(el("f-pe-turno").value) || 0;
    if (el("f-desloc")) ag.deslocamento = el("f-desloc").value;

    ["AGI", "FOR", "INT", "PRE", "VIG"].forEach(attr => {
      const inp = el("attr-" + attr);
      if (inp) ag.atributos[attr] = Number(inp.value) || 0;
    });

    if (el("f-pv")) ag.pv = Number(el("f-pv").value) || 0;
    if (el("f-san")) ag.san = Number(el("f-san").value) || 0;
    if (el("f-pe")) ag.pe = Number(el("f-pe").value) || 0;

    if (el("f-def-equip")) ag.defesaEquip = Number(el("f-def-equip").value) || 0;
    if (el("f-def-outros")) ag.defesaOutros = Number(el("f-def-outros").value) || 0;
    if (el("f-bloqueio")) ag.bloqueio = Number(el("f-bloqueio").value) || 0;
    if (el("f-esquiva")) ag.esquiva = Number(el("f-esquiva").value) || 0;

    if (el("f-protecao")) ag.protecao = el("f-protecao").value;
    if (el("f-resist")) ag.resistencias = el("f-resist").value;

    document.querySelectorAll(".sk-treino").forEach(sel => {
      ag.pericias[sel.dataset.skill] = Number(sel.value) || 0;
    });

    document.querySelectorAll(".sk-outros").forEach(inp => {
      ag.outrosPericias[inp.dataset.skill] = Number(inp.value) || 0;
    });

    if (el("tab-hab-txt")) ag.habilidadesNotas = el("tab-hab-txt").value;
    if (el("tab-desc-txt")) ag.descricao = el("tab-desc-txt").value;
  }

  function renderAbaDireita(ag, ref) {
    const st = P.getState();
    const aba = st.abaDireita;
    const DATA = st.DATA;

    const armasInv = (ag.inventario || []).filter(i => (i.tipo || "").toLowerCase().includes("arma"));
    const combateHTML = armasInv.length
      ? armasInv.map((a, idx) => `
          <div class="card-box" style="padding:0.65rem;margin-bottom:0.5rem;">
            <strong>${a.nome}</strong>
            <div class="muted">${a.dano ? `Dano: ${a.dano}` : "Sem dano listado"} ${a.critico ? `• Crít.: ${a.critico}` : ""} ${a.alcance ? `• ${a.alcance}` : ""}</div>
            <div style="margin-top:0.4rem;">
              <button type="button" class="btn-danger" data-rem-item="${ag.inventario.indexOf(a)}">Remover</button>
            </div>
          </div>
        `).join("")
      : `<p class="muted">Nenhuma arma no inventário. Adicione uma na aba INVENTÁRIO ou no guia.</p>`;

    const habilidadesHTML = `
      <div class="card-box" style="padding:0.7rem;margin-bottom:0.65rem;">
        <div class="card-title">Origem: ${ag.origem}</div>
        <p class="muted" style="margin-top:0.25rem;"><strong>${ref.orig?.poder?.nome || "Poder"}:</strong> ${ref.orig?.poder?.descricao || ""}</p>
      </div>
      <div class="card-box" style="padding:0.7rem;margin-bottom:0.65rem;">
        <div class="card-title">Classe: ${ag.classe} ${ag.trilha ? `• ${ag.trilha}` : ""}</div>
        <p class="muted" style="margin-top:0.25rem;"><strong>${ref.cls?.habilidadeBase?.nome || "Habilidade"}:</strong> ${ref.cls?.habilidadeBase?.descricao || ""}</p>
        ${ref.tril?.descricao ? `<p class="muted" style="margin-top:0.2rem;"><strong>Trilha:</strong> ${ref.tril.descricao}</p>` : ""}
      </div>
      <div class="field" style="display:flex;flex-direction:column;gap:0.25rem;">
        <label class="muted"><strong>Poderes & Habilidades Extras</strong></label>
        <textarea id="tab-hab-txt" class="ctrl-input" rows="5" placeholder="Anote poderes de classe, trilha ou paranormais...">${ag.habilidadesNotas || ""}</textarea>
      </div>
    `;

    const ritOpts = (DATA.rituais || []).map(r =>
      `<option value="${r.nome}">${r.nome} (${r.circulo}º • ${r.elemento})</option>`
    ).join("");

    const ritsAgenteHTML = (ag.rituais || []).map((nomeRit, idx) => {
      const rObj = (DATA.rituais || []).find(x => x.nome === nomeRit);
      return `
        <div class="card-box" style="padding:0.6rem;margin-bottom:0.45rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${nomeRit}</strong>
            <button type="button" class="btn-danger" data-rem-rit="${idx}">X</button>
          </div>
          ${rObj ? `<div class="muted">${rObj.circulo}º Círculo • ${rObj.elemento} • ${rObj.execucao} • ${rObj.alcance}</div>
          <p class="muted" style="margin-top:0.25rem;">${rObj.descricao}</p>` : ""}
        </div>
      `;
    }).join("") || `<p class="muted">Nenhum ritual vinculado.</p>`;

    const rituaisHTML = `
      <div style="display:flex;gap:0.4rem;margin-bottom:0.65rem;">
        <select id="f-rit-add" class="ctrl-input" style="flex:1;">${ritOpts}</select>
        <button type="button" class="btn-primary" id="f-btn-add-rit">+ Ritual</button>
      </div>
      ${ritsAgenteHTML}
    `;

    const equipOpts = (DATA.equipamentos || []).map((eq, idx) =>
      `<option value="${idx}">${eq.nome} [${eq.tipo} • Cat ${eq.categoria ?? 0} • ${eq.espacos ?? 1} esp${eq.dano ? ` • ${eq.dano}` : ""}]</option>`
    ).join("");

    const invAllHTML = (ag.inventario || []).map((item, idx) => `
      <div class="card-box" style="padding:0.55rem 0.7rem;margin-bottom:0.45rem;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
          <div>
            <strong>${item.nome}</strong> <span class="muted">(x${item.qtd || 1})</span>
            <div class="muted">${item.tipo || "Item"} • Cat ${item.categoria ?? 0} • ${item.espacos ?? 1} esp ${item.dano ? `• ${item.dano}` : ""}</div>
          </div>
          <button type="button" class="btn-danger" data-rem-item="${idx}">Remover</button>
        </div>
      </div>
    `).join("") || `<p class="muted">Inventário vazio.</p>`;

    const inventarioHTML = `
      <div class="muted" style="margin-bottom:0.45rem;">
        <strong>Carga:</strong> ${ref.cargaAtual} / ${ref.cargaRef} espaços (FOR x 5)
      </div>
      <div style="display:flex;gap:0.35rem;margin-bottom:0.45rem;flex-wrap:wrap;">
        <select id="f-eq-select" class="ctrl-input" style="flex:1;min-width:170px;">
          <option value="">-- Selecionar equipamento --</option>
          ${equipOpts}
        </select>
        <input type="number" id="f-eq-qtd" class="ctrl-input" style="width:58px;" min="1" value="1">
        <button type="button" class="btn-primary" id="f-btn-add-eq">+ Add</button>
      </div>
      <div style="display:flex;gap:0.35rem;margin-bottom:0.65rem;flex-wrap:wrap;">
        <input type="text" id="f-item-livre" class="ctrl-input" style="flex:1;min-width:130px;" placeholder="Item livre...">
        <input type="number" id="f-item-esp" class="ctrl-input" style="width:62px;" value="1" title="Espaços">
        <button type="button" class="btn-outline" id="f-btn-add-livre">+ Livre</button>
      </div>
      ${invAllHTML}
    `;

    const descricaoHTML = `
      <div style="display:flex;flex-direction:column;gap:0.25rem;">
        <label class="muted"><strong>Aparência, História & Notas</strong></label>
        <textarea id="tab-desc-txt" class="ctrl-input" rows="8" placeholder="Descreva seu agente, background ou observações da missão...">${ag.descricao || ""}</textarea>
      </div>
    `;

    return `
      <div class="right-tabs">
        <button type="button" class="r-tab-btn ${aba === "combate" ? "active" : ""}" data-rtab="combate">COMBATE</button>
        <button type="button" class="r-tab-btn ${aba === "habilidades" ? "active" : ""}" data-rtab="habilidades">HABILIDADES</button>
        <button type="button" class="r-tab-btn ${aba === "rituais" ? "active" : ""}" data-rtab="rituais">RITUAIS</button>
        <button type="button" class="r-tab-btn ${aba === "inventario" ? "active" : ""}" data-rtab="inventario">INVENTÁRIO</button>
        <button type="button" class="r-tab-btn ${aba === "descricao" ? "active" : ""}" data-rtab="descricao">DESCRIÇÃO</button>
      </div>

      <div class="right-panel ${aba === "combate" ? "active" : ""}">${combateHTML}</div>
      <div class="right-panel ${aba === "habilidades" ? "active" : ""}">${habilidadesHTML}</div>
      <div class="right-panel ${aba === "rituais" ? "active" : ""}">${rituaisHTML}</div>
      <div class="right-panel ${aba === "inventario" ? "active" : ""}">${inventarioHTML}</div>
      <div class="right-panel ${aba === "descricao" ? "active" : ""}">${descricaoHTML}</div>
    `;
  }

  function renderFichaCompleta() {
    const st = P.getState();
    const ag = st.agenteAtual;
    const DATA = st.DATA;
    const container = document.getElementById("ficha-app");
    if (!ag || !container) return;

    const ref = P.calcularReferencias(ag);

    const origOpts = (DATA.origens || []).map(o =>
      `<option value="${o.nome}" ${ag.origem === o.nome ? "selected" : ""}>${o.nome}</option>`
    ).join("");

    const clsOpts = Object.keys(DATA.classes || {}).map(c =>
      `<option value="${c}" ${ag.classe === c ? "selected" : ""}>${c}</option>`
    ).join("");

    const trilhas = (DATA.classes && DATA.classes[ag.classe]?.trilhas) || [];
    const trilOpts = trilhas.map(t =>
      `<option value="${t.nome}" ${ag.trilha === t.nome ? "selected" : ""}>${t.nome}</option>`
    ).join("");

    const skillsHTML = (DATA.pericias || []).map(p => {
      const grau = Number((ag.pericias && ag.pericias[p.nome]) || 0);
      const outros = Number((ag.outrosPericias && ag.outrosPericias[p.nome]) || 0);
      const total = P.totalPericia(ag, p);
      const dadosQtd = Math.max(1, Number(ag.atributos[p.atributo]) || 1);
      const treinada = grau > 0;

      return `
        <div class="skill-line ${treinada ? "trained" : ""}">
          <span class="skill-name">${p.nome}${p.treino ? "*" : ""}${p.carga ? "+" : ""} <span class="muted">(${p.atributo})</span></span>
          <span class="muted" style="font-family:var(--font-mono);font-size:0.72rem;">${dadosQtd}d</span>
          <span style="font-family:var(--font-mono);font-size:0.78rem;font-weight:700;">${total >= 0 ? "+" + total : total}</span>
          <select class="line-input sk-treino" data-skill="${p.nome}" style="padding:0.1rem;font-size:0.72rem;">
            <option value="0" ${grau === 0 ? "selected" : ""}>0</option>
            <option value="5" ${grau === 5 ? "selected" : ""}>5</option>
            <option value="10" ${grau === 10 ? "selected" : ""}>10</option>
            <option value="15" ${grau === 15 ? "selected" : ""}>15</option>
          </select>
          <input type="number" class="line-input skill-mini-input sk-outros" data-skill="${p.nome}" value="${outros}">
        </div>
      `;
    }).join("");

    const iniciais = (ag.nome || "AG").trim().split(/\s+/).map(s => s[0]).join("").slice(0, 2).toUpperCase();

    container.innerHTML = `
      ${P.guiaWizardBox(ref)}

      <div class="sheet-header-row">
        <div class="avatar-box">${iniciais || "AG"}</div>

        <div class="meta-grid">
          <div class="meta-field">
            <label for="f-nome">PERSONAGEM</label>
            <input type="text" id="f-nome" class="line-input" value="${ag.nome || ""}" placeholder="Nome do agente">
          </div>
          <div class="meta-field">
            <label for="f-jogador">JOGADOR</label>
            <input type="text" id="f-jogador" class="line-input" value="${ag.jogador || ""}" placeholder="Seu nome">
          </div>
          <div class="meta-field">
            <label for="f-origem">ORIGEM</label>
            <select id="f-origem" class="line-input">${origOpts}</select>
          </div>
          <div class="meta-field">
            <label for="f-classe">CLASSE</label>
            <select id="f-classe" class="line-input">${clsOpts}</select>
          </div>
        </div>

        <div class="meta-field" style="min-width:170px;">
          <label for="f-trilha" style="min-width:56px;">TRILHA</label>
          <select id="f-trilha" class="line-input">${trilOpts}</select>
        </div>

        <div class="tag">ORDO REALITAS</div>
      </div>

      <div class="three-col-sheet">

        <!-- COLUNA ESQUERDA -->
        <div>
          <div class="pentagon-wrap">
            ${P.pentagonoSVG(ag.atributos)}
            <div class="pentagon-center-txt">ATRIBUTOS</div>

            <div class="attr-pt pt-agi">
              <input type="number" id="attr-AGI" class="attr-circle" value="${ag.atributos.AGI ?? 1}">
              <span class="attr-name">AGI</span>
            </div>
            <div class="attr-pt pt-int">
              <input type="number" id="attr-INT" class="attr-circle" value="${ag.atributos.INT ?? 1}">
              <span class="attr-name">INT</span>
            </div>
            <div class="attr-pt pt-vig">
              <input type="number" id="attr-VIG" class="attr-circle" value="${ag.atributos.VIG ?? 1}">
              <span class="attr-name">VIG</span>
            </div>
            <div class="attr-pt pt-pre">
              <input type="number" id="attr-PRE" class="attr-circle" value="${ag.atributos.PRE ?? 1}">
              <span class="attr-name">PRE</span>
            </div>
            <div class="attr-pt pt-for">
              <input type="number" id="attr-FOR" class="attr-circle" value="${ag.atributos.FOR ?? 1}">
              <span class="attr-name">FOR</span>
            </div>
          </div>

          <div class="substats-row">
            <div class="mini-box">
              <label for="f-nex">NEX</label>
              <input type="number" id="f-nex" class="line-input" step="5" value="${ag.nex ?? 5}">
            </div>
            <div class="mini-box">
              <label for="f-pe-turno">PE/TURNO</label>
              <input type="number" id="f-pe-turno" class="line-input" value="${ag.peTurno ?? 1}">
            </div>
            <div class="mini-box">
              <label for="f-desloc">DESLOCAMENTO</label>
              <input type="text" id="f-desloc" class="line-input" value="${ag.deslocamento || "9m / 6q"}">
            </div>
          </div>

          <div class="bar-group">
            <div class="bar-label">
              <span>VIDA (PV)</span>
              <span>ref. ${ref.pvRef}</span>
            </div>
            <div class="status-strip strip-pv">
              <div style="display:flex;gap:0.2rem;">
                <button type="button" class="step-ctrl-btn" data-adj="pv:-5">&lt;&lt;</button>
                <button type="button" class="step-ctrl-btn" data-adj="pv:-1">&lt;</button>
              </div>
              <input type="number" id="f-pv" class="strip-num" value="${ag.pv}">
              <div style="display:flex;gap:0.2rem;">
                <button type="button" class="step-ctrl-btn" data-adj="pv:1">&gt;</button>
                <button type="button" class="step-ctrl-btn" data-adj="pv:5">&gt;&gt;</button>
              </div>
            </div>
          </div>

          <div class="bar-group">
            <div class="bar-label">
              <span>SANIDADE (SAN)</span>
              <span>ref. ${ref.sanRef}</span>
            </div>
            <div class="status-strip strip-san">
              <div style="display:flex;gap:0.2rem;">
                <button type="button" class="step-ctrl-btn" data-adj="san:-5">&lt;&lt;</button>
                <button type="button" class="step-ctrl-btn" data-adj="san:-1">&lt;</button>
              </div>
              <input type="number" id="f-san" class="strip-num" value="${ag.san}">
              <div style="display:flex;gap:0.2rem;">
                <button type="button" class="step-ctrl-btn" data-adj="san:1">&gt;</button>
                <button type="button" class="step-ctrl-btn" data-adj="san:5">&gt;&gt;</button>
              </div>
            </div>
          </div>

          <div class="bar-group">
            <div class="bar-label">
              <span>ESFORÇO (PE)</span>
              <span>ref. ${ref.peRef}</span>
            </div>
            <div class="status-strip strip-pe">
              <div style="display:flex;gap:0.2rem;">
                <button type="button" class="step-ctrl-btn" data-adj="pe:-5">&lt;&lt;</button>
                <button type="button" class="step-ctrl-btn" data-adj="pe:-1">&lt;</button>
              </div>
              <input type="number" id="f-pe" class="strip-num" value="${ag.pe}">
              <div style="display:flex;gap:0.2rem;">
                <button type="button" class="step-ctrl-btn" data-adj="pe:1">&gt;</button>
                <button type="button" class="step-ctrl-btn" data-adj="pe:5">&gt;&gt;</button>
              </div>
            </div>
          </div>

          <div class="defense-strip">
            <div class="shield-badge">${ref.defesaRef}</div>
            <div class="def-box">
              <span>EQUIP.</span>
              <input type="number" id="f-def-equip" class="line-input" value="${ag.defesaEquip || 0}">
            </div>
            <div class="def-box">
              <span>OUTROS</span>
              <input type="number" id="f-def-outros" class="line-input" value="${ag.defesaOutros || 0}">
            </div>
            <div class="def-box">
              <span>BLOQUEIO</span>
              <input type="number" id="f-bloqueio" class="line-input" value="${ag.bloqueio || 0}">
            </div>
            <div class="def-box">
              <span>ESQUIVA</span>
              <input type="number" id="f-esquiva" class="line-input" value="${ag.esquiva || 0}">
            </div>
          </div>

          <div class="meta-field" style="margin-bottom:0.45rem;">
            <label for="f-protecao" style="min-width:92px;">PROTEÇÃO</label>
            <input type="text" id="f-protecao" class="line-input" value="${ag.protecao || ""}">
          </div>
          <div class="meta-field" style="margin-bottom:0.45rem;">
            <label for="f-resist" style="min-width:92px;">RESISTÊNCIAS</label>
            <input type="text" id="f-resist" class="line-input" value="${ag.resistencias || ""}">
          </div>
          <div class="meta-field">
            <label style="min-width:92px;">PROFICIÊNCIAS</label>
            <span class="muted">${ref.cls?.proficiencias || "Armas simples"}</span>
          </div>
        </div>

        <!-- COLUNA CENTRAL: PERÍCIAS -->
        <div>
          <div class="skills-head">
            <span>PERÍCIA</span>
            <span>DADOS</span>
            <span>TOTAL</span>
            <span>TREINO</span>
            <span>OUTROS</span>
          </div>
          ${skillsHTML}
          <div class="muted" style="margin-top:0.4rem;font-size:0.7rem;">
            * Somente treinada • + Penalidade de carga
          </div>
        </div>

        <!-- COLUNA DIREITA: ABAS -->
        <div>
          ${renderAbaDireita(ag, ref)}
        </div>

      </div>
    `;

    ligarEventosFicha();
  }

  function ligarEventosFicha() {
    const st = P.getState();
    const ag = st.agenteAtual;
    const DATA = st.DATA;

    document.getElementById("wiz-prev")?.addEventListener("click", () => {
      lerInputsParaAgente();
      P.setEtapaWizard(Math.max(1, P.getState().etapaWizard - 1));
      sincronizarPillsWizard();
      renderFichaCompleta();
    });

    document.getElementById("wiz-next")?.addEventListener("click", () => {
      lerInputsParaAgente();
      P.setEtapaWizard(Math.min(4, P.getState().etapaWizard + 1));
      sincronizarPillsWizard();
      renderFichaCompleta();
    });

    document.getElementById("f-classe")?.addEventListener("change", () => {
      lerInputsParaAgente();
      const trilhas = (DATA.classes && DATA.classes[ag.classe]?.trilhas) || [];
      ag.trilha = trilhas[0]?.nome || "";
      renderFichaCompleta();
    });

    ["f-origem", "f-trilha", "f-nex", "f-def-equip", "f-def-outros",
     "attr-AGI", "attr-FOR", "attr-INT", "attr-PRE", "attr-VIG"].forEach(id => {
      document.getElementById(id)?.addEventListener("change", () => {
        lerInputsParaAgente();
        renderFichaCompleta();
      });
    });

    document.querySelectorAll(".sk-treino, .sk-outros").forEach(ctrl => {
      ctrl.addEventListener("change", () => {
        lerInputsParaAgente();
        renderFichaCompleta();
      });
    });

    document.querySelectorAll("[data-adj]").forEach(btn => {
      btn.addEventListener("click", () => {
        lerInputsParaAgente();
        const [campo, deltaStr] = btn.dataset.adj.split(":");
        ag[campo] = (Number(ag[campo]) || 0) + Number(deltaStr);
        renderFichaCompleta();
      });
    });

    document.querySelectorAll("[data-rtab]").forEach(btn => {
      btn.addEventListener("click", () => {
        lerInputsParaAgente();
        P.setAbaDireita(btn.dataset.rtab);
        renderFichaCompleta();
      });
    });

    document.getElementById("f-btn-add-eq")?.addEventListener("click", () => {
      lerInputsParaAgente();
      const idxStr = document.getElementById("f-eq-select")?.value;
      if (idxStr === "" || idxStr === undefined) return;
      const base = (DATA.equipamentos || [])[Number(idxStr)];
      if (!base) return;
      const qtd = Math.max(1, Number(document.getElementById("f-eq-qtd")?.value) || 1);
      ag.inventario.push({
        nome: base.nome,
        tipo: base.tipo || "Item",
        categoria: base.categoria ?? 0,
        espacos: base.espacos ?? 1,
        dano: base.dano || "",
        critico: base.critico || "",
        alcance: base.alcance || "",
        qtd
      });
      renderFichaCompleta();
    });

    document.getElementById("f-btn-add-livre")?.addEventListener("click", () => {
      lerInputsParaAgente();
      const nome = (document.getElementById("f-item-livre")?.value || "").trim();
      if (!nome) return;
      const espacos = Number(document.getElementById("f-item-esp")?.value) || 0;
      ag.inventario.push({ nome, tipo: "Item", categoria: 0, espacos, qtd: 1 });
      renderFichaCompleta();
    });

    document.querySelectorAll("[data-rem-item]").forEach(btn => {
      btn.addEventListener("click", () => {
        lerInputsParaAgente();
        ag.inventario.splice(Number(btn.dataset.remItem), 1);
        renderFichaCompleta();
      });
    });

    document.getElementById("f-btn-add-rit")?.addEventListener("click", () => {
      lerInputsParaAgente();
      const rNome = document.getElementById("f-rit-add")?.value;
      if (rNome && !ag.rituais.includes(rNome)) ag.rituais.push(rNome);
      renderFichaCompleta();
    });

    document.querySelectorAll("[data-rem-rit]").forEach(btn => {
      btn.addEventListener("click", () => {
        lerInputsParaAgente();
        ag.rituais.splice(Number(btn.dataset.remRit), 1);
        renderFichaCompleta();
      });
    });
  }

  function sincronizarPillsWizard() {
    const etapa = P.getState().etapaWizard;
    document.querySelectorAll(".pill-btn").forEach(b => {
      b.classList.toggle("active", Number(b.dataset.step) === etapa);
    });
  }

  function abrirFicha(existente) {
    const ag = existente ? JSON.parse(JSON.stringify(existente)) : P.criarAgenteNovo();
    if (!existente) {
      const ref = P.calcularReferencias(ag);
      ag.pv = ref.pvRef;
      ag.pe = ref.peRef;
      ag.san = ref.sanRef;
    }
    P.setAgenteAtual(ag);
    P.setEtapaWizard(1);
    P.setWizardAberto(true);
    P.setAbaDireita("combate");
    sincronizarPillsWizard();
    irParaView("ficha");
    renderFichaCompleta();
  }

  function salvarFichaAtual() {
    lerInputsParaAgente();
    const st = P.getState();
    const ag = st.agenteAtual;
    if (!ag) return;

    const lista = [...st.agentes];
    const idx = lista.findIndex(x => x.id === ag.id);
    if (idx >= 0) lista[idx] = ag;
    else lista.push(ag);

    P.setAgentes(lista);
    P.saveStore(st.KEY_AGENTES, lista);
    irParaView("agentes");
  }

  // LISTAGENS (AGENTES, CAMPANHAS, RITUAIS, AMEAÇAS)
  function renderAgentesLista() {
    const st = P.getState();
    const box = document.getElementById("lista-agentes");
    const busca = (document.getElementById("search-agente")?.value || "").toLowerCase().trim();

    const lista = st.agentes.filter(a => {
      if (!busca) return true;
      return (a.nome || "").toLowerCase().includes(busca) ||
             (a.classe || "").toLowerCase().includes(busca) ||
             (a.origem || "").toLowerCase().includes(busca);
    });

    if (lista.length === 0) {
      box.innerHTML = `
        <div class="card-box" style="grid-column:1/-1;text-align:center;padding:2rem;">
          <p class="muted">${st.agentes.length === 0 ? "Nenhum agente salvo ainda." : "Nenhum agente encontrado."}</p>
          <div style="margin-top:0.75rem;">
            <button type="button" class="btn-primary" id="btn-empty-create">+ Novo Agente</button>
          </div>
        </div>
      `;
      document.getElementById("btn-empty-create")?.addEventListener("click", () => abrirFicha(null));
      return;
    }

    box.innerHTML = lista.map(a => {
      const ref = P.calcularReferencias(a);
      return `
        <article class="card-box">
          <div>
            <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
              <div>
                <h3 class="card-title">${a.nome || "Agente Sem Nome"}</h3>
                <div class="muted">${a.origem || "—"} • ${a.classe || "—"} ${a.trilha ? `(${a.trilha})` : ""}</div>
              </div>
              <span class="tag">NEX ${a.nex ?? 5}%</span>
            </div>
            <div class="muted" style="margin-top:0.5rem;font-family:var(--font-mono);font-size:0.74rem;">
              PV ${a.pv} • SAN ${a.san} • PE ${a.pe} • DEF ${ref.defesaRef}
            </div>
          </div>
          <div class="card-footer">
            <button type="button" class="btn-primary" data-open-ag="${a.id}">Abrir</button>
            <button type="button" class="btn-outline" data-exp-ag="${a.id}">JSON</button>
            <button type="button" class="btn-danger" data-del-ag="${a.id}">Excluir</button>
          </div>
        </article>
      `;
    }).join("");

    box.querySelectorAll("[data-open-ag]").forEach(b => {
      b.addEventListener("click", () => {
        const achado = P.getState().agentes.find(x => x.id === b.dataset.openAg);
        if (achado) abrirFicha(achado);
      });
    });

    box.querySelectorAll("[data-del-ag]").forEach(b => {
      b.addEventListener("click", () => {
        const s = P.getState();
        const nova = s.agentes.filter(x => x.id !== b.dataset.delAg);
        P.setAgentes(nova);
        P.saveStore(s.KEY_AGENTES, nova);
        renderAgentesLista();
      });
    });

    box.querySelectorAll("[data-exp-ag]").forEach(b => {
      b.addEventListener("click", () => {
        const achado = P.getState().agentes.find(x => x.id === b.dataset.expAg);
        if (!achado) return;
        const blob = new Blob([JSON.stringify(achado, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${(achado.nome || "agente").toLowerCase().replace(/\s+/g, "_")}.json`;
        link.click();
        URL.revokeObjectURL(url);
      });
    });
  }

  function renderRituaisLista() {
    const DATA = P.getState().DATA;
    const box = document.getElementById("lista-rituais");
    const busca = (document.getElementById("search-ritual")?.value || "").toLowerCase().trim();
    const circ = document.getElementById("filter-circulo")?.value || "todos";
    const elem = document.getElementById("filter-elemento")?.value || "todos";

    const lista = (DATA.rituais || []).filter(r => {
      const okB = !busca || r.nome.toLowerCase().includes(busca) || r.descricao.toLowerCase().includes(busca);
      const okC = circ === "todos" || String(r.circulo) === circ;
      const okE = elem === "todos" || r.elemento === elem;
      return okB && okC && okE;
    });

    box.innerHTML = lista.length ? lista.map(r => `
      <article class="card-box">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
            <div>
              <h3 class="card-title">${r.nome}</h3>
              <div class="muted">${r.circulo}º Círculo • ${r.execucao} • ${r.alcance}</div>
            </div>
            <span class="tag">${r.elemento}</span>
          </div>
          <p class="muted" style="margin-top:0.5rem;color:var(--ink-main);">${r.descricao}</p>
          ${r.discente ? `<p class="muted" style="margin-top:0.3rem;"><strong>Discente:</strong> ${r.discente}</p>` : ""}
          ${r.verdadeiro ? `<p class="muted" style="margin-top:0.2rem;"><strong>Verdadeiro:</strong> ${r.verdadeiro}</p>` : ""}
        </div>
      </article>
    `).join("") : `<div class="card-box" style="grid-column:1/-1;"><p class="muted">Nenhum ritual encontrado.</p></div>`;
  }

  function renderAmeacasLista() {
    const DATA = P.getState().DATA;
    const box = document.getElementById("lista-ameacas");
    const busca = (document.getElementById("search-ameaca")?.value || "").toLowerCase().trim();

    const lista = (DATA.ameacas || []).filter(a => {
      if (!busca) return true;
      return a.nome.toLowerCase().includes(busca) ||
             a.elemento.toLowerCase().includes(busca) ||
             String(a.vd).includes(busca);
    });

    box.innerHTML = lista.map(a => `
      <article class="card-box">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:0.5rem;">
            <div>
              <h3 class="card-title">${a.nome}</h3>
              <div class="muted">${a.tamanho} • PV ${a.pv} • DEF ${a.defesa} • ${a.deslocamento}</div>
            </div>
            <span class="tag">VD ${a.vd} • ${a.elemento}</span>
          </div>
          <p class="muted" style="margin-top:0.5rem;color:var(--ink-main);">${a.descricao}</p>
          <p class="muted" style="margin-top:0.3rem;"><strong>Ataques:</strong> ${a.ataques}</p>
        </div>
      </article>
    `).join("");
  }

  function renderCampanhasLista() {
    const st = P.getState();
    const box = document.getElementById("lista-campanhas");

    if (!st.campanhas.length) {
      box.innerHTML = `
        <div class="card-box" style="grid-column:1/-1;text-align:center;padding:2rem;">
          <p class="muted">Nenhuma campanha registrada ainda.</p>
        </div>
      `;
      return;
    }

    box.innerHTML = st.campanhas.map((c, i) => `
      <article class="card-box">
        <div>
          <div style="display:flex;justify-content:space-between;align-items:flex-start;">
            <div>
              <h3 class="card-title">${c.titulo}</h3>
              <div class="muted">${c.cena || "Investigação"}</div>
            </div>
            <span class="tag">${c.status || "Ativa"}</span>
          </div>
        </div>
        <div class="card-footer">
          <button type="button" class="btn-danger" data-del-c="${i}">Excluir</button>
        </div>
      </article>
    `).join("");

    box.querySelectorAll("[data-del-c]").forEach(b => {
      b.addEventListener("click", () => {
        const s = P.getState();
        const nova = s.campanhas.filter((_, idx) => idx !== Number(b.dataset.delC));
        P.setCampanhas(nova);
        P.saveStore(s.KEY_CAMPANHAS, nova);
        renderCampanhasLista();
      });
    });
  }

  function criarCampanhaRapida() {
    const titulo = prompt("Nome da Campanha / Operação:");
    if (!titulo || !titulo.trim()) return;
    const s = P.getState();
    const nova = [...s.campanhas, { titulo: titulo.trim(), cena: "Investigação", status: "Ativa" }];
    P.setCampanhas(nova);
    P.saveStore(s.KEY_CAMPANHAS, nova);
    renderCampanhasLista();
  }

  function irParaView(viewId) {
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("active"));

    document.getElementById("view-" + viewId)?.classList.add("active");
    document.querySelector(`.nav-btn[data-view="${viewId}"]`)?.classList.add("active");

    if (viewId === "agentes") renderAgentesLista();
    if (viewId === "campanhas") renderCampanhasLista();
    if (viewId === "rituais") renderRituaisLista();
    if (viewId === "ameacas") renderAmeacasLista();
  }

  // EVENTOS GLOBAIS
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => irParaView(btn.dataset.view));
  });

  document.getElementById("btn-novo-agente")?.addEventListener("click", () => abrirFicha(null));
  document.getElementById("btn-voltar-biblioteca")?.addEventListener("click", () => irParaView("agentes"));
  document.getElementById("btn-salvar-ficha")?.addEventListener("click", salvarFichaAtual);
  document.getElementById("btn-nova-campanha")?.addEventListener("click", criarCampanhaRapida);

  document.getElementById("btn-toggle-wizard")?.addEventListener("click", () => {
    lerInputsParaAgente();
    P.setWizardAberto(!P.getState().wizardAberto);
    renderFichaCompleta();
  });

  document.querySelectorAll(".pill-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      lerInputsParaAgente();
      P.setWizardAberto(true);
      P.setEtapaWizard(Number(btn.dataset.step));
      sincronizarPillsWizard();
      renderFichaCompleta();
    });
  });

  document.getElementById("search-agente")?.addEventListener("input", renderAgentesLista);
  document.getElementById("search-ritual")?.addEventListener("input", renderRituaisLista);
  document.getElementById("filter-circulo")?.addEventListener("change", renderRituaisLista);
  document.getElementById("filter-elemento")?.addEventListener("change", renderRituaisLista);
  document.getElementById("search-ameaca")?.addEventListener("input", renderAmeacasLista);

  document.getElementById("btn-importar")?.addEventListener("click", () => {
    const inp = document.createElement("input");
    inp.type = "file";
    inp.accept = "application/json";
    inp.addEventListener("change", e => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const obj = JSON.parse(reader.result);
          if (obj && typeof obj === "object") {
            obj.id = "ag_" + Date.now();
            const s = P.getState();
            const nova = [...s.agentes, obj];
            P.setAgentes(nova);
            P.saveStore(s.KEY_AGENTES, nova);
            renderAgentesLista();
          }
        } catch (err) {
          alert("Arquivo JSON inválido.");
        }
      };
      reader.readAsText(file);
    });
    inp.click();
  });

  renderAgentesLista();
})();
