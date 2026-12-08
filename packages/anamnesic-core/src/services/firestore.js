import {
  collection, doc, addDoc, updateDoc, deleteDoc, getDoc,
  getDocs, query, where, orderBy, onSnapshot, serverTimestamp,
  writeBatch,
} from 'firebase/firestore';
import { db, firebaseConfigured } from '../lib/firebase';
import { getData, setData, generateId } from '../utils/helpers';

// Generic CRUD operations for Firestore with localStorage fallback

export async function addDocument(collectionName, data) {
  if (!firebaseConfigured) {
    return addToLocalStorage(collectionName, data);
  }
  try {
    const ref = await addDoc(collection(db, collectionName), {
      ...data,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    return addToLocalStorage(collectionName, data);
  }
}

function addToLocalStorage(collectionName, data) {
  console.log(`Using localStorage for ${collectionName}`);
  const id = generateId();
  const existing = getData(collectionName);
  const newData = { id, ...data, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
  setData(collectionName, [...existing, newData]);
  window.dispatchEvent(new Event('_lschange_' + collectionName));
  return id;
}

export async function setDocument(collectionName, id, data) {
  if (!firebaseConfigured) {
    return updateInLocalStorage(collectionName, id, data);
  }
  try {
    await updateDoc(doc(db, collectionName, id), {
      ...data,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    updateInLocalStorage(collectionName, id, data);
  }
}

function updateInLocalStorage(collectionName, id, data) {
  const existing = getData(collectionName);
  const updated = existing.map(item => item.id === id ? { ...item, ...data, updatedAt: new Date().toISOString() } : item);
  setData(collectionName, updated);
  window.dispatchEvent(new Event('_lschange_' + collectionName));
}

export async function removeDocument(collectionName, id) {
  if (!firebaseConfigured) {
    return removeFromLocalStorage(collectionName, id);
  }
  try {
    await deleteDoc(doc(db, collectionName, id));
  } catch (err) {
    removeFromLocalStorage(collectionName, id);
  }
}

function removeFromLocalStorage(collectionName, id) {
  const existing = getData(collectionName);
  setData(collectionName, existing.filter(item => item.id !== id));
  window.dispatchEvent(new Event('_lschange_' + collectionName));
}

export async function getDocument(collectionName, id) {
  if (!firebaseConfigured) {
    const existing = getData(collectionName);
    return existing.find(d => d.id === id) || null;
  }
  try {
    const snap = await getDoc(doc(db, collectionName, id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  } catch (err) {
    const existing = getData(collectionName);
    return existing.find(d => d.id === id) || null;
  }
}

export async function getDocuments(collectionName, constraints = []) {
  if (!firebaseConfigured) return getData(collectionName);
  try {
    const q = query(collection(db, collectionName), ...constraints);
    const snap = await getDocs(q);
    return snap.docs.map(d => ({ id: d.id, ...d.data() }));
  } catch (err) {
    return getData(collectionName);
  }
}

export function subscribeToCollection(collectionName, constraints = [], callback) {
  let unsubscribed = false;

  const useFallback = () => {
    callback(getData(collectionName));
    const handler = () => {
      if (!unsubscribed) callback(getData(collectionName));
    };
    window.addEventListener('_lschange_' + collectionName, handler);
    return () => {
      unsubscribed = true;
      window.removeEventListener('_lschange_' + collectionName, handler);
    };
  };

  // Pula Firestore completamente se não configurado
  if (!firebaseConfigured) {
    console.log(`Firebase não configurado — usando localStorage para ${collectionName}`);
    return useFallback();
  }

  try {
    const q = query(collection(db, collectionName), ...constraints);
    const unsub = onSnapshot(
      q,
      (snap) => {
        if (!unsubscribed) callback(snap.docs.map(d => ({ id: d.id, ...d.data() })));
      },
      (error) => {
        console.warn(`Firestore error (${collectionName}), usando localStorage:`, error.message);
        if (!unsubscribed) useFallback();
      }
    );
    return () => {
      unsubscribed = true;
      try { unsub(); } catch (_) {}
    };
  } catch (err) {
    console.log(`Firestore indisponível — usando localStorage para ${collectionName}`);
    return useFallback();
  }
}

export async function batchWrite(operations) {
  if (!firebaseConfigured) {
    for (const op of operations) {
      if (op.type === 'set' || op.type === 'update') updateInLocalStorage(op.collection, op.id, op.data);
      else if (op.type === 'delete') removeFromLocalStorage(op.collection, op.id);
    }
    return;
  }
  try {
    const batch = writeBatch(db);
    for (const op of operations) {
      const ref = doc(db, op.collection, op.id);
      if (op.type === 'set') batch.set(ref, { ...op.data, updatedAt: serverTimestamp() });
      if (op.type === 'update') batch.update(ref, { ...op.data, updatedAt: serverTimestamp() });
      if (op.type === 'delete') batch.delete(ref);
    }
    await batch.commit();
  } catch (err) {
    for (const op of operations) {
      if (op.type === 'set' || op.type === 'update') updateInLocalStorage(op.collection, op.id, op.data);
      else if (op.type === 'delete') removeFromLocalStorage(op.collection, op.id);
    }
  }
}

// Re-export useful Firestore utilities
export { where, orderBy, serverTimestamp, collection, doc };
