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
        }
        if (typeof window.firebase.auth === 'function') {
          auth = window.firebase.auth();
          currentUser = auth.currentUser || null;
          auth.onAuthStateChanged((user) => {
            currentUser = user || null;
            notifyAuthListeners();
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
        await col.doc(record.id).set(record, { merge: true });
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

  window.OrdemFirebase = {
    init,
    signInWithGoogle,
    signOut,
    onAuthChange,
    listCharacters,
    saveCharacter,
    deleteCharacter,
    syncLocalToCloud,
    getStatus
  };
})();
