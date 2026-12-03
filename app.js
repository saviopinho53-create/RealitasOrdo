/* ==========================================================================
   ORDO REALITAS // PRONTUÁRIO — LÓGICA, ENTREVISTA DE RECRUTAMENTO & FICHA
   ========================================================================== */

(function () {
  const DATA = window.ORDEM_DATA || {};
  const KEY_AGENTS = "ordo_prontuario_agentes_v1";
  const KEY_OPS = "ordo_prontuario_ops_v1";

  function loadJson(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function saveJson(key, val) {
    localStorage.setItem(key, JSON.stringify(val));
  }

  let agentes = loadJson(KEY_AGENTS, []);
  let operacoes = loadJson(KEY_OPS, []);
  let atual = null;
  let etapa = 1;
  let abaAnexo = "combate";

  const ETAPAS = [
    { n: 1, tag: "IDENTIDADE & NEX", titulo: "Quem está sendo recrutado?" },
    { n: 2, tag: "ORIGEM CIVIL", titulo: "Qual é o passado do agente?" },
    { n: 3, tag: "CLASSE & TRILHA", titulo: "Qual função ele assume na Ordem?" },
    { n: 4, tag: "ATRIBUTOS & SINAIS", titulo: "Pentágono e medidores iniciais" },
    { n: 5, tag: "PERÍCIAS, CARGA & RITUAIS", titulo: "Especialidades e equipamento" }
  ];

  function novoAgente() {
    const pericias = {};
    const outros = {};
    (DATA.pericias || []).forEach(p => {
      pericias[p.nome] = 0;
      outros[p.nome] = 0;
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
      atributos: { AGI: 1, FOR: 1, INT: 1, PRE: 1, VIG: 1 },
      pv: 21,
      pe: 3,
      san: 12,
      defEquip: 0,
      defOutros: 0,
      bloqueio: 0,
      esquiva: 0,
      protecao: "",
      resistencias: "",
      pericias,
      outros,
      inventario: [],
      rituais: [],
      poderesNotas: "",
      notas: ""
    };
  }

  function referencias(ag) {
    const cls = (DATA.classes && DATA.classes[ag.classe]) || {
      pvInicial: 12, pvNivel: 2, peInicial: 2, peNivel: 2, sanInicial: 12, sanNivel: 3
    };
    const orig = (DATA.origens || []).find(o => o.nome === ag.origem);
    const tril = (cls.trilhas || []).find(t => t.nome === ag.trilha);

    const nex = Math.max(0, Number(ag.nex) || 0);
    const extras = nex >= 5 ? Math.floor((nex - 5) / 5) : 0;

    const agi = Number(ag.atributos.AGI) || 0;
    const forca = Number(ag.atributos.FOR) || 0;
    const pre = Number(ag.atributos.PRE) || 0;
    const vig = Number(ag.atributos.VIG) || 0;

    let pvRef = cls.pvInicial + vig + (extras * (cls.pvNivel + vig));
    let peRef = cls.peInicial + pre + (extras * (cls.peNivel + pre));
    let sanRef = cls.sanInicial + (extras * cls.sanNivel);

    const p5 = Math.floor(nex / 5);
    if (ag.origem === "Desgarrado") pvRef += p5;
    if (ag.origem === "Vítima") sanRef += p5;
    if (ag.origem === "Cultista Arrependido") sanRef = Math.floor(sanRef / 2);
    if (ag.origem === "Universitário") peRef += 1 + Math.floor((nex + 5) / 10);

    const cargaRef = Math.max(2, forca * 5);
    const cargaAtual = (ag.inventario || []).reduce((s, i) => s + ((Number(i.espacos) || 0) * (Number(i.qtd) || 1)), 0);
    const defRef = 10 + agi + (Number(ag.defEquip) || 0) + (Number(ag.defOutros) || 0) + (ag.origem === "Policial" ? 2 : 0);

    return { pvRef, peRef, sanRef, cargaRef, cargaAtual, defRef, cls, orig, tril };
  }

  function totalSkill(ag, p) {
    return (Number(ag.atributos[p.atributo]) || 0) +
           (Number((ag.pericias && ag.pericias[p.nome]) || 0)) +
           (Number((ag.outros && ag.outros[p.nome]) || 0));
  }

  function salvarAtual() {
    if (!atual) return;
    const idx = agentes.findIndex(x => x.id === atual.id);
    if (idx >= 0) agentes[idx] = atual;
    else agentes.push(atual);
    saveJson(KEY_AGENTS, agentes);
  }

  function pentagonoSVG(ag) {
    const cx = 128;
    const cy = 128;
    const pts = [
      { attr: "AGI", x: 128, y: 34 },
      { attr: "INT", x: 222, y: 102 },
      { attr: "VIG", x: 186, y: 212 },
      { attr: "PRE", x: 70, y: 212 },
      { attr: "FOR", x: 34, y: 102 }
    ];

    const polyOut = pts.map(p => `${p.x},${p.y}`).join(" ");
    const polyMid = pts.map(p => `${(cx + (p.x - cx) * 0.5).toFixed(1)},${(cy + (p.y - cy) * 0.5).toFixed(1)}`).join(" ");
    const spokes = pts.map(p => `<line x1="${cx}" y1="${cy}" x2="${p.x}" y2="${p.y}" stroke="#9d998e" stroke-width="1" />`).join("");
    const polyVal = pts.map(p => {
      const ratio = Math.min(1.15, Math.max(0, Number(ag.atributos[p.attr]) || 0) / 5);
      return `${(cx + (p.x - cx) * ratio).toFixed(1)},${(cy + (p.y - cy) * ratio).toFixed(1)}`;
    }).join(" ");

    return `
      <svg viewBox="0 0 256 256" aria-hidden="true">
        <polygon points="${polyOut}" fill="rgba(23,23,23,0.03)" stroke="#171717" stroke-width="1.6" />
        <polygon points="${polyMid}" fill="none" stroke="#b9b4a6" stroke-width="1" stroke-dasharray="2,2" />
        ${spokes}
        <polygon points="${polyVal}" fill="rgba(143,29,29,0.14)" stroke="#8f1d1d" stroke-width="1.6" />
      </svg>
      <div class="pentagon-mid-lbl">ATRIBUTOS</div>
      <div class="p-node n-agi"><input type="number" value="${ag.attributes.AGI ?? 1}" onchange="App.setAttr('AGI', Number(this.value) || 0)"><span>AGI</span></div>
      <div class="p-node n-int"><input type="number" value="${ag.attributes.INT ?? 1}" onchange="App.setAttr('INT', Number(this.value) || 0)"><span>INT</span></div>
      <div class="p-node n-vig"><input type="number" value="${ag.attributes.VIG ?? 1}" onchange="App.setAttr('VIG', Number(this.value) || 0)"><span>VIG</span></div>
      <div class="p-node n-pre"><input type="number" value="${ag.attributes.PRE ?? 1}" onchange="App.setAttr('PRE', Number(this.value) || 0)"><span>PRE</span></div>
      <div class="p-node n-for"><input type="number" value="${ag.attributes.FOR ?? 1}" onchange="App.setAttr('FOR', Number(this.value) || 0)"><span>FOR</span></div>
    `;
  }

  // ENTREVISTA DE RECRUTAMENTO (WIZARD)
  function renderEntrevista() {
    if (!atual) atual = novoAgente();
    const ref = referencias(atual);
    const info = ETAPAS[etapa - 1];

    document.getElementById("wiz-kicker").textContent = `ENTREVISTA DE ADMISSÃO • ${info.tag} (${etapa}/5)`;
    document.getElementById("wiz-title").textContent = info.titulo;

    document.getElementById("wiz-dots").innerHTML = ETAPAS.map(e => {
      const c = e.n === etapa ? "active" : (e.n < etapa ? "done" : "");
      return `<button type="button" class="wiz-dot ${c}" onclick="App.wizGo(${e.n})">${e.n}</button>`;
    }).join("");

    document.getElementById("wiz-back").style.visibility = etapa > 1 ? "visible" : "hidden";
    document.getElementById("wiz-forward").textContent = etapa < 5 ? "Prosseguir →" : "Emitir Prontuário ✓";

    const stage = document.getElementById("wiz-stage");

    if (etapa === 1) {
      stage.innerHTML = `
        <div class="rec-row" style="gap:1.4rem;">
          <div class="rec-cell grow">
            <span class="rec-lbl">NOME DO AGENTE</span>
            <input type="text" class="paper-type-input big" value="${atual.nome || ""}" placeholder="Digite o nome..." oninput="App.setField('nome', this.value)">
          </div>
          <div class="rec-cell">
            <span class="rec-lbl">JOGADOR</span>
            <input type="text" class="paper-type-input" value="${atual.jogador || ""}" placeholder="Seu nome" oninput="App.setField('jogador', this.value)">
          </div>
          <div class="rec-cell" style="min-width:110px;">
            <span class="rec-lbl">NEX INICIAL (%)</span>
            <input type="number" step="5" class="paper-type-input" value="${atual.nex ?? 5}" onchange="App.setField('nex', Number(this.value) || 0); App.renderEntrevista();">
          </div>
        </div>
      `;
    } else if (etapa === 2) {
      const cards = (DATA.origens || []).map(o => `
        <button type="button" class="choice-tile ${atual.origem === o.nome ? "selected" : ""}" onclick="App.setField('origem', '${o.nome.replace(/'/g, "\\'")}'); App.renderEntrevista();">
          <strong>${o.nome}</strong>
          <small>${o.fonte} • ${o.pericias.join(", ")}</small>
        </button>
      `).join("");

      stage.innerHTML = `
        <p class="typewriter-kicker" style="margin-bottom:0.5rem;">PODER ATIVO: ${ref.orig?.poder?.nome || ""} — ${ref.orig?.poder?.descricao || ""}</p>
        <div class="choice-grid">${cards}</div>
      `;
    } else if (etapa === 3) {
      const clsBtns = Object.keys(DATA.classes || {}).map(c => `
        <button type="button" class="choice-tile ${atual.classe === c ? "selected" : ""}" onclick="App.changeClasse('${c}'); App.renderEntrevista();">
          <strong>${c}</strong>
          <small>PV ${DATA.classes[c].pvInicial} • SAN ${DATA.classes[c].sanInicial} • PE ${DATA.classes[c].peInicial}</small>
        </button>
      `).join("");

      const trilhas = (DATA.classes && DATA.classes[atual.classe]?.trilhas) || [];
      const trBtns = trilhas.map(t => `
        <button type="button" class="choice-tile ${atual.trilha === t.nome ? "selected" : ""}" onclick="App.setField('trilha', '${t.nome.replace(/'/g, "\\'")}'); App.renderEntrevista();">
          <strong>${t.nome}</strong>
          <small>${t.fonte} • ${t.descricao}</small>
        </button>
      `).join("");

      stage.innerHTML = `
        <span class="rec-lbl">CLASSE</span>
        <div class="choice-grid" style="margin-bottom:1.1rem;">${clsBtns}</div>
        <span class="rec-lbl">TRILHA (${atual.classe})</span>
        <div class="choice-grid">${trBtns}</div>
      `;
    } else if (etapa === 4) {
      stage.innerHTML = `
        <div class="record-3col" style="grid-template-columns:280px 1fr;">
          <div class="diagram-box" style="margin:0;"><div class="pentagon-canvas">${pentagonoSVG(atual)}</div></div>
          <div>
            <p class="typewriter-kicker" style="margin-bottom:0.65rem;">MEDIDORES SEM TETO MÁXIMO RÍGIDO (REFERÊNCIAS AO LADO)</p>
            <div class="vital-track pv">
              <div class="vt-head"><span>VIDA</span><em>ref. ${ref.pvRef}</em></div>
              <div class="vt-ctrl"><input type="number" value="${atual.pv}" onchange="App.setField('pv', Number(this.value) || 0)"><button type="button" onclick="App.setField('pv', ${ref.pvRef}); App.renderEntrevista();">Aplicar ref.</button></div>
            </div>
            <div class="vital-track san">
              <div class="vt-head"><span>SANIDADE</span><em>ref. ${ref.sanRef}</em></div>
              <div class="vt-ctrl"><input type="number" value="${atual.san}" onchange="App.setField('san', Number(this.value) || 0)"><button type="button" onclick="App.setField('san', ${ref.sanRef}); App.renderEntrevista();">Aplicar ref.</button></div>
            </div>
            <div class="vital-track pe">
              <div class="vt-head"><span>ESFORÇO</span><em>ref. ${ref.peRef}</em></div>
              <div class="vt-ctrl"><input type="number" value="${atual.pe}" onchange="App.setField('pe', Number(this.value) || 0)"><button type="button" onclick="App.setField('pe', ${ref.peRef}); App.renderEntrevista();">Aplicar ref.</button></div>
            </div>
          </div>
        </div>
      `;
    } else if (etapa === 5) {
      const eqOpts = (DATA.equipamentos || []).map((eq, i) => `<option value="${i}">${eq.nome} (${eq.tipo} • ${eq.espacos ?? 1} esp)</option>`).join("");
      const ritOpts = (DATA.rituais || []).map(r => `<option value="${r.nome}">${r.nome} (${r.circulo}º • ${r.elemento})</option>`).join("");

      stage.innerHTML = `
        <div class="dossier-list-grid" style="grid-template-columns:1fr 1fr;">
          <div class="index-card">
            <div>
              <h3>Equipamento (${ref.cargaAtual}/${ref.cargaRef} esp.)</h3>
              <div style="display:flex;gap:0.4rem;margin:0.5rem 0;">
                <select id="w-eq" class="paper-select box" style="flex:1;">${eqOpts}</select>
                <button type="button" class="ink-btn sm" onclick="App.addEq(document.getElementById('w-eq').value, 1); App.renderEntrevista();">+ Add</button>
              </div>
              ${(atual.inventario || []).map((it, idx) => `<div style="display:flex;justify-content:space-between;font-size:0.82rem;padding:0.2rem 0;border-bottom:1px solid var(--border-rule);"><span>${it.nome}</span><button type="button" class="ink-btn danger sm" onclick="App.rmEq(${idx}); App.renderEntrevista();">x</button></div>`).join("") || `<p class="micro-footnote">Sem itens.</p>`}
            </div>
          </div>
          <div class="index-card">
            <div>
              <h3>Rituais</h3>
              <div style="display:flex;gap:0.4rem;margin:0.5rem 0;">
                <select id="w-rit" class="paper-select box" style="flex:1;">${ritOpts}</select>
                <button type="button" class="ink-btn sm" onclick="App.addRit(document.getElementById('w-rit').value); App.renderEntrevista();">+ Add</button>
              </div>
              ${(atual.rituais || []).map((rn, idx) => `<div style="display:flex;justify-content:space-between;font-size:0.82rem;padding:0.2rem 0;border-bottom:1px solid var(--border-rule);"><span>${rn}</span><button type="button" class="ink-btn danger sm" onclick="App.rmRit(${idx}); App.renderEntrevista();">x</button></div>`).join("") || `<p class="micro-footnote">Sem rituais.</p>`}
            </div>
          </div>
        </div>
      `;
    }
  }

  // PRONTUÁRIO (FICHA 3 COLUNAS)
  function renderSkills() {
    if (!atual) return;
    const q = (document.getElementById("p-skill-filter")?.value || "").toLowerCase().trim();
    const list = (DATA.pericias || []).filter(p => !q || p.nome.toLowerCase().includes(q));

    document.getElementById("p-skills-table").innerHTML = list.map(p => {
      const tr = Number((atual.pericias && atual.pericias[p.nome]) || 0);
      const ot = Number((atual.outros && atual.outros[p.nome]) || 0);
      const tot = totalSkill(atual, p);
      const d = Math.max(1, Number(atual.atributos[p.atributo]) || 1);
      return `
        <div class="sk-line ${tr > 0 ? "trained" : ""}">
          <span class="sk-title">${p.nome}${p.treino ? "*" : ""}${p.carga ? "+" : ""} <small style="color:var(--ink-soft);">(${p.atributo})</small></span>
          <span style="font-family:var(--font-mono);font-size:0.7rem;text-align:center;">${d}d</span>
          <strong style="font-family:var(--font-mono);font-size:0.76rem;text-align:center;">${tot >= 0 ? "+" + tot : tot}</strong>
          <select onchange="App.setSkillTrain('${p.nome}', Number(this.value) || 0)">
            <option value="0" ${tr === 0 ? "selected" : ""}>+0</option>
            <option value="5" ${tr === 5 ? "selected" : ""}>+5</option>
            <option value="10" ${tr === 10 ? "selected" : ""}>+10</option>
            <option value="15" ${tr === 15 ? "selected" : ""}>+15</option>
          </select>
          <input type="number" value="${ot}" onchange="App.setSkillOther('${p.nome}', Number(this.value) || 0)">
        </div>
      `;
    }).join("");
  }

  function renderAnexos(ref) {
    const armas = (atual.inventario || []).filter(i => (i.tipo || "").toLowerCase().includes("arma"));
    document.getElementById("annex-combate").innerHTML = armas.length
      ? armas.map(w => `<div class="index-card" style="margin-bottom:0.55rem;padding:0.7rem;"><strong>${w.nome}</strong><span class="micro-footnote">Dano ${w.dano || "—"} • Crít. ${w.critico || "x2"} • ${w.alcance || "Adjacente"}</span></div>`).join("")
      : `<p class="micro-footnote">Nenhuma arma registrada na carga.</p>`;

    document.getElementById("annex-poderes").innerHTML = `
      <div class="index-card" style="margin-bottom:0.65rem;padding:0.75rem;">
        <strong>Origem — ${atual.origem}</strong>
        <p class="micro-footnote" style="margin-top:0.2rem;">${ref.orig?.poder?.nome || ""}: ${ref.orig?.poder?.descricao || ""}</p>
      </div>
      <div class="index-card" style="margin-bottom:0.65rem;padding:0.75rem;">
        <strong>Classe — ${atual.classe}${atual.trilha ? " / " + atual.trilha : ""}</strong>
        <p class="micro-footnote" style="margin-top:0.2rem;">${ref.cls?.habilidadeBase?.descricao || ""}</p>
      </div>
      <textarea class="paper-textarea" rows="5" placeholder="Poderes extras..." onchange="App.setField('poderesNotas', this.value)">${atual.poderesNotas || ""}</textarea>
    `;

    const ritOpts = (DATA.rituais || []).map(r => `<option value="${r.nome}">${r.nome} (${r.circulo}º • ${r.elemento})</option>`).join("");
    document.getElementById("annex-rituais").innerHTML = `
      <div style="display:flex;gap:0.35rem;margin-bottom:0.65rem;">
        <select id="p-rit-sel" class="paper-select box" style="flex:1;">${ritOpts}</select>
        <button type="button" class="ink-btn sm" onclick="App.addRit(document.getElementById('p-rit-sel').value)">+ Add</button>
      </div>
      ${(atual.rituais || []).map((rn, idx) => {
        const r = (DATA.rituais || []).find(x => x.nome === rn);
        return `<div class="index-card" style="margin-bottom:0.5rem;padding:0.65rem;"><div class="index-card-head"><strong>${rn}</strong><button type="button" class="ink-btn danger sm" onclick="App.rmRit(${idx})">x</button></div>${r ? `<p class="micro-footnote">${r.circulo}º • ${r.elemento} • ${r.descricao}</p>` : ""}</div>`;
      }).join("") || `<p class="micro-footnote">Nenhum ritual vinculado.</p>`}
    `;

    const eqOpts = (DATA.equipamentos || []).map((eq, i) => `<option value="${i}">${eq.nome} (${eq.tipo} • ${eq.espacos ?? 1} esp)</option>`).join("");
    document.getElementById("annex-carga").innerHTML = `
      <p class="micro-footnote" style="margin-bottom:0.45rem;">CARGA: ${ref.cargaAtual} / ${ref.cargaRef} ESPAÇOS</p>
      <div style="display:flex;gap:0.35rem;margin-bottom:0.65rem;">
        <select id="p-eq-sel" class="paper-select box" style="flex:1;">${eqOpts}</select>
        <button type="button" class="ink-btn sm" onclick="App.addEq(document.getElementById('p-eq-sel').value, 1)">+ Add</button>
      </div>
      ${(atual.inventario || []).map((it, idx) => `<div class="index-card" style="margin-bottom:0.45rem;padding:0.55rem 0.7rem;"><div class="index-card-head"><span><strong>${it.nome}</strong> <small class="micro-footnote">(${it.espacos ?? 1} esp)</small></span><button type="button" class="ink-btn danger sm" onclick="App.rmEq(${idx})">x</button></div></div>`).join("") || `<p class="micro-footnote">Carga vazia.</p>`}
    `;

    document.getElementById("annex-notas").innerHTML = `
      <textarea class="paper-textarea" rows="10" placeholder="Relatos, aparência e observações..." onchange="App.setField('notas', this.value)">${atual.notas || ""}</textarea>
    `;
  }

  function renderProntuario() {
    const emptyEl = document.getElementById("prontuario-empty");
    const contentEl = document.getElementById("prontuario-content");
    if (!atual) {
      emptyEl.style.display = "block";
      contentEl.style.display = "none";
      return;
    }
    emptyEl.style.display = "none";
    contentEl.style.display = "block";

    const ref = referencias(atual);
    const mono = (atual.nome || "OR").trim().split(/\s+/).map(s => s[0]).join("").slice(0, 2).toUpperCase();
    document.getElementById("rec-monogram").textContent = mono || "OR";
    document.getElementById("p-nome").value = atual.nome || "";
    document.getElementById("p-jogador").value = atual.jogador || "";

    document.getElementById("p-origem").innerHTML = (DATA.origens || []).map(o => `<option value="${o.nome}" ${atual.origem === o.nome ? "selected" : ""}>${o.nome}</option>`).join("");
    document.getElementById("p-classe").innerHTML = Object.keys(DATA.classes || {}).map(c => `<option value="${c}" ${atual.classe === c ? "selected" : ""}>${c}</option>`).join("");
    const trilhas = (DATA.classes && DATA.classes[atual.classe]?.trilhas) || [];
    document.getElementById("p-trilha").innerHTML = trilhas.map(t => `<option value="${t.nome}" ${atual.trilha === t.nome ? "selected" : ""}>${t.nome}</option>`).join("");

    document.getElementById("p-pentagon").innerHTML = pentagonoSVG(atual);
    document.getElementById("p-nex").value = atual.nex ?? 5;
    document.getElementById("p-pe-turno").value = atual.peTurno ?? 1;
    document.getElementById("p-desloc").value = atual.deslocamento || "9m / 6q";

    document.getElementById("p-pv").value = atual.pv;
    document.getElementById("p-pv-ref").textContent = `ref. ${ref.pvRef}`;
    document.getElementById("p-san").value = atual.san;
    document.getElementById("p-san-ref").textContent = `ref. ${ref.sanRef}`;
    document.getElementById("p-pe").value = atual.pe;
    document.getElementById("p-pe-ref").textContent = `ref. ${ref.peRef}`;

    document.getElementById("p-def-total").textContent = ref.defRef;
    document.getElementById("p-def-eq").value = atual.defEquip || 0;
    document.getElementById("p-def-out").value = atual.defOutros || 0;
    document.getElementById("p-bloq").value = atual.bloqueio || 0;
    document.getElementById("p-esq").value = atual.esquiva || 0;

    document.getElementById("p-prot").value = atual.protecao || "";
    document.getElementById("p-res").value = atual.resistencias || "";
    document.getElementById("p-prof").textContent = ref.cls?.proficiencias || "Armas simples";

    renderSkills();
    renderAnexos(ref);
  }

  function renderArquivo() {
    const q = (document.getElementById("search-agentes")?.value || "").toLowerCase().trim();
    const list = agentes.filter(a => !q || (a.nome || "").toLowerCase().includes(q) || (a.origem || "").toLowerCase().includes(q) || (a.classe || "").toLowerCase().includes(q));
    const box = document.getElementById("grid-agentes");

    if (!list.length) {
      box.innerHTML = `<div class="empty-paper"><p class="typewriter-kicker">ARQUIVO VAZIO</p><p>Nenhum prontuário encontrado.</p></div>`;
      return;
    }

    box.innerHTML = list.map(a => {
      const ref = referencias(a);
      return `
        <article class="index-card">
          <div>
            <div class="index-card-head">
              <div><h3>${a.nome || "Agente Sem Nome"}</h3><p class="micro-footnote">${a.origem} • ${a.classe}${a.trilha ? " (" + a.trilha + ")" : ""}</p></div>
              <span class="stamp-mini">NEX ${a.nex ?? 5}%</span>
            </div>
            <p class="micro-footnote" style="margin-top:0.55rem;">PV ${a.pv} • SAN ${a.san} • PE ${a.pe} • DEF ${ref.defRef}</p>
          </div>
          <div class="index-card-actions">
            <button type="button" class="ink-btn sm" onclick="App.abrirAgente('${a.id}')">Abrir</button>
            <button type="button" class="ink-btn ghost sm" onclick="App.exportId('${a.id}')">.JSON</button>
            <button type="button" class="ink-btn danger sm" onclick="App.excluirAgente('${a.id}')">Excluir</button>
          </div>
        </article>
      `;
    }).join("");
  }

  function renderGrimorio() {
    const q = (document.getElementById("f-rit-q")?.value || "").toLowerCase().trim();
    const c = document.getElementById("f-rit-c")?.value || "all";
    const e = document.getElementById("f-rit-e")?.value || "all";
    const list = (DATA.rituais || []).filter(r => (!q || r.nome.toLowerCase().includes(q) || r.descricao.toLowerCase().includes(q)) && (c === "all" || String(r.circulo) === c) && (e === "all" || r.elemento === e));

    document.getElementById("grid-rituais").innerHTML = list.length ? list.map(r => `
      <article class="index-card">
        <div>
          <div class="index-card-head"><div><h3>${r.nome}</h3><p class="micro-footnote">${r.circulo}º Círculo • ${r.execucao} • ${r.alcance}</p></div><span class="stamp-mini">${r.elemento}</span></div>
          <p style="font-size:0.86rem;margin-top:0.5rem;">${r.descricao}</p>
          ${r.discente ? `<p class="micro-footnote" style="margin-top:0.3rem;">Discente: ${r.discente}</p>` : ""}
          ${r.verdadeiro ? `<p class="micro-footnote" style="margin-top:0.15rem;">Verdadeiro: ${r.verdadeiro}</p>` : ""}
        </div>
      </article>
    `).join("") : `<div class="empty-paper">Nenhum ritual encontrado.</div>`;
  }

  function renderAmeacas() {
    const q = (document.getElementById("f-am-q")?.value || "").toLowerCase().trim();
    const e = document.getElementById("f-am-e")?.value || "all";
    const list = (DATA.ameacas || []).filter(a => (!q || a.nome.toLowerCase().includes(q) || String(a.vd).includes(q)) && (e === "all" || a.elemento === e));

    document.getElementById("grid-ameacas").innerHTML = list.map(a => `
      <article class="index-card">
        <div>
          <div class="index-card-head"><div><h3>${a.nome}</h3><p class="micro-footnote">${a.tamanho} • PV ${a.pv} • DEF ${a.defesa} • ${a.deslocamento}</p></div><span class="stamp-mini">VD ${a.vd} • ${a.elemento}</span></div>
          <p style="font-size:0.86rem;margin-top:0.5rem;">${a.descricao}</p>
          <p class="micro-footnote" style="margin-top:0.35rem;">Ataques: ${a.ataques}</p>
        </div>
      </article>
    `).join("");
  }

  function renderOperacoes() {
    const box = document.getElementById("grid-operacoes");
    if (!operacoes.length) {
      box.innerHTML = `<div class="empty-paper"><p class="typewriter-kicker">SEM MISSÕES ATIVAS</p><p>Clique em <strong>+ Nova Operação</strong> para registrar uma campanha.</p></div>`;
      return;
    }
    box.innerHTML = operacoes.map((op, i) => `
      <article class="index-card">
        <div>
          <div class="index-card-head"><div><h3>${op.titulo}</h3><p class="micro-footnote">${op.nota || ""}</p></div><span class="stamp-mini">ATIVA</span></div>
        </div>
        <div class="index-card-actions"><button type="button" class="ink-btn danger sm" onclick="App.delOp(${i})">Remover</button></div>
      </article>
    `).join("");
  }

  window.App = {
    go(view) {
      document.querySelectorAll(".pane").forEach(p => p.classList.remove("active"));
      document.querySelectorAll(".folder-tab").forEach(t => t.classList.toggle("active", t.dataset.view === view));
      document.getElementById("view-" + view)?.classList.add("active");

      if (view === "arquivo") renderArquivo();
      if (view === "entrevista") renderEntrevista();
      if (view === "prontuario") renderProntuario();
      if (view === "grimorio") renderGrimorio();
      if (view === "ameacas") renderAmeacas();
      if (view === "operacoes") renderOperacoes();
    },

    startInterview() {
      const ag = novoAgente();
      const ref = referencias(ag);
      ag.pv = ref.pvRef;
      ag.pe = ref.peRef;
      ag.san = ref.sanRef;
      atual = ag;
      etapa = 1;
      this.go("entrevista");
    },

    wizGo(n) { etapa = Math.max(1, Math.min(5, n)); renderEntrevista(); },
    wizPrev() { if (etapa > 1) { etapa--; renderEntrevista(); } },
    wizNext() {
      if (etapa < 5) { etapa++; renderEntrevista(); }
      else { salvarAtual(); this.go("prontuario"); }
    },
    renderEntrevista,

    abrirAgente(id) {
      const found = agentes.find(x => x.id === id);
      if (!found) return;
      atual = JSON.parse(JSON.stringify(found));
      this.go("prontuario");
    },

    excluirAgente(id) {
      agentes = agentes.filter(x => x.id !== id);
      saveJson(KEY_AGENTS, agentes);
      if (atual && atual.id === id) atual = null;
      renderArquivo();
    },

    setField(f, v) {
      if (!atual) return;
      atual[f] = v;
      salvarAtual();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    changeClasse(c) {
      if (!atual) return;
      atual.classe = c;
      const tr = (DATA.classes && DATA.classes[c]?.trilhas) || [];
      atual.trilha = tr[0]?.nome || "";
      salvarAtual();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    setAttr(attr, v) {
      if (!atual) return;
      atual.attributes[attr] = v;
      salvarAtual();
      if (document.getElementById("view-entrevista")?.classList.contains("active")) renderEntrevista();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    stepVital(f, d) {
      if (!atual) return;
      atual[f] = (Number(atual[f]) || 0) + d;
      salvarAtual();
      renderProntuario();
    },

    setSkillTrain(nome, v) {
      if (!atual) return;
      atual.pericias[nome] = v;
      salvarAtual();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    setSkillOther(nome, v) {
      if (!atual) return;
      atual.outros[nome] = v;
      salvarAtual();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    switchAnnex(tab) {
      abaAnexo = tab;
      document.querySelectorAll(".annex-btn").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
      document.querySelectorAll(".annex-pane").forEach(p => p.classList.toggle("active", p.id === "annex-" + tab));
    },

    addEq(idxStr, qtd) {
      const base = (DATA.equipamentos || [])[Number(idxStr)];
      if (!atual || !base) return;
      atual.inventario.push({ ...base, qtd: Math.max(1, qtd) });
      salvarAtual();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    rmEq(i) {
      if (!atual) return;
      atual.inventario.splice(i, 1);
      salvarAtual();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    addRit(nome) {
      if (!atual || !nome || atual.rituais.includes(nome)) return;
      atual.rituais.push(nome);
      salvarAtual();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    rmRit(i) {
      if (!atual) return;
      atual.rituais.splice(i, 1);
      salvarAtual();
      if (document.getElementById("view-prontuario")?.classList.contains("active")) renderProntuario();
    },

    novaOperacao() {
      const titulo = prompt("Título da Operação / Campanha:");
      if (!titulo || !titulo.trim()) return;
      const nota = prompt("Briefing / Observação (opcional):") || "";
      operacoes = [...operacoes, { titulo: titulo.trim(), nota: nota.trim() }];
      saveJson(KEY_OPS, operacoes);
      renderOperacoes();
    },

    delOp(i) {
      operacoes = operacoes.filter((_, idx) => idx !== i);
      saveJson(KEY_OPS, operacoes);
      renderOperacoes();
    },

    exportCurrent() { if (atual) this.exportObj(atual); },
    exportId(id) { const a = agentes.find(x => x.id === id); if (a) this.exportObj(a); },
    exportObj(obj) {
      const blob = new Blob([JSON.stringify(obj, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${(obj.nome || "agente").toLowerCase().replace(/\s+/g, "_")}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },

    importJSON(ev) {
      const file = ev.target.files?.[0];
      if (!file) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const obj = JSON.parse(r.result);
          if (obj && typeof obj === "object") {
            obj.id = "ag_" + Date.now();
            agentes = [...agentes, obj];
            saveJson(KEY_AGENTS, agentes);
            renderArquivo();
          }
        } catch (e) { alert("JSON inválido."); }
      };
      r.readAsText(file);
    },

    renderArquivo,
    renderSkills,
    renderGrimorio,
    renderAmeacas
  };

  renderArquivo();
})();
