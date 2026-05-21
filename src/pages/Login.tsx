import { useState, type FormEvent } from 'react';
import { Lock, UserPlus, User, ArrowRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

export default function Login() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError('Preencha e-mail e senha.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(email.trim(), password);
    setIsSubmitting(false);

    if (!result.success) {
      setError(result.error || 'Usuário ou senha inválidos');
      toast({ title: 'Falha no login', description: result.error || 'Verifique seus dados.', variant: 'destructive' });
      return;
    }

    toast({ title: 'Bem-vindo de volta!', description: 'Acesso liberado com sucesso.', variant: 'success' });
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-[2rem] border border-border bg-card p-8 shadow-[0_20px_80px_rgba(0,0,0,0.08)]">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-500/10 text-orange-500 shadow-sm">
            <User className="h-7 w-7" />
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-foreground">Delivery do Chef</h1>
          <p className="mt-2 text-sm text-muted-foreground">Login seguro para seu painel de vendas e operacao.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label className="text-[11px] font-black uppercase italic text-muted-foreground">E-mail</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="operador@empresa.com"
              className="bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-orange-500"
              autoFocus
            />
          </div>

          <div className="space-y-2">
            <Label className="text-[11px] font-black uppercase italic text-muted-foreground">Senha</Label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="******"
              className="bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-orange-500"
            />
          </div>

          {error && (
            <div className="rounded-3xl border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive">
              {error}
            </div>
          )}

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <Link to="/recuperar-senha" className="font-bold text-orange-500 hover:text-orange-600">Esqueci minha senha</Link>
          </div>

          <Button type="submit" className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-black uppercase italic transition-transform active:scale-[0.98]" disabled={isSubmitting}>
            {isSubmitting ? 'Acessando...' : 'Entrar'}
          </Button>
        </form>

        <div className="mt-6 pt-6 border-t border-border text-center">
          <p className="text-sm text-muted-foreground">Ainda não tem acesso?</p>
          <Link to="/cadastro" className="inline-flex items-center justify-center gap-2 rounded-full border border-orange-500/20 px-5 py-3 text-sm font-black uppercase text-orange-500 transition hover:bg-orange-500/10">
            <UserPlus className="h-4 w-4" /> Criar conta
          </Link>
        </div>
      </div>
    </div>
  );
}
