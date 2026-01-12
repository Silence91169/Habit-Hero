"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';

interface UserData {
  id: string;
  email: string | null;
  username: string;
  avatar_url: string | null;
  created_at: string;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  userData: UserData | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, username: string) => Promise<void>;
  logout: () => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateUsername: (username: string) => Promise<void>;
    updateUserPhoto: (photoURL: string) => Promise<void>;
    updateProfile: (data: Partial<UserData & { date_of_birth?: string; height?: number; weight?: number }>) => Promise<void>;
  }


const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user.id);
      }
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user.id);
      } else {
        setUserData(null);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserData = async (userId: string) => {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    
    if (data) {
      setUserData(data as UserData);
    }
  };

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const signup = async (email: string, password: string, username: string) => {
    const { data, error } = await supabase.auth.signUp({ 
      email, 
      password,
      options: {
        data: { username }
      }
    });
    if (error) throw error;

    if (data.user) {
      const newUserData: UserData = {
        id: data.user.id,
        email: data.user.email ?? null,
        username,
        avatar_url: null,
        created_at: new Date().toISOString(),
      };
      
      await supabase.from('profiles').upsert(newUserData);
      setUserData(newUserData);
    }
  };

    const logout = async () => {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      setUserData(null);
      localStorage.clear();
      window.location.href = '/login';
    };

  const loginWithGoogle = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard`
      }
    });
    if (error) throw error;
  };

  const resetPassword = async (email: string) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    if (error) throw error;
  };

  const updateUsername = async (username: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ username })
      .eq('id', user.id);
    if (error) throw error;
    setUserData(prev => prev ? { ...prev, username } : null);
  };

  const updateUserPhoto = async (photoURL: string) => {
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update({ avatar_url: photoURL })
      .eq('id', user.id);
    if (error) throw error;
    setUserData(prev => prev ? { ...prev, avatar_url: photoURL } : null);
  };

  const updateProfile = async (data: any) => {
    if (!user) return;
    const { error } = await supabase
      .from('profiles')
      .update(data)
      .eq('id', user.id);
    if (error) throw error;
    setUserData(prev => prev ? { ...prev, ...data } : null);
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      userData,
      loading,
      login,
      signup,
      logout,
      loginWithGoogle,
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
