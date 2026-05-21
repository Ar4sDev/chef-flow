import { useState } from 'react';
import { UserPlus, Mail, Lock, ArrowLeft } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

export default function Register() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.email.trim() || !formData.password.trim()) {
      setError('Preencha todos os campos para criar sua conta.');
      return;
    }
    setError('');
    setIsSubmitting(true);

    const result = await register(formData.name.trim(), formData.email.trim(), formData.password);
    setIsSubmitting(false);

    if (!result.success) {
      toast({ title: 'Erro ao cadastrar', description: result.error || 'Verifique os dados e tente novamente.', variant: 'destructive' });
      return;
    }

    toast({ title: 'Cadastro realizado', description: 'Verifique seu email e faça login.', variant: 'success' });
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[2rem] border border-border bg-card p-8 shadow-[0_20px_80px_rgba(0,0,0,0.08)]">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-500/10 text-orange-500 shadow-sm">
            <UserPlus className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-foreground">Criar conta</h1>
          <p className="mt-2 text-sm text-muted-foreground">Leve sua operação para um painel SaaS moderno.</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-5">
          <div className="space-y-2">
            <Label className="text-[11px] font-black uppercase italic text-muted-foreground">Nome completo</Label>
            <Input
              placeholder="Seu nome"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-orange-500"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-[11px] font-black uppercase italic text-muted-foreground">E-mail</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="email"
                placeholder="seu@email.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="pl-10 bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-orange-500"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[11px] font-black uppercase italic text-muted-foreground">Senha</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                type="password"
                placeholder="******"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="pl-10 bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-orange-500"
              />
            </div>
          </div>

          {error && (
            <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <Button type="submit" className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-black uppercase italic transition-transform active:scale-[0.98]" disabled={isSubmitting}>
            {isSubmitting ? 'Criando conta...' : 'Criar conta'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">Já é parceiro?</p>
          <Link to="/login" className="inline-flex items-center justify-center gap-2 rounded-full border border-orange-500/20 px-5 py-3 text-sm font-black uppercase text-orange-500 transition hover:bg-orange-500/10">
            <ArrowLeft className="h-4 w-4" /> Voltar ao login
          </Link>
        </div>
      </div>
    </div>
  );
}
