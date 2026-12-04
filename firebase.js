/**
 * firebase.js — Adaptador de Persistência Firebase + Fallback Local
 *
 * Este arquivo foi isolado para que você possa reciclar facilmente a configuração
 * e as funções do seu projeto Firebase antigo. Basta preencher `FIREBASE_CONFIG`
 * abaixo (ou importar o SDK modular/compat no index.html) mantendo a interface
 * `window.OrdemFirebase`.
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'ordem_paranormal_cris_agents_v1';
  const CONFIG_KEY = 'ordem_paranormal_cris_firebase_cfg_v1';

  // Cole aqui a configuração do seu projeto Firebase ou configure pela interface do app
  const DEFAULT_FIREBASE_CONFIG = {
    apiKey: 'AIzaSyCHqquSLjVFoZLND22LMGqT7a1sDMrDQB8',
    authDomain: 'ordem-paranormal-dbb9b.firebaseapp.com',
    projectId: 'ordem-paranormal-dbb9b',
    storageBucket: 'ordem-paranormal-dbb9b.firebasestorage.app',
    messagingSenderId: '495905905674',
    appId: '1:495905905674:web:7f606c5acacb2b38ff53f3'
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

  function loadSavedConfig() {
    const raw = safeGetStorage(CONFIG_KEY);
    if (!raw) return { ...DEFAULT_FIREBASE_CONFIG };
    try {
      const parsed = JSON.parse(raw);
      return { ...DEFAULT_FIREBASE_CONFIG, ...parsed };
    } catch (e) {
      return { ...DEFAULT_FIREBASE_CONFIG };
    }
  }

  let firebaseConfig = loadSavedConfig();
  let db = null;
  let auth = null;
  let currentUser = null;
  let mode = 'local'; // 'local' | 'firebase'
  let memoryFallback = [];

  function isConfigValid(cfg) {
    return Boolean(cfg && cfg.apiKey && cfg.projectId);
  }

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

  async function init(customConfig) {
    if (customConfig && typeof customConfig === 'object') {
      firebaseConfig = { ...firebaseConfig, ...customConfig };
      safeSetStorage(CONFIG_KEY, JSON.stringify(firebaseConfig));
    }

    if (isConfigValid(firebaseConfig) && typeof window.firebase !== 'undefined') {
      try {
        if (!window.firebase.apps || window.firebase.apps.length === 0) {
          window.firebase.initializeApp(firebaseConfig);
        }
        if (typeof window.firebase.firestore === 'function') {
          db = window.firebase.firestore();
        }
        if (typeof window.firebase.auth === 'function') {
          auth = window.firebase.auth();
          currentUser = auth.currentUser || null;
        }
        if (db) {
          mode = 'firebase';
          return { mode, connected: true, user: currentUser };
        }
      } catch (err) {
        console.warn('[OrdemFirebase] Falha ao iniciar Firebase, usando armazenamento local:', err);
      }
    }

    mode = 'local';
    return { mode, connected: false, user: null };
  }

  function getCollectionRef() {
    if (!db) return null;
    const uid = currentUser && currentUser.uid ? currentUser.uid : 'public_agents';
    return db.collection('ordem_agents').doc(uid).collection('sheets');
  }

  async function listCharacters() {
    const localList = readLocalList();
    if (mode === 'firebase' && db) {
      try {
        const snap = await getCollectionRef().orderBy('updatedAt', 'desc').get();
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

    if (mode === 'firebase' && db) {
      try {
        await getCollectionRef().doc(record.id).set(record, { merge: true });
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

    if (mode === 'firebase' && db) {
      try {
        await getCollectionRef().doc(id).delete();
        return { ok: true, mode: 'firebase' };
      } catch (err) {
        console.warn('[OrdemFirebase] Erro ao excluir no Firestore:', err);
        return { ok: true, mode: 'local-fallback', error: err.message };
      }
    }

    return { ok: true, mode: 'local' };
  }

  async function syncLocalToCloud() {
    if (mode !== 'firebase' || !db) {
      return { ok: false, reason: 'Firebase não configurado ou SDK ausente.' };
    }
    const list = readLocalList();
    let count = 0;
    for (const item of list) {
      await getCollectionRef().doc(item.id).set(item, { merge: true });
      count += 1;
    }
    return { ok: true, count };
  }

  function getStatus() {
    return {
      mode,
      hasConfig: isConfigValid(firebaseConfig),
      hasSdk: typeof window.firebase !== 'undefined',
      config: { ...firebaseConfig }
    };
  }

  window.OrdemFirebase = {
    init,
    listCharacters,
    saveCharacter,
    deleteCharacter,
    syncLocalToCloud,
    getStatus
  };
})();
