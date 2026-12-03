import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import {
  getAuth,
  signInAnonymously,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  getDocs,
  deleteDoc
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyCHqquSLjVFoZLND22LMGqT7a1sDMrDQB8",
  authDomain: "ordem-paranormal-dbb9b.firebaseapp.com",
  projectId: "ordem-paranormal-dbb9b",
  storageBucket: "ordem-paranormal-dbb9b.firebasestorage.app",
  messagingSenderId: "495905905674",
  appId: "1:495905905674:web:7f606c5acacb2b38ff53f3"
};

const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
const db = getFirestore(appInstance());

function appInstance() {
  return firebaseApp;
}

const LOCAL_KEY = "ordem_base_v13_agents";
let currentUser = null;

function readLocal() {
  try {
    const raw = localStorage.getItem(LOCAL_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocal(list) {
  localStorage.setItem(LOCAL_KEY, JSON.stringify(list));
}

function setCloudUi(status, label) {
  const dot = document.getElementById("cloudDot");
  const txt = document.getElementById("cloudText");
  if (dot) dot.className = "dot " + status;
  if (txt) txt.textContent = label;
}

export const CloudStore = {
  getUser() {
    return currentUser;
  },

  async saveAgent(agent) {
    const current = readLocal();
    const idx = current.findIndex((a) => a.id === agent.id);
    if (idx >= 0) current[idx] = agent;
    else current.unshift(agent);
    writeLocal(current);

    if (!currentUser) return;
    try {
      await setDoc(doc(db, "usuarios", currentUser.uid, "agentes", agent.id), agent);
      setCloudUi("ok", currentUser.email || `Anônimo (${currentUser.uid.slice(0, 6)})`);
    } catch (err) {
      console.warn("Firestore save fallback:", err);
      setCloudUi("err", "Cache Local");
    }
  },

  async deleteAgent(agentId) {
    const filtered = readLocal().filter((a) => a.id !== agentId);
    writeLocal(filtered);

    if (!currentUser) return;
    try {
      await deleteDoc(doc(db, "usuarios", currentUser.uid, "agentes", agentId));
    } catch (err) {
      console.warn("Firestore delete fallback:", err);
    }
  },

  async loadAgents() {
    if (!currentUser) return readLocal();
    try {
      const snap = await getDocs(collection(db, "usuarios", currentUser.uid, "agentes"));
      const list = [];
      snap.forEach((d) => list.push(d.data()));
      if (list.length > 0) {
        writeLocal(list);
        return list;
      }
      return readLocal();
    } catch (err) {
      console.warn("Firestore load fallback:", err);
      setCloudUi("err", "Cache Local");
      return readLocal();
    }
  },

  async signInEmail(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  },

  async signUpEmail(email, password) {
    return createUserWithEmailAndPassword(auth, email, password);
  },

  async signOutUser() {
    return signOut(auth);
  }
};

window.CloudStore = CloudStore;

onAuthStateChanged(auth, async (user) => {
  if (user) {
    currentUser = user;
    const label = user.email ? user.email : `Anônimo (${user.uid.slice(0, 6)})`;
    setCloudUi("ok", label);
    const btn = document.getElementById("btnAccount");
    if (btn) btn.textContent = user.isAnonymous ? "Conta / Firebase" : "Conta Ativa";
    const banner = document.getElementById("accountBanner");
    if (banner) {
      banner.textContent = `Usuário ativo: ${label} — Fichas isoladas em usuarios/${user.uid}/agentes.`;
    }
    if (window.App && typeof window.App.onCloudReady === "function") {
      await window.App.onCloudReady();
    }
  } else {
    currentUser = null;
    try {
      await signInAnonymously(auth);
    } catch {
      setCloudUi("err", "Modo Local");
      if (window.App && typeof window.App.onCloudReady === "function") {
        await window.App.onCloudReady();
      }
    }
  }
});
