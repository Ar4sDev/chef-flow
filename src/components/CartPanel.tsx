import { useState, useMemo } from 'react';
import { Minus, Plus, Trash2, CreditCard, ShoppingCart, Banknote, QrCode, X, Printer, CheckCircle2, Bike } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { CartItem, Customer, PaymentMethod, Sale } from '@/lib/store';

const paymentLabels: Record<PaymentMethod, string> = {
  credit: 'Cartão de Crédito',
  debit: 'Cartão de Débito',
  pix: 'Pix',
  cash: 'Dinheiro',
};

interface CartPanelProps {
  items: CartItem[];
  customer: Customer;
  observations: string;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemove: (productId: string) => void;
  onCustomerChange: (customer: Customer) => void;
  onObservationsChange: (obs: string) => void;
  onFinalize: (method: PaymentMethod, changeFor?: number) => Sale;
  deliveryFee: number;
  onDeliveryFeeChange: (value: number) => void;
}

export function CartPanel({ 
  items, 
  customer, 
  observations, 
  onUpdateQty, 
  onRemove, 
  onCustomerChange, 
  onObservationsChange, 
  onFinalize,
  deliveryFee,
  onDeliveryFeeChange
}: CartPanelProps) {
  
  const total = useMemo(() => {
    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
    return subtotal + (Number(deliveryFee) || 0);
  }, [items, deliveryFee]);

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod | null>(null);
  const [changeFor, setChangeFor] = useState('');
  const [receipt, setReceipt] = useState<Sale | null>(null);

  const handleFinalize = () => {
    if (!selectedMethod || items.length === 0) return;
    const sale = onFinalize(selectedMethod, selectedMethod === 'cash' && changeFor ? parseFloat(changeFor) : undefined);
    setReceipt(sale);
    setSelectedMethod(null);
    setChangeFor('');
  };

  const closeReceipt = () => setReceipt(null);

  return (
    <>
      <div className="flex flex-col h-full bg-card border-l border-border">
        <div className="p-4 border-b border-border">
          <h2 className="font-bold text-lg flex items-center gap-2 text-card-foreground">
            <ShoppingCart className="h-5 w-5 text-primary" />
            Carrinho
            {items.length > 0 && (
              <span className="gradient-primary text-primary-foreground text-xs font-bold px-2 py-0.5 rounded-full">
                {items.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </h2>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-2">
          <AnimatePresence>
            {items.length === 0 && (
              <p className="text-muted-foreground text-sm text-center py-8">Carrinho vazio</p>
            )}
            {items.map(item => (
              <motion.div
                key={item.product.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex items-center gap-2 bg-muted/50 rounded-lg p-2"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate text-card-foreground">{item.product.name}</p>
                  <p className="text-xs text-muted-foreground">
                    R$ {item.product.price.toFixed(2)} × {item.quantity} = <span className="font-semibold text-card-foreground">R$ {(item.product.price * item.quantity).toFixed(2)}</span>
                  </p>
                </div>
                <div className="flex items-center gap-0.5">
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => onUpdateQty(item.product.id, -1)}>
                    <Minus className="h-3 w-3" />
                  </Button>
                  <span className="text-sm font-bold w-5 text-center text-card-foreground">{item.quantity}</span>
                  <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => onUpdateQty(item.product.id, 1)}>
                    <Plus className="h-3 w-3" />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive" onClick={() => onRemove(item.product.id)}>
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        <div className="border-t border-border p-3 space-y-3 overflow-y-auto max-h-[55%]">
          <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide">Cliente</h3>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label className="text-xs">Nome</Label>
              <Input value={customer.name} onChange={e => onCustomerChange({ ...customer, name: e.target.value })} placeholder="Nome" className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-xs">Telefone</Label>
              <Input value={customer.phone} onChange={e => onCustomerChange({ ...customer, phone: e.target.value })} placeholder="(00) 00000-0000" className="h-8 text-xs" />
            </div>
            <div className="col-span-2">
              <Label className="text-xs">Rua</Label>
              <Input value={customer.street} onChange={e => onCustomerChange({ ...customer, street: e.target.value })} placeholder="Rua..." className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-xs">Número</Label>
              <Input value={customer.number} onChange={e => onCustomerChange({ ...customer, number: e.target.value })} placeholder="Nº" className="h-8 text-xs" />
            </div>
            <div>
              <Label className="text-xs">Bairro</Label>
              <Input value={customer.neighborhood} onChange={e => onCustomerChange({ ...customer, neighborhood: e.target.value })} placeholder="Bairro" className="h-8 text-xs" />
            </div>
          </div>

          <div>
            <Label className="text-xs">Observações do Pedido</Label>
            <Textarea
              value={observations}
              onChange={e => onObservationsChange(e.target.value)}
              placeholder="Sem cebola, enviar talheres..."
              className="text-xs min-h-[50px] resize-none"
            />
          </div>

          <div className="bg-primary/5 p-2 rounded-lg border border-primary/10">
            <Label className="text-[10px] font-black uppercase text-primary flex items-center gap-1.5 mb-1">
              <Bike className="w-3.5 h-3.5" /> Taxa de Entrega
            </Label>
            <Input 
              type="number" 
              placeholder="R$ 0,00" 
              value={deliveryFee || ''} 
              onChange={e => onDeliveryFeeChange(Number(e.target.value))}
              className="h-8 font-bold text-sm border-primary/20"
            />
          </div>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <span className="text-sm text-muted-foreground">Total</span>
            <motion.span key={total} initial={{ scale: 1.15 }} animate={{ scale: 1 }} className="text-xl font-extrabold text-primary">
              R$ {total.toFixed(2)}
            </motion.span>
          </div>

          <h3 className="font-semibold text-xs text-muted-foreground uppercase tracking-wide">Pagamento</h3>
          <div className="grid grid-cols-2 gap-2">
            {([
              { method: 'credit' as const, icon: CreditCard, label: 'Crédito' },
              { method: 'debit' as const, icon: CreditCard, label: 'Débito' },
              { method: 'pix' as const, icon: QrCode, label: 'Pix' },
              { method: 'cash' as const, icon: Banknote, label: 'Dinheiro' },
            ]).map(({ method, icon: Icon, label }) => (
              <button
                key={method}
                onClick={() => setSelectedMethod(method)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold transition-all border ${
                  selectedMethod === method
                    ? 'gradient-primary text-primary-foreground border-transparent'
                    : 'border-border text-card-foreground hover:border-primary/40 hover:bg-primary/5'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {selectedMethod === 'cash' && (
              <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                <Label className="text-xs">Recebido do Cliente:</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={changeFor}
                  onChange={e => setChangeFor(e.target.value)}
                  placeholder="R$ 0,00"
                  className="h-8 text-xs font-bold"
                />
                {changeFor && parseFloat(changeFor) > total && (
                  <p className="text-xs text-green-600 font-bold mt-1">
                    Troco a devolver: R$ {(parseFloat(changeFor) - total).toFixed(2)}
                  </p>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <Button
            onClick={handleFinalize}
            disabled={items.length === 0 || !selectedMethod}
            className="w-full gradient-primary text-primary-foreground font-bold text-sm h-10 gap-2"
          >
            <CheckCircle2 className="h-4 w-4" />
            Finalizar Pedido
          </Button>
        </div>
      </div>

      {/* Recibo Modal (MODIFICADO COM TROCO AUTOMÁTICO) */}
      <AnimatePresence>
        {receipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-foreground/50 flex items-center justify-center p-4"
            onClick={closeReceipt}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              className="bg-card rounded-2xl shadow-elevated max-w-md w-full max-h-[90vh] overflow-y-auto"
            >
              <div className="gradient-primary p-4 rounded-t-2xl flex items-center justify-between text-white">
                <h2 className="font-bold text-lg flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5" />
                  Pedido Finalizado
                </h2>
                <Button size="icon" variant="ghost" onClick={closeReceipt} className="hover:bg-white/20 h-8 w-8 text-white">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <div className="p-6 space-y-4 text-sm">
                <div className="text-xs text-muted-foreground flex justify-between border-b pb-2">
                  <span>{new Date(receipt.date).toLocaleString('pt-BR')}</span>
                  <span className="font-bold">#{receipt.id.slice(0, 8)}</span>
                </div>

                <div className="space-y-1">
                  <h4 className="font-semibold text-card-foreground text-xs uppercase tracking-wide mb-2">Itens do Pedido</h4>
                  {receipt.items.map(item => (
                    <div key={item.product.id} className="flex justify-between text-card-foreground">
                      <span>{item.quantity}× {item.product.name}</span>
                      <span className="font-medium">R$ {(item.product.price * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  {receipt.deliveryFee > 0 && (
                    <div className="flex justify-between text-muted-foreground italic text-xs pt-1">
                      <span>Taxa de Entrega</span>
                      <span>R$ {receipt.deliveryFee.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex justify-between font-black text-primary text-xl italic uppercase">
                    <span>Total Pago</span>
                    <span>R$ {receipt.total.toFixed(2)}</span>
                  </div>

                  <div className="flex justify-between text-xs font-bold text-muted-foreground mt-2 uppercase">
                    <span>Método:</span>
                    <span>{paymentLabels[receipt.method]}</span>
                  </div>

                  {/* EXIBIÇÃO DO TROCO JÁ CALCULADO */}
                  {receipt.method === 'cash' && receipt.changeFor && receipt.changeFor > receipt.total && (
                    <div className="mt-4 bg-green-50 p-3 rounded-xl border border-green-200">
                      <div className="flex justify-between text-[10px] text-green-600 font-bold uppercase mb-1">
                        <span>Recebido do cliente: R$ {receipt.changeFor.toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between items-center text-green-700 font-black italic">
                        <span className="text-xs uppercase">Troco a Devolver:</span>
                        <span className="text-2xl underline decoration-2">
                          R$ {(receipt.changeFor - receipt.total).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-4 flex gap-2">
                  <Button onClick={() => window.print()} className="flex-1 gradient-primary text-primary-foreground font-bold gap-2 h-11">
                    <Printer className="h-4 w-4" />
                    Imprimir Comanda
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}