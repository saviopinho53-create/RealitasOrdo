/**
 * firebase.js — Persistência Firebase (Login com Google + Firestore) + Fallback Local
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'ordem_paranormal_cris_agents_v1';

  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCHqquSLjVFoZLND22LMGqT7a1sDMrDQB8",
    authDomain: "ordem-paranormal-dbb9b.firebaseapp.com",
    projectId: "ordem-paranormal-dbb9b",
    storageBucket: "ordem-paranormal-dbb9b.firebasestorage.app",
    messagingSenderId: "495905905674",
    appId: "1:495905905674:web:7f606c5acacb2b38ff53f3"
  };

  function safeGetStorage(key) {
    try {
      return window.localStorage ? window.localStorage.getItem(key) : null;
    } catch (e) {
      return null;
    }
  }

  function safeSetStorage(key, value) {
    try {
      if (window.localStorage) {
        window.localStorage.setItem(key, value);
        return true;
      }
    } catch (e) {
      return false;
    }
    return false;
  }

  let db = null;
  let auth = null;
  let currentUser = null;
  let mode = 'local'; // 'local' | 'firebase'
  let memoryFallback = [];
  let authListeners = [];

  function readLocalList() {
    const raw = safeGetStorage(STORAGE_KEY);
    if (!raw) return [...memoryFallback];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [...memoryFallback];
    } catch (e) {
      return [...memoryFallback];
    }
  }

  function writeLocalList(list) {
    memoryFallback = Array.isArray(list) ? list : [];
    safeSetStorage(STORAGE_KEY, JSON.stringify(memoryFallback));
  }

  function formatUser(u) {
    if (!u) return null;
    return {
      uid: u.uid,
      displayName: u.displayName || 'Agente',
      email: u.email || '',
      photoURL: u.photoURL || ''
    };
  }

  function notifyAuthListeners() {
    const u = formatUser(currentUser);
    authListeners.forEach((cb) => {
      try { cb(u); } catch (e) { /* ignore */ }
    });
  }

  async function init() {
    if (typeof window.firebase !== 'undefined') {
      try {
        if (!window.firebase.apps || window.firebase.apps.length === 0) {
          window.firebase.initializeApp(FIREBASE_CONFIG);
        }
        if (typeof window.firebase.firestore === 'function') {
          db = window.firebase.firestore();
          try {
            if (typeof db.enablePersistence === 'function') {
              db.enablePersistence({ synchronizeTabs: true }).catch(() => {
                // Ignora se multi-aba antiga ou navegador privado não suportar
              });
            }
          } catch (e) { /* ignore */ }
        }
        if (typeof window.firebase.auth === 'function') {
          auth = window.firebase.auth();
          currentUser = auth.currentUser || null;
          await new Promise((resolve) => {
            let settled = false;
            const timer = setTimeout(() => {
              if (!settled) { settled = true; resolve(); }
            }, 2500);
            auth.onAuthStateChanged((user) => {
              currentUser = user || null;
              if (!settled) {
                settled = true;
                clearTimeout(timer);
                resolve();
              } else {
                notifyAuthListeners();
              }
            });
          });
        }
        if (db) {
          mode = 'firebase';
          return { mode, connected: true, user: formatUser(currentUser) };
        }
      } catch (err) {
        console.warn('[OrdemFirebase] Falha ao iniciar Firebase, usando armazenamento local:', err);
      }
    }

    mode = 'local';
    return { mode, connected: false, user: null };
  }

  async function signInWithGoogle() {
    if (mode !== 'firebase' || !auth || typeof window.firebase === 'undefined') {
      return { ok: false, reason: 'SDK do Firebase indisponível no momento (verifique sua conexão).' };
    }
    try {
      const provider = new window.firebase.auth.GoogleAuthProvider();
      const res = await auth.signInWithPopup(provider);
      currentUser = res.user || auth.currentUser;
      notifyAuthListeners();
      return { ok: true, user: formatUser(currentUser) };
    } catch (err) {
      return { ok: false, reason: err && err.message ? err.message : 'Falha ao autenticar com o Google.' };
    }
  }

  async function signOut() {
    if (auth) {
      try {
        await auth.signOut();
      } catch (e) { /* ignore */ }
    }
    currentUser = null;
    notifyAuthListeners();
    return { ok: true };
  }

  function onAuthChange(cb) {
    if (typeof cb === 'function') authListeners.push(cb);
  }

  function getCollectionRef() {
    if (!db || !currentUser || !currentUser.uid) return null;
    return db.collection('ordem_agents').doc(currentUser.uid).collection('sheets');
  }

  async function listCharacters() {
    const localList = readLocalList();
    const col = getCollectionRef();
    if (mode === 'firebase' && col) {
      try {
        const snap = await col.orderBy('updatedAt', 'desc').get();
        const remote = [];
        snap.forEach((doc) => {
          remote.push({ id: doc.id, ...doc.data() });
        });
        if (remote.length > 0) {
          writeLocalList(remote);
          return remote;
        }
      } catch (err) {
        console.warn('[OrdemFirebase] Erro ao listar do Firestore, usando cache local:', err);
      }
    }
    return localList.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  async function saveCharacter(character) {
    const now = Date.now();
    const record = {
      ...character,
      updatedAt: now,
      createdAt: character.createdAt || now
    };

    const list = readLocalList();
    const idx = list.findIndex((c) => c.id === record.id);
    if (idx >= 0) {
      list[idx] = record;
    } else {
      list.unshift(record);
    }
    writeLocalList(list);

    const col = getCollectionRef();
    if (mode === 'firebase' && col) {
      try {
        await col.doc(record.id).set(cleanForFirestore(record), { merge: true });
        return { ok: true, mode: 'firebase', record };
      } catch (err) {
        console.warn('[OrdemFirebase] Erro ao salvar no Firestore (salvo localmente):', err);
        return { ok: true, mode: 'local-fallback', error: err.message, record };
      }
    }

    return { ok: true, mode: 'local', record };
  }

  async function deleteCharacter(id) {
    const list = readLocalList().filter((c) => c.id !== id);
    writeLocalList(list);

    const col = getCollectionRef();
    if (mode === 'firebase' && col) {
      try {
        await col.doc(id).delete();
        return { ok: true, mode: 'firebase' };
      } catch (err) {
        console.warn('[OrdemFirebase] Erro ao excluir no Firestore:', err);
        return { ok: true, mode: 'local-fallback', error: err.message };
      }
    }

    return { ok: true, mode: 'local' };
  }

  async function syncLocalToCloud() {
    const col = getCollectionRef();
    if (mode !== 'firebase' || !col) {
      return { ok: false, reason: 'Entre com sua conta Google primeiro para sincronizar.' };
    }
    const list = readLocalList();
    let count = 0;
    for (const item of list) {
      await col.doc(item.id).set(item, { merge: true });
      count += 1;
    }
    return { ok: true, count };
  }

  function getStatus() {
    return {
      mode,
      hasConfig: true,
      hasSdk: typeof window.firebase !== 'undefined',
      user: formatUser(currentUser)
    };
  }


  const CREATURES_KEY = 'ordem_paranormal_cris_custom_creatures_v1';
  const CAMPAIGNS_KEY = 'ordem_paranormal_cris_campaigns_v1';

  function cleanForFirestore(obj) {
    try {
      return JSON.parse(JSON.stringify(obj));
    } catch (e) {
      return obj;
    }
  }

  function readLocalJson(key) {
    const raw = safeGetStorage(key);
    if (!raw) return [];
    try {
      const p = JSON.parse(raw);
      return Array.isArray(p) ? p : [];
    } catch (e) {
      return [];
    }
  }

  function writeLocalJson(key, list) {
    safeSetStorage(key, JSON.stringify(Array.isArray(list) ? list : []));
  }

  function getActor() {
    if (currentUser && currentUser.uid) {
      return { uid: currentUser.uid, name: currentUser.displayName || currentUser.email || 'Agente' };
    }
    let localUid = safeGetStorage('ordem_local_uid');
    if (!localUid) {
      localUid = 'local_' + Math.random().toString(36).slice(2, 10);
      safeSetStorage('ordem_local_uid', localUid);
    }
    return { uid: localUid, name: 'Agente Local' };
  }

  // --- Custom Creatures ---
  async function listCustomCreatures() {
    const local = readLocalJson(CREATURES_KEY);
    if (mode === 'firebase' && db && currentUser && currentUser.uid) {
      try {
        const snap = await db.collection('ordem_creatures').doc(currentUser.uid).collection('items').get();
        const remote = [];
        snap.forEach((doc) => remote.push({ id: doc.id, ...doc.data() }));
        if (remote.length > 0) {
          writeLocalJson(CREATURES_KEY, remote);
          return remote;
        }
      } catch (e) { /* fallback */ }
    }
    return local;
  }

  async function saveCustomCreature(creature) {
    const rec = { ...creature, source: 'custom', updatedAt: Date.now() };
    const list = readLocalJson(CREATURES_KEY);
    const idx = list.findIndex((x) => x.id === rec.id);
    if (idx >= 0) list[idx] = rec;
    else list.unshift(rec);
    writeLocalJson(CREATURES_KEY, list);

    if (mode === 'firebase' && db && currentUser && currentUser.uid) {
      try {
        await db.collection('ordem_creatures').doc(currentUser.uid).collection('items').doc(rec.id).set(rec, { merge: true });
      } catch (e) { /* ignore */ }
    }
    return rec;
  }

  async function deleteCustomCreature(id) {
    writeLocalJson(CREATURES_KEY, readLocalJson(CREATURES_KEY).filter((x) => x.id !== id));
    if (mode === 'firebase' && db && currentUser && currentUser.uid) {
      try {
        await db.collection('ordem_creatures').doc(currentUser.uid).collection('items').doc(id).delete();
      } catch (e) { /* ignore */ }
    }
  }

  // --- Campaigns & Real-Time Sync ---
  async function listCampaigns() {
    const actor = getActor();
    const local = readLocalJson(CAMPAIGNS_KEY);
    if (mode === 'firebase' && db) {
      try {
        const snap = await db.collection('ordem_campaigns').where('memberUids', 'array-contains', actor.uid).get();
        const remote = [];
        snap.forEach((doc) => remote.push({ id: doc.id, ...doc.data(), _cloudSynced: true }));
        if (remote.length > 0) {
          const merged = [...remote];
          for (const l of local) {
            if (!merged.some((r) => r.id === l.id) && (l.memberUids || []).includes(actor.uid)) merged.push(l);
          }
          writeLocalJson(CAMPAIGNS_KEY, merged);
          return merged.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        }
      } catch (e) {
        console.warn('[OrdemFirebase] listCampaigns fallback:', e);
      }
    }
    return local.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  }

  async function createCampaign({ name, desc }) {
    const actor = getActor();
    const code = 'ORD-' + Math.random().toString(36).slice(2, 6).toUpperCase() + Math.floor(10 + Math.random() * 89);
    const id = 'camp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
    const camp = {
      id,
      code,
      name: name || 'Nova Campanha',
      desc: desc || '',
      gmUid: actor.uid,
      gmName: actor.name,
      memberUids: [actor.uid],
      members: [{ uid: actor.uid, name: actor.name, role: 'mestre' }],
      agents: [],
      combat: { round: 1, turnIdx: 0, combatants: [] },
      createdAt: Date.now(),
      updatedAt: Date.now(),
      _cloudSynced: false
    };

    let cloudError = '';
    if (mode === 'firebase' && db) {
      try {
        const toSave = { ...camp };
        delete toSave._cloudSynced;
        await db.collection('ordem_campaigns').doc(camp.id).set(cleanForFirestore(toSave));
        camp._cloudSynced = true;
      } catch (e) {
        cloudError = (e && (e.code || e.message)) || 'erro';
        console.warn('[OrdemFirebase] createCampaign local fallback:', e);
      }
    }

    const list = readLocalJson(CAMPAIGNS_KEY);
    list.unshift(camp);
    writeLocalJson(CAMPAIGNS_KEY, list);
    return { ...camp, _cloudError: cloudError };
  }

  function extractInviteToken(rawInput) {
    const raw = String(rawInput || '').trim();
    if (!raw) return { id: '', code: '' };
    if (raw.includes('camp=') || raw.includes('cid=')) {
      try {
        const normalized = raw.replace('#', '?');
        const u = new URL(normalized.startsWith('http') ? normalized : 'https://x.local/' + normalized.replace(/^\?/, '?'));
        const c = u.searchParams.get('camp') || '';
        const cid = u.searchParams.get('cid') || '';
        return { id: cid.trim(), code: c.trim().toUpperCase() };
      } catch (e) {
        const mCid = raw.match(/cid=([A-Za-z0-9_-]+)/);
        const mCamp = raw.match(/camp=([A-Za-z0-9_-]+)/);
        return { id: mCid ? mCid[1] : '', code: mCamp ? mCamp[1].toUpperCase() : '' };
      }
    }
    if (raw.startsWith('camp_')) return { id: raw, code: '' };
    return { id: '', code: raw.toUpperCase() };
  }

  async function joinCampaignByCode(rawCode) {
    const { id: targetId, code } = extractInviteToken(rawCode);
    if (!targetId && !code) return { ok: false, reason: 'Cole o link de convite ou o código da campanha.' };
    const actor = getActor();

    let found = null;
    let firestoreErrCode = '';
    if (mode === 'firebase' && db) {
      try {
        if (targetId) {
          const doc = await db.collection('ordem_campaigns').doc(targetId).get();
          if (doc.exists) found = { id: doc.id, ...doc.data(), _cloudSynced: true };
        }
        if (!found && code) {
          const snap = await db.collection('ordem_campaigns').where('code', '==', code).limit(1).get();
          if (!snap.empty) {
            const doc = snap.docs[0];
            found = { id: doc.id, ...doc.data(), _cloudSynced: true };
          }
        }
      } catch (e) {
        firestoreErrCode = (e && e.code) || 'error';
        console.warn('[OrdemFirebase] joinCampaignByCode firestore err:', e);
      }
    }

    const local = readLocalJson(CAMPAIGNS_KEY);
    if (!found) {
      found = local.find((c) => (targetId && c.id === targetId) || (code && (c.code || '').toUpperCase() === code)) || null;
    }
    if (!found) {
      if (firestoreErrCode === 'permission-denied') {
        const msg = !currentUser
          ? 'Entre com sua conta Google primeiro para acessar campanhas online.'
          : 'Sem permissão no Firestore para ler esta campanha. Verifique as regras do banco ou peça ao Mestre para confirmar que a campanha está sincronizada na nuvem.';
        return { ok: false, reason: msg, needsAuth: !currentUser };
      }
      const hint = !currentUser
        ? ' Se a campanha foi criada online por outro jogador, entre com sua conta Google ou peça ao Mestre para confirmar o link.'
        : ' Verifique se o Mestre está conectado na nuvem e se o link/código está correto.';
      return { ok: false, reason: 'Campanha não encontrada.' + hint, needsAuth: !currentUser };
    }

    if (!(found.memberUids || []).includes(actor.uid)) {
      found.memberUids = [...(found.memberUids || []), actor.uid];
      found.members = [...(found.members || []), { uid: actor.uid, name: actor.name, role: 'jogador' }];
      found.updatedAt = Date.now();
    }

    let writeErr = '';
    if (mode === 'firebase' && db) {
      try {
        await db.collection('ordem_campaigns').doc(found.id).set({
          memberUids: found.memberUids,
          members: found.members,
          updatedAt: found.updatedAt
        }, { merge: true });
        found._cloudSynced = true;
      } catch (e) {
        writeErr = (e && e.code) || 'error';
        console.warn('[OrdemFirebase] joinCampaignByCode write err:', e);
      }
    }

    const idx = local.findIndex((c) => c.id === found.id);
    if (idx >= 0) local[idx] = found;
    else local.unshift(found);
    writeLocalJson(CAMPAIGNS_KEY, local);

    return { ok: true, campaign: found, cloudWriteError: writeErr };
  }

  async function updateCampaign(campaignId, patch) {
    const now = Date.now();
    const cleanPatch = cleanForFirestore({ ...patch, updatedAt: now });
    const local = readLocalJson(CAMPAIGNS_KEY);
    const idx = local.findIndex((c) => c.id === campaignId);
    if (idx >= 0) {
      local[idx] = { ...local[idx], ...cleanPatch };
      writeLocalJson(CAMPAIGNS_KEY, local);
    }

    let cloudError = '';
    if (mode === 'firebase' && db) {
      try {
        await db.collection('ordem_campaigns').doc(campaignId).set(cleanPatch, { merge: true });
        if (idx >= 0) {
          local[idx]._cloudSynced = true;
          writeLocalJson(CAMPAIGNS_KEY, local);
        }
      } catch (e) {
        cloudError = (e && (e.code || e.message)) || 'erro';
        console.warn('[OrdemFirebase] updateCampaign err:', e);
      }
    }
    return idx >= 0 ? { ...local[idx], _cloudError: cloudError } : null;
  }

  async function deleteCampaign(campaignId) {
    writeLocalJson(CAMPAIGNS_KEY, readLocalJson(CAMPAIGNS_KEY).filter((c) => c.id !== campaignId));
    if (mode === 'firebase' && db) {
      try {
        await db.collection('ordem_campaigns').doc(campaignId).delete();
      } catch (e) { /* ignore */ }
    }
  }

  function subscribeCampaign(campaignId, onUpdate) {
    if (mode === 'firebase' && db) {
      try {
        return db.collection('ordem_campaigns').doc(campaignId).onSnapshot((doc) => {
          if (doc.exists) {
            const data = { id: doc.id, ...doc.data(), _cloudSynced: true };
            const local = readLocalJson(CAMPAIGNS_KEY);
            const idx = local.findIndex((c) => c.id === data.id);
            if (idx >= 0) local[idx] = data;
            else local.unshift(data);
            writeLocalJson(CAMPAIGNS_KEY, local);
            onUpdate(data);
          }
        }, (err) => {
          console.warn('[OrdemFirebase] subscribeCampaign err:', err);
        });
      } catch (e) { /* fallback */ }
    }
    return () => {};
  }

  async function mutateCampaign(campaignId, mutator) {
    const now = Date.now();
    const local = readLocalJson(CAMPAIGNS_KEY);
    const idx = local.findIndex((c) => c.id === campaignId);
    if (idx >= 0) {
      const localPatch = mutator(local[idx]) || {};
      const cleanLocal = cleanForFirestore({ ...localPatch, updatedAt: now });
      local[idx] = { ...local[idx], ...cleanLocal };
      writeLocalJson(CAMPAIGNS_KEY, local);
    }

    let cloudError = '';
    if (mode === 'firebase' && db && typeof db.runTransaction === 'function') {
      try {
        const ref = db.collection('ordem_campaigns').doc(campaignId);
        const mergedDoc = await db.runTransaction(async (tx) => {
          const snap = await tx.get(ref);
          const current = snap.exists ? { id: snap.id, ...snap.data() } : (idx >= 0 ? local[idx] : { id: campaignId });
          const txPatch = mutator(current) || {};
          const cleanTx = cleanForFirestore({ ...txPatch, updatedAt: Date.now() });
          tx.set(ref, cleanTx, { merge: true });
          return { ...current, ...cleanTx, _cloudSynced: true };
        });
        if (mergedDoc) {
          const curLocal = readLocalJson(CAMPAIGNS_KEY);
          const cIdx = curLocal.findIndex((c) => c.id === campaignId);
          if (cIdx >= 0) curLocal[cIdx] = mergedDoc;
          else curLocal.unshift(mergedDoc);
          writeLocalJson(CAMPAIGNS_KEY, curLocal);
          return { ...mergedDoc, _cloudError: '' };
        }
      } catch (e) {
        cloudError = (e && (e.code || e.message)) || 'erro';
        console.warn('[OrdemFirebase] mutateCampaign tx err:', e);
      }
    } else if (idx >= 0) {
      return updateCampaign(campaignId, local[idx]);
    }
    const latestLocal = readLocalJson(CAMPAIGNS_KEY).find((c) => c.id === campaignId);
    return latestLocal ? { ...latestLocal, _cloudError: cloudError } : null;
  }

  async function appendCampaignRoll(campaignId, entry, maxRolls = 50) {
    return mutateCampaign(campaignId, (camp) => {
      const prev = Array.isArray(camp.rolls) ? camp.rolls : [];
      if (prev.some((r) => r.id && entry.id && r.id === entry.id)) return {};
      return { rolls: [entry, ...prev].slice(0, maxRolls) };
    });
  }

  async function syncAgentToCampaigns(character) {
    if (!character || !character.id) return;
    const camps = readLocalJson(CAMPAIGNS_KEY);
    for (const camp of camps) {
      const agents = camp.agents || [];
      if (agents.some((a) => a.id === character.id)) {
        await mutateCampaign(camp.id, (freshCamp) => {
          const curAgents = Array.isArray(freshCamp.agents) ? freshCamp.agents : [];
          const idx = curAgents.findIndex((a) => a.id === character.id);
          if (idx < 0) return {};
          const nextAgents = [...curAgents];
          nextAgents[idx] = { ...nextAgents[idx], ...character, syncedAt: Date.now() };
          return { agents: nextAgents };
        });
      }
    }
  }

  window.OrdemFirebase = {
    init,
    signInWithGoogle,
    signOut,
    onAuthChange,
    listCharacters,
    saveCharacter,
    deleteCharacter,
    syncLocalToCloud,
    getStatus,
    getActor,
    listCustomCreatures,
    saveCustomCreature,
    deleteCustomCreature,
    listCampaigns,
    createCampaign,
    joinCampaignByCode,
    updateCampaign,
    mutateCampaign,
    appendCampaignRoll,
    deleteCampaign,
    subscribeCampaign,
    syncAgentToCampaigns
  };
})();
