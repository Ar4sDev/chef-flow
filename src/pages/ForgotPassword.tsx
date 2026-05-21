import { useState } from 'react';
import { Mail, ArrowLeft, LockOpen } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/components/ui/use-toast';

export default function ForgotPassword() {
  const { sendPasswordReset } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!email.trim()) {
      toast({ title: 'Informe um e-mail válido', variant: 'destructive' });
      return;
    }

    setIsSubmitting(true);
    const result = await sendPasswordReset(email.trim());
    setIsSubmitting(false);

    if (!result.success) {
      toast({ title: 'Erro ao enviar link', description: result.error || 'Verifique o e-mail e tente novamente.', variant: 'destructive' });
      return;
    }

    setSent(true);
    toast({ title: 'Link enviado', description: 'Verifique sua caixa de entrada para redefinir a senha.', variant: 'success' });
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-card border border-border rounded-3xl shadow-2xl p-8 space-y-6">
        <div className="text-center space-y-3">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-orange-500/10 text-orange-500">
            <LockOpen className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight">Recuperar senha</h1>
            <p className="text-sm text-muted-foreground">Enviaremos um link seguro para redefinir sua senha.</p>
          </div>
        </div>

        {sent ? (
          <div className="rounded-3xl bg-emerald-500/10 border border-emerald-500/20 p-5 text-foreground">
            <p className="font-black uppercase tracking-[0.2em] text-emerald-700 text-xs mb-2">E-mail enviado</p>
            <p className="text-sm">Abra sua caixa de entrada e clique no link seguro para continuar.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase italic ml-1">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  placeholder="seu@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 h-12 bg-muted/30 border-none focus-visible:ring-2 focus-visible:ring-orange-500"
                />
              </div>
            </div>
            <Button type="submit" className="w-full h-12 bg-orange-600 hover:bg-orange-700 text-white font-black uppercase italic" disabled={isSubmitting}>
              {isSubmitting ? 'Enviando...' : 'Enviar link de redefinição'}
            </Button>
          </form>
        )}

        <div className="pt-4 border-t border-border/50 text-center space-y-3">
          <p className="text-sm text-muted-foreground">Lembrou a senha?</p>
          <Button asChild variant="ghost" className="w-full text-sm uppercase tracking-[0.2em]">
            <Link to="/login" className="w-full">Voltar para login</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
