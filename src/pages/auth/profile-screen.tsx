import React, { useState, useEffect, useRef } from 'react';
import { User, ShieldCheck, Copy, Check, Edit2, Phone, Mail, Camera } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';

export function ProfilePanel() {
  const { user, updateUser, updatePassword } = useAuth();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', phone: '', avatarUrl: '' });
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        phone: user.phone || '',
        avatarUrl: user.avatarUrl || '',
      });
    }
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, avatarUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      toast({ variant: 'destructive', title: 'Nome obrigatorio', description: 'Informe seu nome para atualizar o perfil.' });
      return;
    }

    const result = await updateUser({
      name: formData.name.trim(),
      phone: formData.phone.trim(),
      avatarUrl: formData.avatarUrl,
    });

    if (!result.success) {
      toast({ variant: 'destructive', title: 'Erro ao salvar', description: result.error || 'Tente novamente mais tarde.' });
      return;
    }

    toast({ variant: 'success', title: 'Perfil atualizado', description: 'Seus dados foram salvos com sucesso.' });
    setIsEditing(false);
  };

  const handleChangePassword = async () => {
    if (password.length < 6) {
      toast({ variant: 'destructive', title: 'Senha fraca', description: 'Use pelo menos 6 caracteres.' });
      return;
    }

    if (password !== confirmPassword) {
      toast({ variant: 'destructive', title: 'Confirmacao invalida', description: 'As senhas devem corresponder.' });
      return;
    }

    setIsSavingPassword(true);
    const result = await updatePassword(password);
    setIsSavingPassword(false);

    if (!result.success) {
      toast({ variant: 'destructive', title: 'Erro ao alterar senha', description: result.error || 'Tente novamente.' });
      return;
    }

    toast({ variant: 'success', title: 'Senha atualizada', description: 'Sua senha foi alterada com segurança.' });
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-8 animate-in fade-in duration-500">
      <div className="flex flex-col gap-6 rounded-[2rem] border border-border bg-card p-8 shadow-xl">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-5">
            <div className="relative group">
              <div className="h-24 w-24 rounded-full bg-orange-500/10 flex items-center justify-center border-4 border-orange-500 shadow-xl overflow-hidden">
                {formData.avatarUrl ? (
                  <img src={formData.avatarUrl} alt="Perfil" className="h-full w-full object-cover" />
                ) : (
                  <User className="h-12 w-12 text-orange-500" />
                )}
              </div>
              {isEditing && (
                <button type="button" onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 rounded-full bg-orange-500 p-2 text-white shadow-lg transition hover:scale-110">
                  <Camera className="h-4 w-4" />
                </button>
              )}
            </div>
            <div>
              <h2 className="text-2xl font-black uppercase tracking-tight">Meu perfil</h2>
              <p className="text-sm text-muted-foreground">Dados de acesso e informacoes da sua operacao.</p>
            </div>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {isEditing ? (
              <>
                <Button variant="ghost" onClick={() => setIsEditing(false)}>Cancelar</Button>
                <Button onClick={handleSave} className="bg-orange-500 hover:bg-orange-600 text-white">Salvar</Button>
              </>
            ) : (
              <Button onClick={() => setIsEditing(true)} variant="outline" className="gap-2">
                <Edit2 className="h-4 w-4" /> Editar perfil
              </Button>
            )}
          </div>
        </div>

        <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleFileChange} />

        <div className="grid gap-6 md:grid-cols-2">
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Nome</Label>
              <Input
                value={formData.name}
                disabled={!isEditing}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className={cn('h-12', isEditing ? 'border-orange-500 ring-2 ring-orange-500/20 bg-background' : 'bg-muted/30')}
              />
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">E-mail</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input value={formData.email} disabled className="pl-10 h-12 bg-muted/30" />
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Telefone</Label>
              <div className="relative">
                <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={formData.phone}
                  disabled={!isEditing}
                  onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                  className={cn('pl-10 h-12', isEditing ? 'border-orange-500 ring-2 ring-orange-500/20 bg-background' : 'bg-muted/30')}
                />
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] border border-border bg-muted/60 p-6">
            <div className="flex items-center gap-3 text-sm uppercase tracking-[0.26em] text-orange-500 font-black mb-4">
              <ShieldCheck className="h-4 w-4" /> Seguranca
            </div>
            <p className="text-sm text-muted-foreground mb-4">Gerencie seu acesso e redefina sua senha com seguranca.</p>
            <div className="space-y-4">
              <div className="rounded-3xl bg-card border border-border p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.35em] text-muted-foreground">Chave de suporte</p>
                    <p className="font-mono text-sm font-black text-foreground truncate">{user?.supportKey}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => {
                    navigator.clipboard.writeText(user?.supportKey || '');
                    setCopied(true);
                    toast({ title: 'Copiado', description: 'Chave de suporte copiada para a area de transferencia.' });
                    setTimeout(() => setCopied(false), 2000);
                  }}>
                    {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Nova senha</Label>
                  <Input
                    type="password"
                    placeholder="******"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="bg-muted/30 border-none"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-[10px] font-black uppercase text-muted-foreground ml-1">Confirmar senha</Label>
                  <Input
                    type="password"
                    placeholder="******"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="bg-muted/30 border-none"
                  />
                </div>
                <Button onClick={handleChangePassword} disabled={isSavingPassword} className="w-full bg-orange-600 hover:bg-orange-700 text-white font-black uppercase italic">
                  {isSavingPassword ? 'Atualizando...' : 'Alterar senha'}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
