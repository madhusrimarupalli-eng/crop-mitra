import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { isSupabaseConfigured, supabase } from '../services/supabase';
import { fetchUserProfile, updateUserProfile } from '../services/dataService';
import { UserProfile } from '../types';

const DEMO_SESSION_KEY = 'agripredict_demo_session_v1';

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  isDemo: boolean;
}

interface AuthContextValue {
  user: AuthUser | null;
  profile: UserProfile | null;
  loading: boolean;
  isSupabaseReady: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (params: {
    email: string;
    password: string;
    fullName: string;
    farmName?: string;
    location?: string;
  }) => Promise<void>;
  signInDemo: () => Promise<void>;
  signOut: () => Promise<void>;
  saveProfile: (next: UserProfile) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const DEMO_USER: AuthUser = {
  id: 'demo-farmer-001',
  email: 'farmer@agripredict.demo',
  name: 'Ramesh Patil',
  isDemo: true,
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfileFor = useCallback(async (authUser: AuthUser) => {
    try {
      const p = await fetchUserProfile(authUser.id, authUser.email, authUser.name);
      setProfile(p);
    } catch (err) {
      console.error('Failed loading profile:', err);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function init() {
      if (isSupabaseConfigured && supabase) {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.user && active) {
          const authUser: AuthUser = {
            id: session.user.id,
            email: session.user.email || '',
            name:
              (session.user.user_metadata?.full_name as string) ||
              session.user.email?.split('@')[0] ||
              'Farmer',
            isDemo: false,
          };
          setUser(authUser);
          await loadProfileFor(authUser);
        }

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
          if (!active) return;
          if (newSession?.user) {
            const authUser: AuthUser = {
              id: newSession.user.id,
              email: newSession.user.email || '',
              name:
                (newSession.user.user_metadata?.full_name as string) ||
                newSession.user.email?.split('@')[0] ||
                'Farmer',
              isDemo: false,
            };
            setUser(authUser);
            await loadProfileFor(authUser);
          } else {
            const localDemo = localStorage.getItem(DEMO_SESSION_KEY);
            if (!localDemo) {
              setUser(null);
              setProfile(null);
            }
          }
        });

        setLoading(false);
        return () => subscription.unsubscribe();
      } else {
        const savedDemo = localStorage.getItem(DEMO_SESSION_KEY);
        if (savedDemo && active) {
          const parsed = JSON.parse(savedDemo) as AuthUser;
          setUser(parsed);
          await loadProfileFor(parsed);
        }
        setLoading(false);
      }
    }

    init();
    return () => {
      active = false;
    };
  }, [loadProfileFor]);

  const signIn = async (email: string, password: string) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw new Error(error.message);
      if (data.user) {
        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || email,
          name: (data.user.user_metadata?.full_name as string) || email.split('@')[0],
          isDemo: false,
        };
        setUser(authUser);
        await loadProfileFor(authUser);
      }
      return;
    }

    // Local Demo Auth fallback
    const localUser: AuthUser = {
      id: `demo-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      email,
      name: email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
      isDemo: true,
    };
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(localUser));
    setUser(localUser);
    await loadProfileFor(localUser);
  };

  const signUp = async ({
    email,
    password,
    fullName,
    farmName,
    location,
  }: {
    email: string;
    password: string;
    fullName: string;
    farmName?: string;
    location?: string;
  }) => {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
            farm_name: farmName || '',
            location: location || '',
          },
        },
      });
      if (error) throw new Error(error.message);
      if (data.user && data.session) {
        const authUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || email,
          name: fullName,
          isDemo: false,
        };
        setUser(authUser);
        await loadProfileFor(authUser);
      }
      return;
    }

    // Local Demo Registration fallback
    const localUser: AuthUser = {
      id: `demo-${email.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
      email,
      name: fullName,
      isDemo: true,
    };
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(localUser));
    setUser(localUser);
    const createdProfile = await fetchUserProfile(localUser.id, email, fullName);
    const enriched = await updateUserProfile({
      ...createdProfile,
      full_name: fullName,
      farm_name: farmName || createdProfile.farm_name,
      location: location || createdProfile.location,
    });
    setProfile(enriched);
  };

  const signInDemo = async () => {
    localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(DEMO_USER));
    setUser(DEMO_USER);
    await loadProfileFor(DEMO_USER);
  };

  const signOut = async () => {
    if (isSupabaseConfigured && supabase && user && !user.isDemo) {
      await supabase.auth.signOut();
    }
    localStorage.removeItem(DEMO_SESSION_KEY);
    setUser(null);
    setProfile(null);
  };

  const saveProfile = async (next: UserProfile) => {
    const saved = await updateUserProfile(next);
    setProfile(saved);
    if (user) {
      const updatedUser = { ...user, name: saved.full_name || user.name };
      setUser(updatedUser);
      if (user.isDemo) {
        localStorage.setItem(DEMO_SESSION_KEY, JSON.stringify(updatedUser));
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        isSupabaseReady: isSupabaseConfigured,
        signIn,
        signUp,
        signInDemo,
        signOut,
        saveProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
