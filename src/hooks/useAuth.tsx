import { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { getCashSession, openCash as openCashStore, closeCash as closeCashStore } from '@/lib/store';

interface UserData {
  id: string;
  name: string;
  email: string;
  phone?: string;
  supportKey: string;
  avatarUrl?: string;
  role: 'ADMIN' | 'USER';
}

interface AuthState {
  isLoading: boolean;
  isLoggedIn: boolean;
  user: UserData | null;
  cashOpened: boolean;
}

interface AuthContextType extends AuthState {
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  register: (name: string, email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  updateUser: (newData: Partial<UserData>) => Promise<{ success: boolean; error?: string }>;
  updatePassword: (password: string) => Promise<{ success: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ success: boolean; error?: string }>;
  generateSupportKey: () => string;
  openCash: (initialValue: number, operator?: string) => void;
  closeCash: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

function buildUserData(user: any): UserData {
  const metadata = user.user_metadata || {};
  return {
    id: user.id,
    name: metadata.full_name || metadata.name || user.email?.split('@')[0] || 'Operador',
    email: user.email || '',
    phone: metadata.phone || '',
    avatarUrl: metadata.avatarUrl || '',
    role: (metadata.role === 'ADMIN' ? 'ADMIN' : 'USER') as 'ADMIN' | 'USER',
    supportKey: metadata.supportKey || `CHEF-${Math.random().toString(36).substring(2, 7).toUpperCase()}`,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    isLoading: true,
    isLoggedIn: false,
    user: null,
    cashOpened: getCashSession().isOpen,
  });

  const syncUser = useCallback(async (user: any) => {
    if (!user) {
      setState(prev => ({ ...prev, isLoggedIn: false, user: null, isLoading: false }));
      return;
    }

    const userData = buildUserData(user);
    setState(prev => ({
      ...prev,
      isLoggedIn: true,
      user: userData,
      isLoading: false,
      cashOpened: getCashSession().isOpen,
    }));

    const metadata = user.user_metadata || {};
    if (!metadata.supportKey) {
      await supabase.auth.updateUser({
        data: {
          ...metadata,
          supportKey: userData.supportKey,
        },
      });
    }
  }, []);

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user) {
          await syncUser(data.session.user);
        } else {
          setState(prev => ({ ...prev, isLoading: false, isLoggedIn: false, user: null }));
        }
      } catch (error) {
        console.error('Erro ao inicializar auth:', error);
        setState(prev => ({ ...prev, isLoading: false, isLoggedIn: false, user: null }));
      }
    };

    initializeAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (session?.user) {
        await syncUser(session.user);
      } else {
        setState(prev => ({ ...prev, isLoggedIn: false, user: null, cashOpened: getCashSession().isOpen }));
      }
    });

    return () => {
      listener.subscription?.unsubscribe();
    };
  }, [syncUser]);

  const login = useCallback(async (email: string, pass: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password: pass });
      if (error) return { success: false, error: error.message };
      if (data.user) await syncUser(data.user);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error?.message ?? 'Falha ao autenticar' };
    }
  }, [syncUser]);

  const register = useCallback(async (name: string, email: string, pass: string) => {
    try {
      const supportKey = `CHEF-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
      const { data, error } = await supabase.auth.signUp({
        email,
        password: pass,
        options: {
          emailRedirectTo: `${window.location.origin}/login`,
          data: {
            full_name: name,
            role: 'USER',
            supportKey,
          },
        },
      });
      if (error) return { success: false, error: error.message };
      if (data.user) await syncUser(data.user);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error?.message ?? 'Falha ao registrar' };
    }
  }, [syncUser]);

  const logout = useCallback(async () => {
    await supabase.auth.signOut();
    setState({ isLoading: false, isLoggedIn: false, user: null, cashOpened: false });
  }, []);

  const sendPasswordReset = useCallback(async (email: string) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/nova-senha`,
      });
      if (error) return { success: false, error: error.message };
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error?.message ?? 'Falha ao enviar o link' };
    }
  }, []);

  const updateUser = useCallback(async (newData: Partial<UserData>) => {
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: {
          ...newData,
          full_name: newData.name,
          phone: newData.phone,
          avatarUrl: newData.avatarUrl,
          role: newData.role,
        },
      });
      if (error) return { success: false, error: error.message };
      if (data.user) await syncUser(data.user);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error?.message ?? 'Falha ao atualizar perfil' };
    }
  }, [syncUser]);

  const updatePassword = useCallback(async (password: string) => {
    try {
      const { data, error } = await supabase.auth.updateUser({ password });
      if (error) return { success: false, error: error.message };
      if (data.user) await syncUser(data.user);
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error?.message ?? 'Falha ao atualizar senha' };
    }
  }, [syncUser]);

  const openCash = useCallback((initialValue: number, operator?: string) => {
    openCashStore(initialValue, operator);
    setState(prev => ({ ...prev, cashOpened: true }));
  }, []);

  const closeCash = useCallback(() => {
    closeCashStore();
    setState(prev => ({ ...prev, cashOpened: false }));
  }, []);

  const generateSupportKey = useCallback(() => {
    return `CHEF-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
  }, []);

  return (
    <AuthContext.Provider value={{
      ...state,
      login,
      logout,
      register,
      updateUser,
      updatePassword,
      sendPasswordReset,
      generateSupportKey,
      openCash,
      closeCash,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider');
  return ctx;
}
