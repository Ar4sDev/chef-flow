import { supabase } from '@/lib/supabase';

export interface AuthResult {
  success: boolean;
  error?: string;
  user?: any;
}

export function generateSupportKey() {
  return `CHEF-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  return { success: !error, error: error?.message, user: data.user };
}

export async function signUp(name: string, email: string, password: string, supportKey: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${window.location.origin}/login`,
      data: {
        full_name: name,
        role: 'USER',
        supportKey,
      },
    },
  });
  return { success: !error, error: error?.message, user: data.user };
}

export async function signOut(): Promise<AuthResult> {
  const { error } = await supabase.auth.signOut();
  return { success: !error, error: error?.message };
}

export async function resetPassword(email: string): Promise<AuthResult> {
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${window.location.origin}/nova-senha`,
  });
  return { success: !error, error: error?.message };
}

export async function updateUserData(data: Record<string, unknown>): Promise<AuthResult> {
  const { data: result, error } = await supabase.auth.updateUser({ data });
  return { success: !error, error: error?.message, user: result.user };
}

export async function updateUserPassword(password: string): Promise<AuthResult> {
  const { data, error } = await supabase.auth.updateUser({ password });
  return { success: !error, error: error?.message, user: data.user };
}
