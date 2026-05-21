import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { useSettings } from '@/context/SettingsContext';

export default function WhiteLabelSettingsPanel() {
  const { companySettings, updateSettings } = useSettings();
  const [draft, setDraft] = useState(companySettings);

  useEffect(() => {
    setDraft(companySettings);
  }, [companySettings]);

  const handleSave = () => updateSettings(draft);

  return (
    <div className="bg-card rounded-3xl border border-border p-6 space-y-6 shadow-sm">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground font-black">White Label</p>
        <h2 className="text-2xl font-black">Identidade da empresa</h2>
        <p className="text-sm text-muted-foreground">Ajuste o nome, logo, e-mail e experiência de cozinha com preview em tempo real.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Nome da empresa</Label>
          <Input value={draft.companyName} onChange={(e) => setDraft(v => ({ ...v, companyName: e.target.value }))} placeholder="Nome da empresa" />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Logo (URL)</Label>
          <Input value={draft.logoUrl} onChange={(e) => setDraft(v => ({ ...v, logoUrl: e.target.value }))} placeholder="https://..." />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Cor principal</Label>
          <Input type="color" value={draft.primaryColor} onChange={(e) => setDraft(v => ({ ...v, primaryColor: e.target.value }))} className="h-12 p-0" />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">E-mail corporativo</Label>
          <Input value={draft.companyEmail} onChange={(e) => setDraft(v => ({ ...v, companyEmail: e.target.value }))} placeholder="contato@empresa.com" />
        </div>
        <div className="space-y-2">
          <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Suporte / e-mail</Label>
          <Input value={draft.supportEmail} onChange={(e) => setDraft(v => ({ ...v, supportEmail: e.target.value }))} placeholder="suporte@empresa.com" />
        </div>
        <div className="space-y-2 flex items-end justify-between">
          <div>
            <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Modo Cozinha</Label>
            <p className="text-xs text-muted-foreground">Exibir ou ocultar a rota de cozinha.</p>
          </div>
          <Switch checked={draft.useKitchen} onCheckedChange={(checked) => setDraft(v => ({ ...v, useKitchen: checked }))} />
        </div>
        <div className="space-y-2 flex items-end justify-between">
          <div>
            <Label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Som de novo pedido</Label>
            <p className="text-xs text-muted-foreground">Alerta sonoro opcional na cozinha.</p>
          </div>
          <Switch checked={draft.useKitchenSound} onCheckedChange={(checked) => setDraft(v => ({ ...v, useKitchenSound: checked }))} />
        </div>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <Button className="w-full" onClick={handleSave}>Salvar configurações</Button>
        <Button variant="outline" className="w-full" onClick={() => setDraft(companySettings)}>Reverter</Button>
      </div>

      <div className="rounded-3xl border border-border overflow-hidden">
        <div className="p-4" style={{ backgroundColor: draft.primaryColor, color: '#fff' }}>
          <div className="flex items-center gap-3">
            <div className="h-14 w-14 rounded-2xl bg-white/20 flex items-center justify-center overflow-hidden">
              {draft.logoUrl ? (
                <img src={draft.logoUrl} alt="Logo da empresa" className="h-full w-full object-cover" />
              ) : (
                <span className="text-2xl">👨‍🍳</span>
              )}
            </div>
            <div>
              <p className="text-xs uppercase tracking-[0.3em] opacity-80">PREVIEW</p>
              <h3 className="text-2xl font-black">{draft.companyName || 'ChefFlow'}</h3>
              <p className="text-sm text-white/80">{draft.companyEmail || 'contato@empresa.com'}</p>
            </div>
          </div>
        </div>
        <div className="p-4 bg-background">
          <p className="text-sm font-bold">E-mail de suporte: {draft.supportEmail || 'suporte@empresa.com'}</p>
          <p className="text-xs text-muted-foreground">Painel SaaS otimizado para identidade da marca.</p>
        </div>
      </div>
    </div>
  );
}
