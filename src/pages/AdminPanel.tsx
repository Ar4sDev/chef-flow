import React, { useState, useEffect } from 'react';
import { ShieldCheck, Key, Users, UserPlus, Trash2, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { supabase } from '../lib/supabase'; // A conexão que criamos

export function AdminPanel() {
  const [keys, setKeys] = useState<{key_code: string, is_used: boolean}[]>([]);
  const [loading, setLoading] = useState(false);

  // 1. Função para buscar as chaves que já existem
  async function fetchKeys() {
    const { data } = await supabase.from('access_keys').select('*');
    if (data) setKeys(data);
  }

  useEffect(() => { fetchKeys(); }, []);

  // 2. Função para criar uma CHAVE MÁGICA nova
  async function generateNewKey() {
    setLoading(true);
    const newKeyCode = `CHEF-${Math.random().toString(36).substring(2, 7).toUpperCase()}`;
    
    const { error } = await supabase
      .from('access_keys')
      .insert([{ key_code: newKeyCode, is_used: false }]);

    if (error) {
      toast({ variant: "destructive", title: "Erro ao criar chave" });
    } else {
      toast({ title: "Chave Criada!", description: newKeyCode });
      fetchKeys(); // Atualiza a lista
    }
    setLoading(false);
  }

  return (
    <div className="p-8 space-y-8 animate-in fade-in duration-700">
      <div className="flex items-center gap-4 border-b pb-6">
        <div className="p-3 bg-orange-500 rounded-2xl shadow-lg shadow-orange-500/20">
          <ShieldCheck className="text-white h-8 w-8" />
        </div>
        <div>
          <h1 className="text-2xl font-black uppercase italic tracking-tighter">Painel de Controle</h1>
          <p className="text-muted-foreground font-bold text-xs uppercase tracking-widest text-orange-500">Administradora: Linda Sara</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Lado de Gerar Chaves */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black uppercase italic text-sm flex items-center gap-2">
              <Key className="h-4 w-4 text-orange-500" /> Chaves de Acesso
            </h3>
            <Button onClick={generateNewKey} disabled={loading} size="sm" className="bg-orange-500 hover:bg-orange-600 font-black italic uppercase text-[10px]">
              <UserPlus className="h-3 w-3 mr-2" /> Gerar Nova Chave
            </Button>
          </div>

          <div className="space-y-2 max-h-[300px] overflow-y-auto pr-2">
            {keys.map((k) => (
              <div key={k.key_code} className="flex items-center justify-between p-3 bg-muted/30 rounded-xl border border-border">
                <code className="font-mono font-black text-orange-500">{k.key_code}</code>
                <span className={`text-[9px] font-black uppercase px-2 py-1 rounded-full ${k.is_used ? 'bg-red-500/10 text-red-500' : 'bg-green-500/10 text-green-500'}`}>
                  {k.is_used ? 'USADA' : 'DISPONÍVEL'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Lado de Perfis Ativos */}
        <div className="bg-card border border-border rounded-3xl p-6 shadow-sm">
           <h3 className="font-black uppercase italic text-sm flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-orange-500" /> Funcionários Ativos
            </h3>
            <p className="text-muted-foreground text-xs font-bold italic">Em breve: Lista de quem está online...</p>
        </div>
      </div>
    </div>
  );
}