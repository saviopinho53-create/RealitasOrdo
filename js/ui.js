/**
 * js/ui.js — Módulo do C.R.I.S. // Ordem Paranormal RPG.
 */
import { renderCampaigns } from './campaigns.js';
import { renderCreator } from './creator.js';
import { renderCreatures } from './creatures.js';
import { renderLibrary } from './library.js';
import { renderSheet } from './sheet.js';
import { D, FB, esc, state } from './state.js';

export function toast(msg) {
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


export function openConfirmModal(title, message, onConfirm) {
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


export function openChoiceModal({ title, subtitle = '', options = [], maxSelect = 1, initial = [], onConfirm }) {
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


export function getActiveChar() {
  if (state.campaignPreviewAgent && state.activeId === state.campaignPreviewAgent.id) {
    return state.campaignPreviewAgent;
  }
  return state.characters.find((c) => c.id === state.activeId) || null;
}


let _saveDebounceTimer = null;
let _pendingSilentSave = false;

async function _commitActiveCharSave(silent = false) {
  const ch = getActiveChar();
  if (!ch) return;
  if (state.campaignPreviewAgent && state.activeId === state.campaignPreviewAgent.id && state.campaignPreviewCampId) {
    const camp = (state.campaigns || []).find((c) => c.id === state.campaignPreviewCampId);
    if (camp) {
      const updated = FB.mutateCampaign
        ? await FB.mutateCampaign(camp.id, (fresh) => ({
            agents: (fresh.agents || []).map((a) => (a.id === ch.id ? { ...ch, syncedAt: Date.now() } : a))
          }))
        : await FB.updateCampaign(camp.id, {
            agents: (camp.agents || []).map((a) => (a.id === ch.id ? { ...ch, syncedAt: Date.now() } : a))
          });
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

export async function flushPendingSave() {
  if (_saveDebounceTimer) {
    clearTimeout(_saveDebounceTimer);
    _saveDebounceTimer = null;
  }
  if (_pendingSilentSave) {
    _pendingSilentSave = false;
    await _commitActiveCharSave(true);
  }
}

export async function saveActiveChar(silent = false) {
  if (!silent) {
    if (_saveDebounceTimer) {
      clearTimeout(_saveDebounceTimer);
      _saveDebounceTimer = null;
    }
    _pendingSilentSave = false;
    return _commitActiveCharSave(false);
  }
  _pendingSilentSave = true;
  if (_saveDebounceTimer) clearTimeout(_saveDebounceTimer);
  _saveDebounceTimer = setTimeout(() => {
    _saveDebounceTimer = null;
    _pendingSilentSave = false;
    _commitActiveCharSave(true).catch(() => {});
  }, 550);
}

export const SITE_THEME_KEY = 'ordem_site_theme_v1';


export function getSiteTheme() {
  try {
    const raw = window.localStorage?.getItem(SITE_THEME_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) { /* ignore */ }
  return { mode: 'none', customColor: '#1e3a5f' };
}


export function saveSiteTheme(themeObj) {
  try {
    window.localStorage?.setItem(SITE_THEME_KEY, JSON.stringify(themeObj));
  } catch (e) { /* ignore */ }
}


export function hexToRgbTuple(hex) {
  const m = String(hex || '').trim().match(/^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i);
  if (!m) return [56, 189, 248];
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}


export function applyThemeSpec(spec) {
  // Tema fixo em Papel Envelhecido & Tinta (Mesa de Investigação Ordo Realitas)
  document.documentElement.style.removeProperty('--accent');
  document.documentElement.style.removeProperty('--accent-rgb');
  document.documentElement.style.removeProperty('--bg-base');
  document.documentElement.style.removeProperty('--bg-surface');
}


export function updateThemeForActive() {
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


export function openThemeModal(scope = 'site') {
  const modal = document.getElementById('modal-theme');
  const body = document.getElementById('modal-theme-body');
  const ch = scope === 'sheet' ? getActiveChar() : null;
  if (scope === 'sheet' && !ch) return;

  const current = scope === 'sheet'
    ? (ch.customTheme || { mode: 'auto', customColor: '#1e3a5f' })
    : getSiteTheme();

  const presets = [
    ...(scope === 'sheet' ? [{ id: 'auto', name: 'Automático (Afinidade / Site)', color: '#94a3b8' }] : []),
    { id: 'none', name: 'Azul Tático (Padrão)', color: '#1e3a5f' },
    { id: 'sangue', name: 'Sangue (Carmesim)', color: '#8f1818' },
    { id: 'morte', name: 'Morte (Cinza/Prata)', color: '#2b2623' },
    { id: 'conhecimento', name: 'Conhecimento (Dourado)', color: '#facc15' },
    { id: 'energia', name: 'Energia (Violeta)', color: '#5b2182' },
    { id: 'esmeralda', name: 'Esmeralda', color: '#1f5432' },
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
      <input type="color" id="thm-custom-color" value="${esc(current.customColor || '#1e3a5f')}" style="width:44px;height:32px;padding:2px;cursor:pointer;" />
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
    b.onclick = () => applyChoice({ mode: b.dataset.thmPreset, customColor: current.customColor || '#1e3a5f' });
  });
  body.querySelector('#thm-apply-custom').onclick = () => {
    const hex = body.querySelector('#thm-custom-color').value || '#1e3a5f';
    applyChoice({ mode: 'custom', customColor: hex });
  };
}


export function updateSyncBadge() {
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


export function setView(viewName) {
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


export function renderAvatarThumb(c, size = 40) {
  if (!c || !c.avatarUrl) return '';
  return `<img src="${esc(c.avatarUrl)}" alt="${esc(c.name || 'Agente')}" style="width:${size}px;height:${size}px;border-radius:50%;object-fit:cover;border:2px solid var(--accent);flex-shrink:0;" />`;
}


export function openFirebaseModal() {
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


export function openGmScreenModal() {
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

