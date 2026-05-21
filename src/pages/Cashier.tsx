import { useState, useMemo, useEffect } from 'react';
import { 
  Lock, Unlock, Banknote, History, Printer, Star, Search, ArrowUpCircle, ArrowDownCircle 
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { 
  getCashSession, openCash as openCashStore, closeCash, 
  getCashMovements, addCashMovement, getSales,
  getClosedSessions, archiveCurrentSession 
} from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { EmptyState, LoadingFallback } from '@/components/ui/Fallbacks';

// CSS para garantir que APENAS o print-area apareça na folha
const printStyles = `
  @media print {
    body * { visibility: hidden !important; }
    #print-area, #print-area * { visibility: visible !important; }
    #print-area { 
      position: absolute !important; 
      left: 0 !important; 
      top: 0 !important; 
      width: 100% !important; 
      background: white !important; 
      color: black !important; 
      padding: 0 !important;
      margin: 0 !important;
      display: block !important;
    }
    .no-print { display: none !important; }
  }
`;

export default function Cashier() {
  const [version, setVersion] = useState(0);
  const { user, openCash: openCashAuth, closeCash: closeCashAuth, cashOpened } = useAuth();
  const [session, setSession] = useState(getCashSession());
  const [closedSessions, setClosedSessions] = useState(getClosedSessions());
  const [movementAmount, setMovementAmount] = useState('');
  const [movementDesc, setMovementDesc] = useState('');
  const [initialValue, setInitialValue] = useState('');
  const [countedValue, setCountedValue] = useState('');
  const [closingNotes, setClosingNotes] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [operatorFilter, setOperatorFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [expandedSession, setExpandedSession] = useState<string | null>(null);
  const [printData, setPrintData] = useState<any>(null);
  const [isReady, setIsReady] = useState(false);
  const [pageError, setPageError] = useState<string | null>(null);

  const safeNumber = (value: string | number | undefined | null) => {
    const parsed = typeof value === 'string' ? Number(value.replace(',', '.')) : Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const formatCurrency = (value: number | null | undefined) => {
    const numberValue = typeof value === 'number' && Number.isFinite(value) ? value : 0;
    return `R$ ${numberValue.toFixed(2)}`;
  };

  useEffect(() => {
    try {
      setSession(getCashSession());
      setClosedSessions(getClosedSessions());
      setPageError(null);
    } catch (error) {
      console.error('Erro ao carregar dados do caixa:', error);
      setPageError('Não foi possível carregar os dados do caixa. Tente recarregar a página.');
    } finally {
      setIsReady(true);
    }
  }, [version, cashOpened]);

  const allSales = useMemo(() => getSales(), [version]);
  const movements = useMemo(() => getCashMovements(), [version]);

  const currentSales = useMemo(
    () => allSales.filter(s => !s.cancelled && (session?.openedAt ? s.date >= session.openedAt : true)),
    [allSales, session?.openedAt, version]
  );

  const currentMovements = useMemo(
    () => movements.filter(m => (session?.openedAt ? m.date >= session.openedAt : true)),
    [movements, session?.openedAt, version]
  );

  const totalCash = currentSales.filter(s => s.paymentMethod === 'cash').reduce((acc, s) => acc + safeNumber(s.total), 0);
  const totalPix = currentSales.filter(s => s.paymentMethod === 'pix').reduce((acc, s) => acc + safeNumber(s.total), 0);
  const totalCard = currentSales.filter(s => s.paymentMethod === 'credit' || s.paymentMethod === 'debit').reduce((acc, s) => acc + safeNumber(s.total), 0);
  const totalSangria = currentMovements.filter(m => m.type === 'sangria').reduce((acc, m) => acc + safeNumber(m.amount), 0);
  const totalSuprimento = currentMovements.filter(m => m.type === 'suprimento').reduce((acc, m) => acc + safeNumber(m.amount), 0);
  const currentBalance = safeNumber(session?.initialValue) + totalCash + totalSuprimento - totalSangria;

  const uniqueOperators = useMemo(() => {
    return Array.from(new Set(closedSessions.map(s => s.operator || 'Desconhecido'))).filter(Boolean);
  }, [closedSessions]);

  const filteredSessions = useMemo(() => {
    return closedSessions.filter((session) => {
      const matchesSearch = searchTerm
        ? session.topProduct?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          session.operator?.toLowerCase().includes(searchTerm.toLowerCase())
        : true;

      const matchesOperator = operatorFilter ? (session.operator || 'Desconhecido') === operatorFilter : true;
      const matchesDate = dateFilter ? new Date(session.closedAt).toISOString().split('T')[0] === dateFilter : true;

      return matchesSearch && matchesOperator && matchesDate;
    });
  }, [closedSessions, searchTerm, operatorFilter, dateFilter]);

  if (!isReady) {
    return <LoadingFallback message="Carregando dados do caixa em segurança..." />;
  }

  if (pageError) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="rounded-3xl border border-destructive/20 bg-destructive/5 p-8 text-center">
          <h2 className="text-2xl font-black uppercase text-destructive">Erro ao carregar o caixa</h2>
          <p className="mt-3 text-sm text-muted-foreground">{pageError}</p>
          <Button onClick={() => window.location.reload()} className="mt-6 bg-orange-500 hover:bg-orange-600 text-white uppercase font-black">Recarregar</Button>
        </div>
      </div>
    );
  }

  // FUNÇÃO DE IMPRESSÃO CORRIGIDA
  const handlePrint = (data: any) => {
    setPrintData(data);
    // Timeout pequeno para o React renderizar o HTML do printData antes de chamar o window.print()
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const exportClosedSessions = () => {
    const payload = filteredSessions.map(session => ({
      closedAt: session.closedAt,
      operator: session.operator || 'Desconhecido',
      finalBalance: session.finalBalance,
      cashDifference: session.cashDifference,
      topProduct: session.topProduct,
      observations: session.observations,
    }));

    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `fechamentos-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleOpen = () => {
    const val = safeNumber(initialValue);
    if (!Number.isFinite(val) || val < 0) {
      return toast({ title: "Valor inválido", description: 'Informe um valor inicial válido para abrir o caixa.', variant: "destructive" });
    }
    const operator = user?.email || user?.name || 'Operador';
    openCashStore(val, operator);
    openCashAuth(val, operator);
    setVersion(v => v + 1);
    setInitialValue('');
  };

  const handleAddMovement = (type: 'suprimento' | 'sangria') => {
    const amount = safeNumber(movementAmount);
    const isSangria = type === 'sangria';

    if (isSangria && !movementDesc.trim()) {
      return toast({ title: "Motivo obrigatório", description: 'Sangria exige um comentário de motivo para auditoria.', variant: 'destructive' });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return toast({ title: "Valor inválido", description: 'Informe um valor positivo para o lançamento.', variant: 'destructive' });
    }

    addCashMovement({
      type,
      amount,
      description: movementDesc.trim(),
      operator: user?.email || user?.name,
    });
    setMovementAmount('');
    setMovementDesc('');
    setVersion(v => v + 1);
    toast({ title: isSangria ? 'Sangria registrada' : 'Suprimento registrado', description: 'Movimentação adicionada ao caixa.', variant: 'success' });
  };

  const handleClose = () => {
    if (!session?.openedAt) {
      return toast({ title: "Sessão inválida", description: 'Não há nenhum caixa aberto para encerrar.', variant: 'destructive' });
    }

    const finalCounted = safeNumber(countedValue);
    const cashDifference = countedValue.trim() ? finalCounted - currentBalance : 0;

    archiveCurrentSession({
      sessionId: session.id,
      operator: session.operator,
      openedAt: session.openedAt,
      initialValue: session.initialValue,
      totalCash,
      totalPix,
      totalCard,
      totalSangria,
      totalSuprimento,
      finalBalance: currentBalance,
      cashDifference,
      observations: closingNotes.trim() || 'Nenhuma observação',
      topProduct: currentSales[0]?.items?.[0]?.name || 'Sem vendas',
      totalSalesCount: currentSales.length,
    });
    closeCash();
    closeCashAuth();
    setVersion(v => v + 1);
    setCountedValue('');
    setClosingNotes('');
    toast({ title: 'Caixa encerrado', description: 'Sessão de caixa registrada com histórico profissional.', variant: 'success' });
  };

  return (
    <div className="p-4 max-w-6xl mx-auto space-y-10 mb-20 bg-background text-foreground transition-colors">
      <style>{printStyles}</style>

      {/* ÁREA DE IMPRESSÃO - FORÇADA VISIBILIDADE NO PRINT */}
      <div id="print-area" style={{ display: 'none' }} className="print:block font-mono">
        {printData && (
          <div style={{ width: '80mm', padding: '10px', color: 'black', backgroundColor: 'white' }}>
            <center>
              <h2 style={{ fontSize: '14px', fontWeight: 'bold', margin: '0' }}>RESUMO DE CAIXA</h2>
              <p style={{ fontSize: '10px' }}>{new Date(printData.closedAt).toLocaleString('pt-BR')}</p>
            </center>
            <hr style={{ borderTop: '1px dashed black', margin: '10px 0' }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span>VALOR INICIAL:</span>
              <span>{formatCurrency(safeNumber(printData.initialValue))}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span>VENDAS DINHEIRO (+):</span>
              <span>{formatCurrency(safeNumber(printData.totalCash))}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span>SUPRIMENTOS (+):</span>
              <span>{formatCurrency(safeNumber(printData.totalSuprimento))}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px' }}>
              <span>SANGRIAS (-):</span>
              <span>{formatCurrency(safeNumber(printData.totalSangria))}</span>
            </div>
            
            <hr style={{ borderTop: '1px dashed black', margin: '10px 0' }} />
            
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', fontWeight: 'bold' }}>
              <span>SALDO EM CAIXA:</span>
              <span>{formatCurrency(safeNumber(printData.finalBalance))}</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginTop: '8px' }}>
              <span>Diferença:</span>
              <span>{printData.cashDifference ? formatCurrency(printData.cashDifference) : 'R$ 0,00'}</span>
            </div>

            <hr style={{ borderTop: '1px dashed black', margin: '10px 0' }} />
            
            <div style={{ fontSize: '10px' }}>
              <p>PIX: {formatCurrency(safeNumber(printData.totalPix))}</p>
              <p>CARTÃO: {formatCurrency(safeNumber(printData.totalCard))}</p>
              <p>Operador: {printData.operator || 'Desconhecido'}</p>
              <p style={{ marginTop: '5px' }}>TOP PRODUTO: {printData.topProduct}</p>
              {printData.observations && <p style={{ marginTop: '8px' }}>OBS: {printData.observations}</p>}
            </div>
            <center style={{ marginTop: '20px', fontSize: '10px' }}>--- FIM DO RELATÓRIO ---</center>
          </div>
        )}
      </div>

      {!cashOpened ? (
        <div className="flex flex-col items-center justify-center py-10">
          <div className="bg-card p-8 rounded-3xl border border-orange-500/20 shadow-2xl max-w-md w-full text-center space-y-6">
            <Unlock className="h-10 w-10 text-orange-500 mx-auto" />
            <h2 className="text-2xl font-black uppercase italic tracking-tighter">Abertura de Caixa</h2>
            <Input type="number" placeholder="Valor Inicial R$" className="text-center h-14 bg-muted border-orange-500/30 text-2xl font-mono" value={initialValue} onChange={e => setInitialValue(e.target.value)} />
            <Button onClick={handleOpen} className="w-full h-14 bg-orange-600 hover:bg-orange-700 font-bold text-lg uppercase">INICIAR TURNO</Button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <div className="bg-card p-6 rounded-2xl border border-border space-y-4">
              <h3 className="font-black uppercase flex items-center gap-2 text-orange-600 text-sm italic"><Banknote className="h-5 w-5" /> Lançamentos Avulsos</h3>
              <Input placeholder="Descrição" value={movementDesc} onChange={e => setMovementDesc(e.target.value)} className="bg-muted" />
              <Input type="number" placeholder="Valor R$" value={movementAmount} onChange={e => setMovementAmount(e.target.value)} className="bg-muted font-mono" />
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" className="text-green-600 border-green-500/20 font-bold" onClick={() => handleAddMovement('suprimento')}>+ ENTRADA</Button>
                <Button variant="outline" className="text-red-600 border-red-500/20 font-bold" onClick={() => handleAddMovement('sangria')}>- SAÍDA</Button>
              </div>
            </div>

            <div className="bg-card p-6 rounded-2xl border border-border shadow-sm">
               <h3 className="font-black uppercase flex items-center gap-2 text-muted-foreground text-[10px] italic mb-4 tracking-widest border-b border-border pb-2"><History className="h-4 w-4" /> Movimentações do Turno</h3>
               <div className="max-h-[150px] overflow-y-auto space-y-2 pr-2">
                  {currentMovements.length > 0 ? currentMovements.slice().reverse().map((m, idx) => (
                    <div key={idx} className="flex justify-between items-center p-3 rounded-xl bg-muted/30 border border-border/50 text-xs">
                      <div className="flex items-center gap-2">
                        {m.type === 'suprimento' ? <ArrowUpCircle className="h-3 w-3 text-green-500" /> : <ArrowDownCircle className="h-3 w-3 text-red-500" />}
                        <span className="font-bold">{m.description || 'Ajuste'}</span>
                      </div>
                      <span className={`font-mono ${m.type === 'suprimento' ? 'text-green-500' : 'text-red-500'}`}>{formatCurrency(m.amount)}</span>
                    </div>
                  )) : <p className="text-center text-[10px] text-muted-foreground italic uppercase">Sem movimentações</p>}
               </div>
            </div>

            <Button variant="destructive" onClick={handleClose} className="w-full h-20 font-black text-xl gap-3 uppercase italic shadow-xl">
              <Lock className="h-7 w-7" /> ENCERRAR TURNO
            </Button>
          </div>

          <div className="bg-card p-8 rounded-sm border-t-[12px] border-t-orange-600 shadow-2xl font-mono">
            <h2 className="text-center font-black text-2xl uppercase border-b-2 border-dashed border-border pb-4 mb-6 italic text-foreground">Fechamento</h2>
            <div className="space-y-4 text-sm text-foreground">
              <div className="flex justify-between border-b border-border/50 pb-2"><span>Fundo Inicial:</span> <span>{formatCurrency(safeNumber(session.initialValue))}</span></div>
              <div className="flex justify-between border-b border-border/50 pb-2 text-green-600"><span>Dinheiro (+):</span> <span>{formatCurrency(totalCash)}</span></div>
              <div className="flex justify-between border-b border-border/50 pb-2 text-green-500"><span>Suprimentos (+):</span> <span>{formatCurrency(totalSuprimento)}</span></div>
              <div className="flex justify-between border-b border-border/50 pb-2 text-red-500"><span>Sangrias (-):</span> <span>{formatCurrency(totalSangria)}</span></div>
              <div className="flex justify-between border-b border-border/50 pb-2"><span>Pix / Cartão:</span> <span>{formatCurrency(totalPix + totalCard)}</span></div>
              
              <div className="flex justify-between font-black text-3xl pt-6 border-t-4 border-double border-border mt-6 text-orange-600 italic">
                <span>SALDO:</span> <span>{formatCurrency(currentBalance)}</span>
              </div>

              <div className="grid gap-4 mt-4">
                <Input 
                  type="number" 
                  placeholder="Valor final contado R$" 
                  value={countedValue} 
                  onChange={e => setCountedValue(e.target.value)} 
                  className="bg-muted font-mono" 
                />
                <Textarea 
                  placeholder="Observações de fechamento (motivo, diferenças, ajustes)" 
                  value={closingNotes} 
                  onChange={e => setClosingNotes(e.target.value)} 
                  className="bg-muted min-h-[120px]"
                />
              </div>

              <Button 
                variant="ghost" 
                className="w-full mt-4 text-xs font-bold border border-border" 
                onClick={() => handlePrint({
                  closedAt: new Date().toISOString(),
                  initialValue: session.initialValue,
                  totalCash, totalSangria, totalSuprimento, totalPix, totalCard,
                  finalBalance: currentBalance,
                  cashDifference: countedValue.trim() ? safeNumber(countedValue) - currentBalance : 0,
                  operator: session.operator,
                  observations: closingNotes.trim(),
                  topProduct: "Turno Atual"
                })}
              >
                <Printer className="h-3 w-3 mr-2" /> IMPRIMIR PRÉVIA DO FECHAMENTO
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* HISTÓRICO DE ARQUIVADOS */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-border pb-4">
          <div className="flex items-center gap-2">
            <History className="h-6 w-6 text-orange-500" />
            <div>
              <h3 className="font-black uppercase italic text-xl tracking-tight">Arquivados</h3>
              <p className="text-sm text-muted-foreground">Histórico premium com filtros por data e operador.</p>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full md:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Buscar..." className="pl-10 bg-card border-border" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
            </div>
            <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} className="bg-card border-border" />
            <select value={operatorFilter} onChange={(e) => setOperatorFilter(e.target.value)} className="bg-card border border-border rounded-3xl px-4 py-3 text-sm text-foreground">
              <option value="">Todos os operadores</option>
              {uniqueOperators.map(operator => (
                <option key={operator} value={operator}>{operator}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Total de fechamentos</p>
              <p className="text-2xl font-black">{filteredSessions.length} registros</p>
            </div>
            <Button variant="outline" size="sm" onClick={exportClosedSessions} className="text-foreground border-border">
              Exportar histórico
            </Button>
          </div>

          {filteredSessions.length === 0 ? (
            <div className="p-8">
              <EmptyState
                title="Nenhum fechamento arquivado"
                description="Encerrar um turno criará um histórico profissional de caixa aqui."
              />
            </div>
          ) : (
            filteredSessions.slice().reverse().map((sessionItem) => {
              const isLoss = sessionItem.cashDifference < 0;
              return (
                <div key={sessionItem.id} className="bg-card rounded-3xl border border-border shadow-sm overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setExpandedSession(expandedSession === sessionItem.id ? null : sessionItem.id)}
                    className="w-full flex items-center justify-between gap-4 p-5 text-left"
                  >
                    <div>
                      <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">{new Date(sessionItem.closedAt).toLocaleDateString('pt-BR')}</p>
                      <h4 className="text-lg font-black uppercase tracking-tight">{sessionItem.operator || 'Operador desconhecido'}</h4>
                      <p className="text-sm text-muted-foreground">{sessionItem.topProduct}</p>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <div className="text-right font-black text-lg text-emerald-600">{formatCurrency(sessionItem.finalBalance)}</div>
                      <span className={`rounded-full px-3 py-1 text-[10px] font-black uppercase ${isLoss ? 'bg-red-500/15 text-red-700' : 'bg-emerald-500/15 text-emerald-700'}`}>
                        {isLoss ? 'Diferença negativa' : 'Diferença positiva'}
                      </span>
                    </div>
                  </button>

                  {expandedSession === sessionItem.id && (
                    <div className="border-t border-border/70 bg-muted/50 p-5 space-y-4 text-sm text-muted-foreground">
                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="rounded-2xl bg-background p-4 border border-border">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Aberto em</p>
                          <p className="font-black text-foreground">{new Date(sessionItem.openedAt || '').toLocaleString('pt-BR')}</p>
                        </div>
                        <div className="rounded-2xl bg-background p-4 border border-border">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Finalizado em</p>
                          <p className="font-black text-foreground">{new Date(sessionItem.closedAt).toLocaleString('pt-BR')}</p>
                        </div>
                        <div className="rounded-2xl bg-background p-4 border border-border">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Operador</p>
                          <p className="font-black text-foreground">{sessionItem.operator || 'Desconhecido'}</p>
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-3">
                        <div className="rounded-2xl bg-background p-4 border border-border">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Dinheiro</p>
                          <p className="font-black text-foreground">{formatCurrency(sessionItem.totalCash)}</p>
                        </div>
                        <div className="rounded-2xl bg-background p-4 border border-border">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Cartão + PIX</p>
                          <p className="font-black text-foreground">{formatCurrency(sessionItem.totalCard + sessionItem.totalPix)}</p>
                        </div>
                        <div className="rounded-2xl bg-background p-4 border border-border">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Total de vendas</p>
                          <p className="font-black text-foreground">{sessionItem.totalSalesCount}</p>
                        </div>
                      </div>

                      <div className="grid gap-4 md:grid-cols-2">
                        <div className="rounded-2xl bg-background p-4 border border-border">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Sangrias</p>
                          <p className="font-black text-red-600">{formatCurrency(sessionItem.totalSangria)}</p>
                        </div>
                        <div className="rounded-2xl bg-background p-4 border border-border">
                          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Suprimentos</p>
                          <p className="font-black text-emerald-600">{formatCurrency(sessionItem.totalSuprimento)}</p>
                        </div>
                      </div>

                      <div className="rounded-3xl bg-card p-4 border border-border">
                        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Observações</p>
                        <p className="mt-2 text-sm text-foreground">{sessionItem.observations || 'Nenhuma observação registrada.'}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}