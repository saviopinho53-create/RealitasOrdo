/**
 * js/campaigns.js — Módulo do C.R.I.S. // Ordem Paranormal RPG.
 */
import { getAllCreatures, openCreatureSheetModal } from './creatures.js';
import { computeDerived, getMatchingRdValue } from './rules.js';
import { D, FB, downloadJson, esc, state, uid } from './state.js';
import { renderAvatarThumb, setView, toast } from './ui.js';

export function openCreateCampaignModal() {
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


export function renderCampaigns() {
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
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-sm" id="camp-import-btn" title="Importar backup completo de campanha (.json)">📥 Importar JSON</button>
            <input type="file" id="camp-import-file" accept=".json,application/json" class="hidden" />
            <button class="btn btn-primary btn-sm" id="camp-create-btn">+ Criar Campanha</button>
          </div>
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
    const impCampBtn = container.querySelector('#camp-import-btn');
    const impCampFile = container.querySelector('#camp-import-file');
    if (impCampBtn && impCampFile) {
      impCampBtn.onclick = () => impCampFile.click();
      impCampFile.onchange = async (ev) => {
        const file = ev.target.files && ev.target.files[0];
        if (!file) return;
        try {
          const parsed = JSON.parse(await file.text());
          const src = parsed && parsed.campaign ? parsed.campaign : parsed;
          if (!src || !src.name) return toast('JSON de campanha inválido.');
          const created = await FB.createCampaign({ name: src.name, desc: src.desc || '' });
          if (created) {
            const patch = {
              agents: Array.isArray(src.agents) ? src.agents : [],
              clues: Array.isArray(src.clues) ? src.clues : [],
              sessions: Array.isArray(src.sessions) ? src.sessions : [],
              gmNotes: typeof src.gmNotes === 'string' ? src.gmNotes : '',
              combat: src.combat && typeof src.combat === 'object' ? src.combat : { round: 1, turnIdx: 0, combatants: [] },
              scene: src.scene && typeof src.scene === 'object' ? src.scene : { round: 1, alert: 'baixo' }
            };
            const merged = await FB.updateCampaign(created.id, patch);
            state.campaigns = await FB.listCampaigns();
            state.activeCampaignId = (merged || created).id;
            toast(`Campanha "${src.name}" importada com sucesso!`);
            renderCampaigns();
          }
        } catch (err) {
          toast('Não foi possível ler o JSON da campanha.');
        } finally {
          impCampFile.value = '';
        }
      };
    }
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

  const validCampTabs = ['agentes', 'combate', 'rolagens', 'pistas', 'sessoes'];
  if (!validCampTabs.includes(state.campTab)) state.campTab = 'agentes';
  const cTab = state.campTab;

  container.innerHTML = `
    <div class="panel camp-top-panel" style="margin-bottom:12px;">
      <div class="panel-header camp-top-header">
        <div class="camp-top-info">
          <h2 class="panel-title camp-title-row">
            <span>${esc(camp.name)}</span>
            <span class="tag ${isGM ? 'tag-accent' : ''}">${isGM ? 'Mestre' : 'Jogador'}</span>
            <span class="tag">Código: ${esc(camp.code)}</span>
            ${camp._cloudSynced ? `<span class="tag" style="border-color:var(--success);color:var(--success);">Online</span>` : `<span class="tag" title="Entre com Google para sincronizar na nuvem">Local</span>`}
          </h2>
          ${camp.desc ? `<div class="muted" style="font-size:12.5px;margin-top:4px;">${esc(camp.desc)}</div>` : ''}
        </div>
        <div class="camp-header-actions">
          <input type="text" readonly value="${esc(shareUrl)}" id="camp-invite-link-inp" style="width:190px;font-size:11px;padding:5px 8px;" onclick="this.select()" />
          <button class="btn btn-sm btn-accent-outline" id="camp-copy-invite">Copiar Link</button>
          <button class="btn btn-sm" id="camp-copy-code">Código</button>
          ${isGM ? `<button class="btn btn-sm" id="camp-export-json" title="Baixar backup completo da campanha em JSON">Exportar</button>` : ''}
          <button class="btn btn-sm" id="camp-back-list">← Voltar</button>
        </div>
      </div>
    </div>

    <nav class="camp-subtabs" aria-label="Seções da campanha">
      <button type="button" class="camp-subtab ${cTab === 'agentes' ? 'active' : ''}" data-camp-tab="agentes">
        Agentes <span class="camp-tab-cnt">${(camp.agents || []).length}</span>
      </button>
      <button type="button" class="camp-subtab ${cTab === 'combate' ? 'active' : ''}" data-camp-tab="combate">
        Combate <span class="camp-tab-cnt">${(combat.combatants || []).length}</span>
      </button>
      <button type="button" class="camp-subtab ${cTab === 'rolagens' ? 'active' : ''}" data-camp-tab="rolagens">
        Rolagens <span class="camp-tab-cnt">${(camp.rolls || []).length}</span>
      </button>
      <button type="button" class="camp-subtab ${cTab === 'pistas' ? 'active' : ''}" data-camp-tab="pistas">
        Pistas <span class="camp-tab-cnt">${(camp.clues || []).length}</span>
      </button>
      <button type="button" class="camp-subtab ${cTab === 'sessoes' ? 'active' : ''}" data-camp-tab="sessoes">
        Sessões <span class="camp-tab-cnt">${(camp.sessions || []).length}</span>
      </button>
    </nav>

    <div class="camp-section-body">
      <!-- Subseção 1: Agentes da Campanha -->
      <div class="panel camp-tab-pane ${cTab === 'agentes' ? '' : 'hidden'}">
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
                                  <div class="vital-bar-track"><div class="vital-bar-fill" style="width:${pdPct}%;background:var(--pd-color);"></div></div>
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

      <!-- Subseção 2: Combate & Iniciativa -->
      <div class="panel camp-tab-pane ${cTab === 'combate' ? '' : 'hidden'}">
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

    <!-- Subseção 3: Rolagens da Mesa (Tempo Real) -->
    <div class="panel camp-tab-pane ${cTab === 'rolagens' ? '' : 'hidden'}">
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
        <div class="panel camp-tab-pane ${cTab === 'pistas' ? '' : 'hidden'}" style="margin-bottom:14px;">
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

    <!-- Subseção 4: Diário de Investigação & Pistas -->
    <div class="panel camp-tab-pane ${cTab === 'pistas' ? '' : 'hidden'}">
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

    <!-- Subseção 5: Histórico de Sessões -->
    <div class="panel camp-tab-pane ${cTab === 'sessoes' ? '' : 'hidden'}">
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

  const expCampBtn = container.querySelector('#camp-export-json');
  if (expCampBtn) {
    expCampBtn.onclick = () => {
      const slug = (camp.name || 'campanha').toLowerCase().replace(/[^a-z0-9]+/g, '_');
      downloadJson({
        format: 'realitas-ordo-campaign-v1',
        exportedAt: new Date().toISOString(),
        campaign: camp
      }, `campanha_${slug}.json`);
      toast('Backup completo da campanha exportado!');
    };
  }
  container.querySelectorAll('[data-camp-tab]').forEach((btn) => {
    btn.onclick = () => {
      state.campTab = btn.dataset.campTab;
      renderCampaigns();
    };
  });
  if (container.querySelector('#camp-back-list')) container.querySelector('#camp-back-list').onclick = () => {
    state.activeCampaignId = null;
    renderCampaigns();
  };
  if (container.querySelector('#camp-copy-invite')) container.querySelector('#camp-copy-invite').onclick = async () => {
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

  if (container.querySelector('#camp-add-agent-btn')) container.querySelector('#camp-add-agent-btn').onclick = async () => {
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

    if (container.querySelector('#cmb-add-threat')) container.querySelector('#cmb-add-threat').onclick = () => {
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

    if (container.querySelector('#cmb-add-all-agents')) container.querySelector('#cmb-add-all-agents').onclick = () => {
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

    if (container.querySelector('#cmb-sort-init')) container.querySelector('#cmb-sort-init').onclick = () => {
      const sorted = [...(combat.combatants || [])].sort((a, b) => (b.init || 0) - (a.init || 0));
      saveCombat({ ...combat, turnIdx: 0, combatants: sorted });
    };

    if (container.querySelector('#cmb-next-turn')) container.querySelector('#cmb-next-turn').onclick = () => {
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
        const dmgTypes = ['Impacto', 'Corte', 'Perfuração', 'Balístico', 'Fogo', 'Frio', 'Eletricidade', 'Químico', 'Sangue', 'Morte', 'Conhecimento', 'Energia', 'Medo', 'Mental'];
        body.innerHTML = `
          <div class="modal-header">
            <div>
              <h2 style="margin:0;font-size:17px;">💥 Dano / Cura em Área</h2>
              <p class="muted" style="font-size:12px;margin:4px 0 0;">Selecione múltiplos alvos, escolha dano (com RD opcional) ou cura.</p>
            </div>
            <button class="btn btn-sm" id="ar-close" aria-label="Fechar">✕</button>
          </div>
          <div style="display:grid;gap:10px;margin-top:10px;">
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;">
              <div>
                <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Valor (Dano ou Cura)</label>
                <input type="number" id="ar-dmg" min="1" value="15" />
              </div>
              <div>
                <label class="muted" style="font-size:12px;display:block;margin-bottom:4px;">Tipo de Dano (p/ RD)</label>
                <select id="ar-type">
                  <option value="">Sem RD / Direto</option>
                  ${dmgTypes.map((t) => `<option value="${esc(t)}">${esc(t)}</option>`).join('')}
                </select>
              </div>
            </div>
            <label style="display:flex;align-items:center;gap:6px;font-size:12px;cursor:pointer;">
              <input type="checkbox" id="ar-use-rd" checked style="width:auto;" />
              Descontar RD dos Agentes automaticamente (quando tipo de dano selecionado)
            </label>
            <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;">
              <span class="muted" style="font-size:11.5px;">Seleção rápida:</span>
              <button type="button" class="btn btn-xs" id="ar-sel-all">Todos</button>
              <button type="button" class="btn btn-xs" id="ar-sel-agents">🕵️ Só Agentes</button>
              <button type="button" class="btn btn-xs" id="ar-sel-threats">👹 Só Ameaças</button>
              <button type="button" class="btn btn-xs" id="ar-sel-none">Limpar</button>
            </div>
            <div style="max-height:220px;overflow-y:auto;display:grid;gap:6px;">
              ${list.map((c) => `
                <label style="display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border:1px solid var(--border-subtle);border-radius:6px;cursor:pointer;">
                  <span style="display:flex;align-items:center;gap:8px;">
                    <input type="checkbox" class="ar-chk" data-kind="${esc(c.kind)}" value="${esc(c.uid)}" checked style="width:auto;" />
                    <strong>${c.kind === 'threat' ? '👹' : '🕵️'} ${esc(c.name)}</strong>
                  </span>
                  <span class="mono muted" style="font-size:11px;">${c.kind === 'threat' ? `PV ${c.pv}/${c.pvMax}` : 'Agente'}</span>
                </label>
              `).join('')}
            </div>
            <div style="display:flex;justify-content:flex-end;gap:8px;flex-wrap:wrap;">
              <button class="btn btn-sm" id="ar-cancel">Cancelar</button>
              <button class="btn btn-sm" style="border-color:var(--success);color:var(--success);" id="ar-heal">💚 Curar PV</button>
              <button class="btn btn-sm btn-accent-outline" id="ar-half">Metade do Dano</button>
              <button class="btn btn-sm btn-danger" id="ar-full">Dano Total</button>
            </div>
          </div>
        `;
        modal.classList.add('open');
        const closeAr = () => modal.classList.remove('open');
        body.querySelector('#ar-close').onclick = closeAr;
        body.querySelector('#ar-cancel').onclick = closeAr;
        const setSelection = (pred) => body.querySelectorAll('.ar-chk').forEach((el) => { el.checked = pred(el); });
        body.querySelector('#ar-sel-all').onclick = () => setSelection(() => true);
        body.querySelector('#ar-sel-agents').onclick = () => setSelection((el) => el.dataset.kind === 'agent');
        body.querySelector('#ar-sel-threats').onclick = () => setSelection((el) => el.dataset.kind === 'threat');
        body.querySelector('#ar-sel-none').onclick = () => setSelection(() => false);

        const applyArea = (factor, isHeal = false) => {
          const raw = Math.max(0, Number(body.querySelector('#ar-dmg').value) || 0);
          const amt = Math.floor(raw * factor);
          const dmgType = (body.querySelector('#ar-type')?.value || '').trim();
          const useRd = Boolean(body.querySelector('#ar-use-rd')?.checked) && Boolean(dmgType) && !isHeal;
          const selected = new Set([...body.querySelectorAll('.ar-chk:checked')].map((el) => el.value));
          if (selected.size === 0) return toast('Selecione ao menos um alvo.');
          const nextList = list.map((c) => {
            if (!selected.has(c.uid) || c.kind !== 'threat') return c;
            const cur = c.pv ?? c.pvMax;
            const nextPv = isHeal ? Math.min(c.pvMax, cur + amt) : Math.max(0, cur - amt);
            return { ...c, pv: nextPv };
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
              const rdVal = useRd ? getMatchingRdValue(dAg.resistances, dmgType) : 0;
              const effAmt = isHeal ? amt : Math.max(0, amt - rdVal);
              const nextPv = isHeal ? Math.min(dAg.pvMax, curPv + effAmt) : Math.max(0, curPv - effAmt);
              const localAg = (state.characters || []).find((lc) => lc.id === ag.id);
              if (localAg) {
                localAg.pv = nextPv;
                FB.saveCharacter(localAg).catch(() => {});
              }
              return { ...ag, pv: nextPv, syncedAt: Date.now() };
            });
          }
          closeAr();
          toast(
            isHeal
              ? `Curado ${amt} PV em ${selected.size} alvo(s).`
              : `Aplicado ${amt} de dano${useRd ? ` (${dmgType}, RD descontada)` : ''} em ${selected.size} alvo(s).`
          );
          const updater = FB.mutateCampaign
            ? FB.mutateCampaign(camp.id, () => ({ combat: { ...combat, combatants: nextList }, agents: nextAgents }))
            : FB.updateCampaign(camp.id, { combat: { ...combat, combatants: nextList }, agents: nextAgents });
          updater.then((updated) => {
            if (updated) {
              const cIdx = state.campaigns.findIndex((x) => x.id === camp.id);
              if (cIdx >= 0) state.campaigns[cIdx] = updated;
            }
            renderCampaigns();
          });
        };
        body.querySelector('#ar-heal').onclick = () => applyArea(1, true);
        body.querySelector('#ar-half').onclick = () => applyArea(0.5, false);
        body.querySelector('#ar-full').onclick = () => applyArea(1, false);
      };
    }

    if (container.querySelector('#cmb-clear')) container.querySelector('#cmb-clear').onclick = () => {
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
        const presets = ['Sangrando', 'Em Chamas', 'Abalado', 'Atordoado', 'Caído', 'Vulnerável', 'Enjoado', 'Paralisado', 'Ofuscado', 'Desprevenido', 'Envenenado', 'Ritual Ativo'];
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

