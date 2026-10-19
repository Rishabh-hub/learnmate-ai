import { useEffect, useState } from 'react';
import { collection, limit, onSnapshot, orderBy, query } from 'firebase/firestore';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';

// Live list of documents in users/{uid}/{name}.
export function useCollection(name, { orderField, direction = 'desc', limitTo } = {}) {
  const { user } = useAuth();
  const [state, setState] = useState({ data: [], loading: true, error: null });

  useEffect(() => {
    if (!user) return undefined;

    const constraints = [];
    if (orderField) constraints.push(orderBy(orderField, direction));
    if (limitTo) constraints.push(limit(limitTo));

    return onSnapshot(
      query(collection(db, 'users', user.uid, name), ...constraints),
      (snapshot) => setState({ data: snapshot.docs.map((item) => ({ id: item.id, ...item.data() })), loading: false, error: null }),
      (error) => {
        console.error(`Could not load ${name}:`, error);
        setState((current) => ({ ...current, loading: false, error: 'Could not load your data. Check your connection and try again.' }));
      },
    );
  }, [user, name, orderField, direction, limitTo]);

  return state;
}
