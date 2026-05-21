import { useEffect, useRef, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useSettings } from '@/context/SettingsContext';
import { loadKitchenOrders, advanceKitchenOrderStatus, computeOrderElapsed, isOrderDelayed, playNewOrderTone } from '@/services/kitchenService';
import type { KitchenOrder, KitchenOrderStatus } from '@/lib/store';
import { UtensilsCrossed, Clock, CheckCircle2, LockKeyhole, Inbox, Speaker, Maximize2, Minimize2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';
import { Skeleton } from '@/components/ui/skeleton';

export default function Kitchen() {
  const { cashOpened } = useAuth();
  const { companySettings, updateSettings } = useSettings();
  const [orders, setOrders] = useState<KitchenOrder[] | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const prevOrderCount = useRef<number>(0);

  const statusLabels: Record<KitchenOrderStatus, { label: string; color: string; next?: KitchenOrderStatus }> = {
    pending: { label: 'PENDENTE', color: 'bg-amber-500 text-amber-900', next: 'preparing' },
    preparing: { label: 'EM PREPARO', color: 'bg-orange-500 text-orange-900', next: 'ready' },
    ready: { label: 'PRONTO', color: 'bg-sky-500 text-sky-900', next: 'delivered' },
    delivered: { label: 'ENTREGUE', color: 'bg-emerald-500 text-emerald-900' },
  };

  const loadOrders = () => {
    const stored = loadKitchenOrders();
    setOrders(Array.isArray(stored) ? stored : []);
  };

  useEffect(() => {
    loadOrders();

    const onStorage = () => loadOrders();
    window.addEventListener('storage', onStorage);
    const interval = window.setInterval(loadOrders, 3000);

    return () => {
      window.removeEventListener('storage', onStorage);
      window.clearInterval(interval);
    };
  }, []);

  useEffect(() => {
    if (orders === null) return;
    if (prevOrderCount.current === 0) {
      prevOrderCount.current = orders.length;
      return;
    }

    if (orders.length > prevOrderCount.current && companySettings.useKitchenSound) {
      playNewOrderTone();
    }

    prevOrderCount.current = orders.length;
  }, [orders, companySettings.useKitchenSound]);

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => undefined);
    } else {
      await document.exitFullscreen().catch(() => undefined);
    }
  };

  const setSoundEnabled = (enabled: boolean) => {
    updateSettings({ useKitchenSound: enabled });
  };

  const advanceOrder = (id: string, currentStatus: KitchenOrderStatus) => {
    advanceKitchenOrderStatus(id, currentStatus);
    loadOrders();
  };

  // Trava de segurança do caixa
  if (!cashOpened) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center text-center space-y-4">
        <div className="w-20 h-20 bg-destructive/10 rounded-full flex items-center justify-center">
          <LockKeyhole className="h-10 w-10 text-destructive" />
        </div>
        <h2 className="text-2xl font-black uppercase italic text-foreground">Cozinha Bloqueada</h2>
        <p className="text-muted-foreground text-sm font-bold uppercase">Abra o caixa para visualizar os pedidos</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 rounded-[2rem] border border-border bg-card p-6 shadow-lg shadow-black/5 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-orange-500 text-white shadow-lg shadow-orange-500/20">
            <UtensilsCrossed className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-3xl font-black uppercase tracking-tight text-foreground">Painel Cozinha {companySettings.companyName}</h1>
            <p className="text-sm text-muted-foreground">Temporizador, alertas de atraso e modo TV para sua cozinha.</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <Button variant="secondary" onClick={toggleFullscreen} className="gap-2">
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
            {isFullscreen ? 'Sair fullscreen' : 'Fullscreen'}
          </Button>
          <Button variant={companySettings.useKitchenSound ? 'secondary' : 'outline'} onClick={() => setSoundEnabled(!companySettings.useKitchenSound)} className="gap-2">
            <Speaker className="h-4 w-4" />
            {companySettings.useKitchenSound ? 'Som ligado' : 'Som desligado'}
          </Button>
        </div>
      </header>

      <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Painel KDS</p>
            <h2 className="text-xl font-black">Pedidos ativos</h2>
          </div>
          <div className="grid w-full gap-3 sm:grid-cols-2 xl:grid-cols-3">
            <div className="rounded-3xl border border-border/70 bg-muted/50 p-4 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Total</p>
              <p className="mt-2 text-2xl font-black text-foreground">{orders?.length ?? 0}</p>
            </div>
            <div className="rounded-3xl border border-border/70 bg-muted/50 p-4 text-center">
              <p className="text-xs uppercase tracking-[0.25em] text-muted-foreground">Atrasados</p>
              <p className="mt-2 text-2xl font-black text-destructive">{orders?.filter((order) => order && isOrderDelayed(order)).length ?? 0}</p>
            </div>
          </div>
        </div>
      </div>

      {orders === null ? (
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {orders.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full rounded-[2rem] border border-dashed border-border/70 bg-muted/40 p-12 text-center text-muted-foreground"
              >
                <Inbox className="mx-auto mb-4 h-12 w-12 text-orange-500" />
                <h3 className="mb-2 text-lg font-black uppercase tracking-[0.2em]">Nenhum pedido na cozinha</h3>
                <p className="max-w-md mx-auto text-sm">Aguardando novos pedidos. O painel atualiza automaticamente.</p>
              </motion.div>
            ) : (
              orders.map((order) => {
                const status = statusLabels[order.status];
                const delayed = isOrderDelayed(order);
                return (
                  <motion.div
                    key={order.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`rounded-[2rem] border p-5 shadow-lg transition-transform duration-200 ${delayed ? 'border-destructive/60 bg-destructive/10 shadow-destructive/10 hover:-translate-y-1' : 'border-border bg-card hover:-translate-y-1 hover:shadow-xl'}`}
                  >
                    <div className="flex flex-col gap-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-black uppercase tracking-[0.15em] text-muted-foreground">#{order.orderRef.slice(0, 6)}</span>
                            <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${status.color}`}>{status.label}</span>
                          </div>
                          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                            <div className="inline-flex items-center gap-2">
                              <Clock className="h-4 w-4" />
                              <span>{computeOrderElapsed(order)}</span>
                            </div>
                            {delayed && <span className="rounded-full bg-destructive/20 px-3 py-1 text-destructive text-[10px] uppercase tracking-[0.2em] font-black">Atrasado</span>}
                          </div>
                        </div>
                        <div className="rounded-3xl bg-muted px-3 py-2 text-[10px] uppercase tracking-[0.2em] font-black text-muted-foreground">
                          {order.operator || 'Operador'}
                        </div>
                      </div>

                      <div className="space-y-3 mb-5">
                        {order.items.map((item, idx) => (
                          <div key={idx} className="flex items-center justify-between rounded-3xl border border-border/60 bg-background p-3 text-sm">
                            <span className="font-semibold uppercase">{item.name}</span>
                            <span className="font-mono text-orange-600">{item.quantity}x</span>
                          </div>
                        ))}
                      </div>

                      <div>
                        {status.next ? (
                          <Button
                            onClick={() => advanceOrder(order.id, order.status)}
                            className="w-full gap-2 bg-orange-600 hover:bg-orange-700 text-white font-black uppercase italic h-12 rounded-2xl transition-all active:scale-[0.98]"
                          >
                            <CheckCircle2 className="h-5 w-5" />
                            {status.next === 'preparing' ? 'Iniciar preparo' : status.next === 'ready' ? 'Marcar pronto' : 'Marcar entregue'}
                          </Button>
                        ) : (
                          <div className="rounded-3xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm font-black uppercase tracking-[0.2em] text-emerald-700">
                            Pedido entregue
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}