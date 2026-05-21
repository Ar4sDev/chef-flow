import { useEffect, useState } from 'react';
import { Lock, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { supabase } from '@/lib/supabase';
import { useToast } from '@/components/ui/use-toast';

export default function ResetPassword() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState<'pending' | 'success' | 'error'>('pending');
  const [message, setMessage] = useState('Aguarde enquanto validamos o link de redefinição.');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const handleSession = async () => {
      const { data, error } = await supabase.auth.exchangeCodeForSession(window.location.href);
      if (error) {
        setStatus('error');
        setMessage('Link inválido ou expirado. Solicite uma nova recuperação de senha.');
      } else if (data.session) {
        setStatus('success');
        setMessage('Link validado com sucesso. Agora escolha sua nova senha.');
      } else {
        setStatus('error');
        setMessage('Não foi possível validar o link. Verifique a URL de redefinição.');
      }
    };

    handleSession();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (password.length < 6) {
      toast({ title: 'Senha fraca', description: 'Use ao menos 6 caracteres.', variant: 'destructive' });
      return;
    }
    if (password !== confirmPassword) {
      toast({ title: 'Senhas não coincidem', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    const { data, error } = await supabase.auth.updateUser({ password });
    setIsSubmitting(false);

    if (error) {
      toast({ title: 'Erro', description: error.message, variant: 'destructive' });
      return;
    }

    toast({ title: 'Senha atualizada', description: 'Você já pode fazer login com a nova senha.', variant: 'success' });
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-3xl shadow-2xl p-8 space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-primary/10 text-primary">
            {status === 'success' ? <CheckCircle2 className="h-7 w-7" /> : <Lock className="h-7 w-7" />}
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight">Nova senha</h1>
            <p className="text-sm text-muted-foreground">{message}</p>
          </div>
        </div>

        {status === 'success' ? (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase italic ml-1">Nova senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 h-12 bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-orange-500"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase italic ml-1">Confirme a senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="pl-10 h-12 bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-orange-500"
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-black uppercase italic" disabled={isSubmitting}>
              {isSubmitting ? 'Aplicando...' : 'Redefinir senha'}
            </Button>
          </form>
        ) : (
          <div className="rounded-3xl bg-muted p-5 border border-border text-center text-sm text-muted-foreground">
            <AlertCircle className="mx-auto mb-3 h-6 w-6 text-destructive" />
            {message}
          </div>
        )}

        <div className="pt-4 border-t border-border/50 text-center">
          <Link to="/login" className="text-sm font-bold uppercase tracking-[0.2em] text-orange-500 hover:text-orange-600">
            Voltar ao login
          </Link>
        </div>
      </div>
    </div>
  );
}
