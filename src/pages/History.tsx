import { useMemo, useState } from 'react';
import { 
  Search, 
  Calendar, 
  Tag, 
  XCircle, 
  CheckCircle2, 
  Clock,
  Filter,
  Phone,
  Package
} from 'lucide-react';
import { 
  getSales, 
  cancelSale, 
  getCashSession 
} from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';

// Função para exibir "Dinheiro" em vez de "cash"
const translatePayment = (method: string) => {
  const methods: Record<string, string> = {
    'cash': 'Dinheiro',
    'pix': 'PIX',
    'credit': 'Crédito',
    'debit': 'Débito'
  };
  return methods[method] || method;
};

export default function History() {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterPhone, setFilterPhone] = useState(''); // Filtro por Telefone
  const [filterDate, setFilterDate] = useState('');   // Filtro por Data
  const [filterMode, setFilterMode] = useState<'current' | 'all'>('current');
  const [version, setVersion] = useState(0);

  const session = useMemo(() => getCashSession(), [version]);
  const allSales = useMemo(() => getSales(), [version]);

  // Lógica de Filtro Avançada
  const filteredSales = useMemo(() => {
    return allSales.filter(sale => {
      // 1. Filtro por Turno
      const isInCurrentSession = filterMode === 'all' || 
        (session.openedAt && sale.date >= session.openedAt);

      // 2. Filtro por Busca (Nome ou Produto)
      const matchesSearch = 
        sale.customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.items.some(item => item.product.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        sale.id.includes(searchTerm);

      // 3. Filtro por Telefone
      const matchesPhone = filterPhone ? sale.customer.phone?.includes(filterPhone) : true;

      // 4. Filtro por Data (YYYY-MM-DD)
      const saleDateString = new Date(sale.date).toISOString().split('T')[0];
      const matchesDate = filterDate ? saleDateString === filterDate : true;

      return isInCurrentSession && matchesSearch && matchesPhone && matchesDate;
    });
  }, [allSales, searchTerm, filterPhone, filterDate, session.openedAt, filterMode]);

  const handleCancel = (id: string) => {
    if (confirm('Tem certeza que deseja cancelar esta venda?')) {
      cancelSale(id);
      setVersion(v => v + 1);
      toast({ title: "Venda cancelada com sucesso", variant: "destructive" });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 transition-colors bg-background text-foreground">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black uppercase italic tracking-tighter text-foreground">
            Histórico de Vendas
          </h1>
          <p className="text-muted-foreground text-sm">
            {filterMode === 'current' ? 'Exibindo vendas do turno atual' : 'Exibindo todas as vendas registradas'}
          </p>
        </div>

        <div className="flex items-center gap-2 bg-muted p-1 rounded-lg border border-border">
          <Button 
            variant={filterMode === 'current' ? 'default' : 'ghost'} 
            size="sm" 
            onClick={() => setFilterMode('current')}
            className={filterMode === 'current' ? 'bg-orange-600 text-white hover:bg-orange-700 shadow-sm' : 'text-muted-foreground'}
          >
            Turno Atual
          </Button>
          <Button 
            variant={filterMode === 'all' ? 'default' : 'ghost'} 
            size="sm" 
            onClick={() => setFilterMode('all')}
            className={filterMode === 'all' ? 'bg-zinc-700 text-white' : 'text-muted-foreground'}
          >
            Ver Tudo
          </Button>
        </div>
      </div>

      {/* GRADE DE FILTROS - Corrigida para Tema Claro/Escuro */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="relative md:col-span-2">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Buscar por cliente, produto ou código..." 
            className="pl-10 bg-card border-border"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="relative">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Telefone..." 
            className="pl-10 bg-card border-border"
            value={filterPhone}
            onChange={(e) => setFilterPhone(e.target.value)}
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            type="date"
            className="pl-10 bg-card border-border"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
          />
        </div>
      </div>

      {/* TABELA DE VENDAS */}
      <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/50 text-muted-foreground text-[10px] uppercase font-bold tracking-widest">
              <tr>
                <th className="px-6 py-4">Data/Hora</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Pagamento</th>
                <th className="px-6 py-4 text-right">Total</th>
                <th className="px-6 py-4 text-center">Status</th>
                <th className="px-6 py-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground italic">
                    Nenhuma venda encontrada para este filtro.
                  </td>
                </tr>
              ) : (
                filteredSales.slice().reverse().map((sale) => (
                  <tr key={sale.id} className={`hover:bg-muted/30 transition-colors ${sale.cancelled ? 'opacity-50' : ''}`}>
                    <td className="px-6 py-4 text-foreground font-mono text-xs">
                      {new Date(sale.date).toLocaleString('pt-BR')}
                    </td>
                    <td className="px-6 py-4">
                      <div className="font-bold text-foreground uppercase">{sale.customer.name}</div>
                      <div className="text-[10px] text-muted-foreground font-mono">{sale.customer.phone}</div>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className="uppercase text-[10px] border-border bg-background">
                        {translatePayment(sale.paymentMethod)}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right font-black text-orange-600">
                      R$ {sale.total.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-center">
                      {sale.cancelled ? (
                        <span className="flex items-center justify-center gap-1 text-red-500 text-[10px] font-bold uppercase">
                          <XCircle className="h-3 w-3" /> Cancelada
                        </span>
                      ) : (
                        <span className="flex items-center justify-center gap-1 text-green-600 text-[10px] font-bold uppercase">
                          <CheckCircle2 className="h-3 w-3" /> Concluída
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right">
                      {!sale.cancelled && (
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="text-red-500 hover:text-white hover:bg-red-600 h-8 px-2 text-[10px] font-bold"
                          onClick={() => handleCancel(sale.id)}
                        >
                          CANCELAR
                        </Button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}