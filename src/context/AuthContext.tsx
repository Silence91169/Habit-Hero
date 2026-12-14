"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from 'firebase/auth';
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  sendPasswordResetEmail,
  onAuthStateChanged,
  GithubAuthProvider,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '@/firebase/firebaseConfig';

export interface UserData {
  id: string;
  email: string | null;
  username: string;
  avatar_url: string | null;
  created_at: string;
  date_of_birth?: string | null;
  height?: number | null;
  weight?: number | null;
  xp?: number;
  level?: number;
}

interface AuthContextType {
  user: User | null;
  session: null;
  userData: UserData | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  loginWithGitHub: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUsername: (username: string) => Promise<void>;
  updateUserPhoto: (photoURL: string) => Promise<void>;
  updateProfile: (data: Partial<UserData>) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (userId: string) => {
    const ref = doc(db, 'profiles', userId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      setUserData(snap.data() as UserData);
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await fetchUserData(firebaseUser.uid);
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email: string, password: string, username: string) => {
    const { user: newUser } = await createUserWithEmailAndPassword(auth, email, password);
    const newUserData: UserData = {
      id: newUser.uid,
      email: newUser.email ?? null,
      username,
      avatar_url: null,
      created_at: new Date().toISOString(),
    };
    await setDoc(doc(db, 'profiles', newUser.uid), { ...newUserData, xp: 0, level: 1 });
    setUserData(newUserData);
  };

  const logout = async () => {
    await signOut(auth);
    setUserData(null);
    localStorage.clear();
    window.location.href = '/login';
  };

  const createProfileIfMissing = async (firebaseUser: User) => {
    const ref = doc(db, 'profiles', firebaseUser.uid);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      const newUserData: UserData = {
        id: firebaseUser.uid,
        email: firebaseUser.email ?? null,
        username: firebaseUser.displayName ?? firebaseUser.email ?? '',
        avatar_url: firebaseUser.photoURL ?? null,
        created_at: new Date().toISOString(),
      };
      await setDoc(ref, { ...newUserData, xp: 0, level: 1 });
      setUserData(newUserData);
    } else {
      setUserData(snap.data() as UserData);
    }
  };

  const loginWithGoogle = async () => {
    const { user: firebaseUser } = await signInWithPopup(auth, googleProvider);
    await createProfileIfMissing(firebaseUser);
  };

  const loginWithGitHub = async () => {
    const githubProvider = new GithubAuthProvider();
    const { user: firebaseUser } = await signInWithPopup(auth, githubProvider);
    await createProfileIfMissing(firebaseUser);
  };

  const resetPassword = async (email: string) => {
    await sendPasswordResetEmail(auth, email);
  };

  const updateUsername = async (username: string) => {
    if (!user) return;
    await updateDoc(doc(db, 'profiles', user.uid), { username });
    setUserData(prev => prev ? { ...prev, username } : null);
  };

  const updateUserPhoto = async (photoURL: string) => {
    if (!user) return;
    await updateDoc(doc(db, 'profiles', user.uid), { avatar_url: photoURL });
    setUserData(prev => prev ? { ...prev, avatar_url: photoURL } : null);
  };

  const updateProfile = async (data: Partial<UserData>) => {
    if (!user) return;
    await updateDoc(doc(db, 'profiles', user.uid), data);
    setUserData(prev => prev ? { ...prev, ...data } : null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      session: null,
      userData,
      loading,
      login,
      signup,
      logout,
      loginWithGoogle,
      loginWithGitHub,
      resetPassword,
      updateUsername,
      updateUserPhoto,
      updateProfile,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
