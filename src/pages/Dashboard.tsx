import { useMemo, useState } from 'react';
import {
  DollarSign,
  CreditCard,
  QrCode,
  Banknote,
  TrendingUp,
  ShoppingBag,
  Clock3,
  Lock,
} from 'lucide-react';
import { getSales, getCashMovements, getCashSession } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import type { PaymentMethod, Sale } from '@/lib/store';
import { motion } from 'framer-motion';
import { ResponsiveContainer, BarChart, Bar, XAxis, Tooltip, Cell } from 'recharts';

const statusLabels: Record<Sale['status'], string> = {
  pending: 'Novos',
  preparing: 'Em preparo',
  ready: 'Prontos',
  delivered: 'Entregues',
};

const statusColors: Record<Sale['status'], string> = {
  pending: '#F97316',
  preparing: '#38BDF8',
  ready: '#A855F7',
  delivered: '#22C55E',
};

export default function Dashboard() {
  const { cashOpened } = useAuth();
  const [version] = useState(0);

  const session = useMemo(() => getCashSession(), [version]);
  const sales = useMemo(() => getSales(), [version]);
  const movements = useMemo(() => getCashMovements(), [version]);

  const currentSales = useMemo(
    () => sales.filter((sale) => !sale.cancelled && (session.openedAt ? sale.date >= session.openedAt : true)),
    [sales, session.openedAt]
  );

  const stats = useMemo(() => {
    const totalTurno = currentSales.reduce((acc, sale) => acc + sale.total, 0);
    const ticketMedio = currentSales.length ? totalTurno / currentSales.length : 0;
    const byMethod: Record<PaymentMethod, number> = { credit: 0, debit: 0, pix: 0, cash: 0 };
    currentSales.forEach((sale) => { byMethod[sale.paymentMethod] += sale.total; });
    const currentMovements = movements.filter((m) => (session.openedAt ? m.date >= session.openedAt : true));
    const totalSangrias = currentMovements.filter((m) => m.type === 'sangria').reduce((acc, m) => acc + m.amount, 0);
    const totalSuprimentos = currentMovements.filter((m) => m.type === 'suprimento').reduce((acc, m) => acc + m.amount, 0);
    const statusCounts = {
      pending: currentSales.filter((sale) => sale.status === 'pending').length,
      preparing: currentSales.filter((sale) => sale.status === 'preparing').length,
      ready: currentSales.filter((sale) => sale.status === 'ready').length,
      delivered: currentSales.filter((sale) => sale.status === 'delivered').length,
    };

    return {
      totalTurno,
      totalWithCash: (session.initialValue || 0) + totalTurno + totalSuprimentos - totalSangrias,
      orderCount: currentSales.length,
      ticketMedio,
      byMethod,
      cashOpenAmount: session.initialValue || 0,
      totalSangrias,
      totalSuprimentos,
      statusCounts,
    };
  }, [currentSales, movements, session.initialValue]);

  const recentOrders = useMemo(
    () => [...currentSales].sort((a, b) => Number(new Date(b.date)) - Number(new Date(a.date))).slice(0, 6),
    [currentSales]
  );

  const statusChartData = useMemo(
    () => Object.entries(stats.statusCounts).map(([status, count]) => ({ name: statusLabels[status as Sale['status']], count, status })),
    [stats.statusCounts]
  );

  if (!cashOpened) {
    return (
      <div className="p-6 flex flex-col items-center justify-center min-h-[70vh] text-center bg-background">
        <div className="rounded-3xl border border-border bg-card p-10 shadow-lg">
          <Lock className="mx-auto h-12 w-12 text-orange-500" />
          <h2 className="mt-6 text-2xl font-black uppercase">Caixa fechado</h2>
          <p className="mt-2 text-sm text-muted-foreground">Abra o caixa para ver o painel operacional e as métricas do dia.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto space-y-6 bg-background min-h-screen text-foreground">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-muted-foreground">Painel operacional</p>
          <h1 className="mt-2 text-3xl font-black uppercase tracking-tight">Dashboard</h1>
          <p className="max-w-2xl text-sm text-muted-foreground">Visao completa do dia de vendas, pedidos e fluxo de caixa.</p>
        </div>
        <div className="rounded-full bg-muted px-4 py-2 text-sm uppercase tracking-[0.2em] text-foreground border border-border">
          Turno aberto desde {session.openedAt ? new Date(session.openedAt).toLocaleTimeString('pt-BR') : '--:--'}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: 'Vendas do turno', value: `R$ ${stats.totalTurno.toFixed(2)}`, icon: DollarSign, accent: 'bg-gradient-to-br from-sky-600 to-indigo-600' },
          { label: 'Pedidos no turno', value: stats.orderCount.toString(), icon: ShoppingBag, accent: 'bg-gradient-to-br from-orange-500 to-rose-500' },
          { label: 'A preparar', value: stats.statusCounts.preparing.toString(), icon: Clock3, accent: 'bg-gradient-to-br from-cyan-500 to-blue-500' },
          { label: 'Ticket medio', value: `R$ ${stats.ticketMedio.toFixed(2)}`, icon: TrendingUp, accent: 'bg-gradient-to-br from-lime-500 to-emerald-500' },
        ].map((card) => (
          <motion.div key={card.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`${card.accent} rounded-[1.5rem] p-6 text-white shadow-xl`}>
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-[11px] uppercase tracking-[0.3em] opacity-90">{card.label}</p>
                <p className="mt-4 text-3xl font-black tracking-tight">{card.value}</p>
              </div>
              <div className="rounded-3xl bg-white/20 p-3">
                <card.icon className="h-5 w-5" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between gap-3 mb-6">
            <div>
              <p className="text-sm uppercase tracking-[0.26em] text-muted-foreground">Status em tempo real</p>
              <h2 className="mt-2 text-xl font-black tracking-tight">Fluxo de pedidos</h2>
            </div>
            <div className="rounded-full bg-muted px-3 py-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">Atualizado agora</div>
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData} margin={{ top: 10, right: 10, bottom: 10, left: 0 }}>
                <XAxis dataKey="name" tickLine={false} axisLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                <Tooltip formatter={(value: number) => [`${value}`, 'Pedidos']} cursor={{ fill: 'rgba(255,255,255,0.08)' }} />
                <Bar dataKey="count" radius={[12, 12, 0, 0]}>
                  {statusChartData.map((entry) => (
                    <Cell key={entry.name} fill={statusColors[entry.status as Sale['status']]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {Object.entries(stats.statusCounts).map(([status, count]) => (
              <div key={status} className="rounded-3xl border border-border bg-muted p-4">
                <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">{statusLabels[status as Sale['status']]}</p>
                <p className="mt-2 text-2xl font-black">{count}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm uppercase tracking-[0.26em] text-muted-foreground">Pedidos recentes</p>
              <h2 className="text-xl font-black">Ultimos pedidos</h2>
            </div>
            <div className="rounded-full bg-muted px-3 py-2 text-xs uppercase tracking-[0.3em] text-muted-foreground">Top 6</div>
          </div>

          {recentOrders.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              Nenhum pedido registrado para este turno.
            </div>
          ) : (
            <div className="space-y-4">
              {recentOrders.map((order) => (
                <div key={order.id} className="rounded-3xl border border-border p-4 bg-background shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-black">Pedido {order.id.slice(0, 6).toUpperCase()}</p>
                      <p className="text-xs text-muted-foreground">{order.customer.name} - {new Date(order.date).toLocaleTimeString('pt-BR')}</p>
                    </div>
                    <div className="rounded-full bg-muted px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-foreground">
                      {statusLabels[order.status]}
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between gap-3 text-sm text-muted-foreground">
                    <span>{order.items.length} itens</span>
                    <span className="font-mono font-black text-foreground">R$ {order.total.toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Fundo inicial</p>
          <p className="mt-3 text-3xl font-black">R$ {stats.cashOpenAmount.toFixed(2)}</p>
          <p className="mt-2 text-sm text-muted-foreground">Valor de abertura do turno.</p>
        </div>
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Liquidez</p>
          <p className="mt-3 text-3xl font-black">R$ {stats.totalWithCash.toFixed(2)}</p>
          <p className="mt-2 text-sm text-muted-foreground">Saldo disponivel com vendas e caixa.</p>
        </div>
        <div className="rounded-[2rem] border border-border bg-card p-6 shadow-sm">
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Sangrias</p>
          <p className="mt-3 text-3xl font-black text-red-500">R$ {stats.totalSangrias.toFixed(2)}</p>
          <p className="mt-2 text-sm text-muted-foreground">Remocoes de caixa no turno.</p>
        </div>
      </div>
    </div>
  );
}
