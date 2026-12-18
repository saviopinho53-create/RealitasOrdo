/**
 * js/main.js — Ponto de entrada do C.R.I.S. // Ordem Paranormal RPG.
 */
import { renderCampaigns } from './campaigns.js';
import { initCreatorState } from './creator.js';
import { renderCreatures } from './creatures.js';
import { openFreeDiceRollerModal, renderDiceDrawer, rollOrdemDice } from './dice.js';
import { renderLibrary } from './library.js';
import { FB, state } from './state.js';
import { flushPendingSave, openFirebaseModal, openGmScreenModal, setView, toast, updateSyncBadge } from './ui.js';

export async function bootstrap() {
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
  document.getElementById('btn-quick-roll').onclick = () => openFreeDiceRollerModal();
  document.getElementById('btn-firebase-cfg').onclick = openFirebaseModal;
  document.getElementById('dice-drawer-toggle').onclick = () => document.getElementById('dice-drawer').classList.toggle('collapsed');
  document.getElementById('dice-drawer-close').onclick = () => document.getElementById('dice-drawer').classList.add('collapsed');
  document.getElementById('dice-drawer-clear').onclick = () => {
    state.rollLog = [];
    renderDiceDrawer(false);
  };

  const closeBackdrop = (bd) => {
    bd.classList.remove('open');
    if (bd.id === 'modal-nex-upgrade' && state._nexUpgradeDraft) {
      state._nexUpgradeDraft = null;
      renderSheet();
    }
  };

  document.querySelectorAll('.modal-backdrop').forEach((bd) => {
    bd.addEventListener('click', (e) => {
      if (e.target === bd) closeBackdrop(bd);
    });
  });

  // Atalhos globais de teclado (Esc, /, R)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openModals = [...document.querySelectorAll('.modal-backdrop.open')];
      if (openModals.length > 0) {
        closeBackdrop(openModals[openModals.length - 1]);
        return;
      }
      let closedPop = false;
      document.querySelectorAll('.rules-popover:not(.hidden)').forEach((p) => {
        p.classList.add('hidden');
        closedPop = true;
      });
      if (closedPop) return;
      const dd = document.getElementById('dice-drawer');
      if (dd && !dd.classList.contains('collapsed')) dd.classList.add('collapsed');
      return;
    }
    const tag = (document.activeElement && document.activeElement.tagName || '').toLowerCase();
    const isTyping = tag === 'input' || tag === 'textarea' || tag === 'select' || Boolean(document.activeElement?.isContentEditable);
    if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === '/') {
      const activeViewEl = document.querySelector('main > section:not(.hidden)');
      const searchInp = activeViewEl && activeViewEl.querySelector('input[type="search"], input[type="text"][placeholder*="Buscar"], input[type="text"][placeholder*="Filtrar"], input[id*="search"], input[id*="query"]');
      if (searchInp) {
        e.preventDefault();
        searchInp.focus();
        searchInp.select();
      }
    } else if (e.key === 'r' || e.key === 'R') {
      const dd = document.getElementById('dice-drawer');
      if (dd) dd.classList.toggle('collapsed');
    }
  });

  // Garantir salvamento imediato ao sair ou minimizar a aba
  window.addEventListener('beforeunload', () => { flushPendingSave(); });
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushPendingSave();
  });

  // Registro do Service Worker + aviso de atualização do PWA
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    let refreshing = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    });
    navigator.serviceWorker.register('./sw.js').then((reg) => {
      const promptUpdate = (worker) => {
        if (!worker) return;
        const stack = document.getElementById('toast-stack');
        if (!stack || stack.querySelector('.toast-pwa-update')) return;
        const el = document.createElement('div');
        el.className = 'toast toast-pwa-update';
        el.innerHTML = `<span>Nova versão do OrdemFichas disponível.</span> <button type="button" class="btn btn-xs btn-primary" style="margin-left:8px;">Atualizar</button>`;
        el.querySelector('button').onclick = () => {
          worker.postMessage({ type: 'SKIP_WAITING' });
        };
        stack.appendChild(el);
      };
      if (reg.waiting) promptUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            promptUpdate(nw);
          }
        });
      });
    }).catch(() => {});
  }

  renderDiceDrawer(false);
  setView(autoOpenCampaign ? 'campaigns' : 'library');
}


document.addEventListener('DOMContentLoaded', bootstrap);
