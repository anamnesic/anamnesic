import { useState, useEffect } from 'react';
import { subscribeToCollection, addDocument, setDocument, removeDocument } from '../services/firestore';

/**
 * Hook for real-time Firestore collection with CRUD operations.
 * Falls back to localStorage when Firebase is not configured.
 */
export function useCollection(collectionName, constraints = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    const unsubscribe = subscribeToCollection(
      collectionName,
      constraints,
      (docs) => {
        setData(docs);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, [collectionName]);

  const add = async (doc) => {
    const id = await addDocument(collectionName, doc);
    return id;
  };

  const update = async (id, updates) => {
    await setDocument(collectionName, id, updates);
  };

  const remove = async (id) => {
    await removeDocument(collectionName, id);
  };

  return { data, loading, error, add, update, remove };
}
