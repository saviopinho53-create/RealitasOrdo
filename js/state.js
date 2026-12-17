/**
 * js/state.js — Estado global, referências compartilhadas e utilitários base.
 */
export const D = window.OP_DATA;
export const FB = window.OrdemFirebase;

export const state = {
  view: 'library',
  sheetTab: 'overview',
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
    ritualView: 'mine',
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

export function uid(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}


export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}


export function makeEmptySkills() {
  const skills = {};
  for (const p of D.PERICIAS) skills[p.id] = { tier: 0, other: 0 };
  return skills;
}


export function downloadJson(obj, filename) {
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

