import { createClient } from '@supabase/supabase-js';

// Verifique se os nomes das variáveis no seu arquivo .env estão iguais a estes
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Faltam as variáveis de ambiente do Supabase!");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);