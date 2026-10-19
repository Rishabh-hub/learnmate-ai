import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db, firebaseReady } from '../lib/firebase';
import { createUserProfile } from '../services/userService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(firebaseReady);
  const signingUp = useRef(false);

  useEffect(() => {
    if (!firebaseReady) return undefined;

    let stopProfileListener = () => {};

    const stopAuthListener = onAuthStateChanged(auth, (firebaseUser) => {
      stopProfileListener();
      setUser(firebaseUser);

      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }

      stopProfileListener = onSnapshot(
        doc(db, 'users', firebaseUser.uid),
        (snapshot) => {
          if (snapshot.exists()) {
            setProfile(snapshot.data());
          } else {
            setProfile(null);
            // Repairs accounts whose profile write failed during signup.
            if (!signingUp.current) {
              createUserProfile(firebaseUser.uid, {
                name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
                email: firebaseUser.email,
                photoURL: firebaseUser.photoURL,
              }).catch((error) => console.error('Profile repair failed:', error));
            }
          }
          setLoading(false);
        },
        (error) => {
          console.error('Profile listener failed:', error);
          setLoading(false);
        },
      );
    });

    return () => {
      stopProfileListener();
      stopAuthListener();
    };
  }, []);

  const signup = useCallback(async ({ name, email, password }) => {
    signingUp.current = true;
    try {
      const credential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(credential.user, { displayName: name });
      await createUserProfile(credential.user.uid, {
        name,
        email,
        photoURL: credential.user.photoURL,
      });
    } finally {
      signingUp.current = false;
    }
  }, []);

  const login = useCallback(
    (email, password) => signInWithEmailAndPassword(auth, email, password),
    [],
  );

  const logout = useCallback(() => signOut(auth), []);

  const value = useMemo(
    () => ({ user, profile, loading, signup, login, logout }),
    [user, profile, loading, signup, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
