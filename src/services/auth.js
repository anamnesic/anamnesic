import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, firebaseConfigured } from '../lib/firebase';
import { getData, setData, generateId } from '../utils/helpers';

// ── Fallback de autenticação via localStorage ─────────────────────────────────
const LS_USER_KEY = 'ck_auth_user';

function getLocalUser() {
  try { return JSON.parse(localStorage.getItem(LS_USER_KEY)); } catch { return null; }
}
function setLocalUser(user) {
  localStorage.setItem(LS_USER_KEY, JSON.stringify(user));
}
function clearLocalUser() {
  localStorage.removeItem(LS_USER_KEY);
}

// ── Auth functions ────────────────────────────────────────────────────────────

export async function loginWithEmail(email, password) {  if (!firebaseConfigured) {
    // Fallback: qualquer login funciona em modo local
    const user = { uid: generateId(), email, displayName: email.split('@')[0] };
    setLocalUser(user);
    window.dispatchEvent(new Event('_lsauth_change'));
    return user;
  }
  const { user } = await signInWithEmailAndPassword(auth, email, password);
  return user;
}

export async function registerWithEmail(email, password, name, role = 'doctor', specialty = '') {
  if (!firebaseConfigured) {
    const user = { uid: generateId(), email, displayName: name };
    setLocalUser(user);
    const users = getData('users');
    setData('users', [...users, { id: user.uid, name, email, role, specialty, createdAt: new Date().toISOString() }]);
    window.dispatchEvent(new Event('_lsauth_change'));
    return user;
  }
  const { user } = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(user, { displayName: name });
  await setDoc(doc(db, 'users', user.uid), {
    name, email, role, specialty,
    createdAt: serverTimestamp(), updatedAt: serverTimestamp(),
  });
  return user;
}

export async function logout() {
  if (!firebaseConfigured) {
    clearLocalUser();
    window.dispatchEvent(new Event('_lsauth_change'));
    return;
  }
  await signOut(auth);
}

export function onAuthChange(callback) {
  if (!firebaseConfigured) {
    // Emite estado atual imediatamente e escuta mudanças
    const emit = () => callback(getLocalUser());
    emit();
    window.addEventListener('_lsauth_change', emit);
    return () => window.removeEventListener('_lsauth_change', emit);
  }
  return onAuthStateChanged(auth, callback);
}

export async function getUserProfile(uid) {
  if (!firebaseConfigured) {
    const users = getData('users');
    return users.find(u => u.id === uid) || null;
  }
  const snap = await getDoc(doc(db, 'users', uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function ensureUserProfile(user) {
  if (!firebaseConfigured) {
    const users = getData('users');
    const existing = users.find(u => u.id === user.uid);
    if (existing) return existing;
    const profile = {
      id: user.uid,
      name: user.displayName || user.email?.split('@')[0] || 'Usuário',
      email: user.email,
      role: 'doctor',
      specialty: 'Medicina Ocupacional',
    };
    setData('users', [...users, profile]);
    return profile;
  }
  const profile = await getUserProfile(user.uid);
  if (profile) return profile;
  const data = {
    name: user.displayName || user.email.split('@')[0],
    email: user.email,
    role: 'doctor',
    specialty: 'Medicina Ocupacional',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', user.uid), data);
  return { id: user.uid, ...data };
}
