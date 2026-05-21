import { useState, useMemo } from 'react';
import { Search, ShoppingBag, Star } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { ProductCard } from '@/components/ProductCard';
import { CartPanel } from '@/components/CartPanel';
import { getProducts, saveSale, findCustomerByPhone, addKitchenOrder } from '@/lib/store';
import type { CartItem, Customer, PaymentMethod, Product, Sale } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

const emptyCustomer: Customer = { name: '', phone: '', street: '', number: '', neighborhood: '', complement: '' };

const printStyles = `
  @media print {
    body * { visibility: hidden !important; }
    #comanda-print, #comanda-print * { visibility: visible !important; }
    #comanda-print { 
      position: absolute !important; 
      left: 0 !important; 
      top: 0 !important; 
      width: 80mm !important; 
      background: white !important; 
      color: black !important; 
      padding: 5mm !important;
      display: block !important;
      font-family: 'Courier New', Courier, monospace !important;
    }
  }
`;

export default function Sales() {
  const [products] = useState(getProducts);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState('');
  const [customer, setCustomer] = useState<Customer>(emptyCustomer);
  const [observations, setObservations] = useState('');
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [lastSale, setLastSale] = useState<Sale | null>(null);

  const categories = useMemo(() => {
    const activeProducts = products.filter(p => !p.isPaused);
    return [...new Set(activeProducts.map(p => p.category))];
  }, [products]);

  const filtered = useMemo(() => {
    let list = products.filter(p => !p.isPaused);
    if (activeCategory) list = list.filter(p => p.category === activeCategory);
    if (search) list = list.filter(p => p.name.toLowerCase().includes(search.toLowerCase()));
    return list;
  }, [products, activeCategory, search]);

  const totalCalculated = useMemo(() => {
    const subtotal = cart.reduce((s, i) => s + i.product.price * i.quantity, 0);
    return subtotal + (Number(deliveryFee) || 0);
  }, [cart, deliveryFee]);

  const showCrossSell = useMemo(() => {
    const hasBurger = cart.some(i => i.product.category === 'Lanches');
    const hasSide = cart.some(i => i.product.category === 'Acompanhamentos' || i.product.category === 'Bebidas');
    return hasBurger && !hasSide && cart.length > 0;
  }, [cart]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(i => i.product.id === product.id);
      if (existing) return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i);
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleCustomerUpdate = (updatedCustomer: Customer) => {
    const phone = updatedCustomer.phone.replace(/\D/g, '');
    if (phone !== customer.phone && (phone.length === 10 || phone.length === 11)) {
      const history = findCustomerByPhone(phone);
      if (history) {
        setCustomer(history);
        toast({
          title: "Cliente Reconhecido!",
          description: `Dados de ${history.name} preenchidos automaticamente.`,
        });
        return;
      }
    }
    setCustomer(updatedCustomer);
  };

  // --- NOVA FUNÇÃO: SINCRONIZAÇÃO COM A COZINHA ---
  const { user } = useAuth();

  const enviarParaCozinha = (sale: Sale) => {
    try {
      addKitchenOrder({
        orderRef: sale.id,
        time: new Date(sale.date).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
        items: sale.items.map(item => ({
          name: item.product.name,
          quantity: item.quantity,
        })),
        customer: sale.customer?.name || 'Balcão',
        status: 'pending',
        operator: user?.email || user?.name || 'Operador',
      });
    } catch (err) {
      console.error('Erro ao enviar para cozinha:', err);
    }
  };

  const finalize = (method: PaymentMethod, changeFor?: number): Sale => {
    const sale = saveSale({ 
      items: cart, 
      customer, 
      paymentMethod: method, 
      total: totalCalculated, 
      observations, 
      changeFor,
      deliveryFee: Number(deliveryFee)
    } as any);
    
    // Envia automaticamente para a tela de cozinha
    enviarParaCozinha(sale);

    setLastSale(sale);
    
    setTimeout(() => {
      window.print();
      setLastSale(null);
    }, 400);

    setCart([]);
    setCustomer(emptyCustomer);
    setObservations('');
    setDeliveryFee(0);
    
    toast({ 
      title: '✅ Venda finalizada!',
      description: 'O pedido foi enviado para o monitor da cozinha.'
    });
    return sale;
  };

  const translatePayment = (method: string) => {
    const methods: Record<string, string> = {
      'cash': 'DINHEIRO', 'pix': 'PIX', 'credit': 'CARTÃO DE CRÉDITO', 'debit': 'CARTÃO DE DÉBITO'
    };
    return methods[method] || method.toUpperCase();
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] bg-background text-foreground transition-colors duration-300">
      <style>{printStyles}</style>

      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="p-4 space-y-3 bg-card border-b border-border">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              value={search} 
              onChange={e => setSearch(e.target.value)} 
              placeholder="Buscar no cardápio..." 
              className="pl-10 bg-muted/50 border-border" 
            />
          </div>

          <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar text-foreground">
            <button
              onClick={() => setActiveCategory(null)}
              className={`px-4 py-2 rounded-full text-xs font-black uppercase italic transition-all border ${
                !activeCategory ? 'bg-orange-500 text-white border-orange-500' : 'bg-muted border-border text-muted-foreground'
              }`}
            >
              Todos
            </button>
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-4 py-2 rounded-full text-xs font-black uppercase italic transition-all border ${
                  activeCategory === cat ? 'bg-orange-500 text-white border-orange-500' : 'bg-muted border-border text-muted-foreground'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 bg-background/50">
          <motion.div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4" layout>
            {filtered.map(product => (
              <ProductCard key={product.id} product={product} onAdd={addToCart} />
            ))}
          </motion.div>
        </div>
      </div>

      <div className="w-80 xl:w-96 flex-shrink-0 hidden md:flex flex-col border-l border-border bg-card/50 backdrop-blur-sm">
        <AnimatePresence>
          {showCrossSell && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="bg-orange-500/10 border-b border-orange-500/20 p-3 overflow-hidden"
            >
              <div className="flex items-center gap-2 text-orange-600 font-bold text-xs uppercase italic">
                <Star className="h-3 w-3 fill-orange-500" />
                Dica do Chef!
              </div>
              <p className="text-[10px] text-muted-foreground leading-tight mt-1">
                Que tal uma batata ou bebida para acompanhar seu lanche?
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <CartPanel
          items={cart}
          customer={customer}
          observations={observations}
          onUpdateQty={(id, d) => {
            setCart(prev => prev.map(i => i.product.id === id ? { ...i, quantity: Math.max(1, i.quantity + d) } : i));
          }}
          onRemove={(id) => {
            setCart(prev => prev.filter(i => i.product.id !== id));
          }}
          onCustomerChange={handleCustomerUpdate}
          onObservationsChange={setObservations}
          onFinalize={finalize}
          deliveryFee={deliveryFee}
          onDeliveryFeeChange={setDeliveryFee}
        />
      </div>

      {/* COMANDA DE IMPRESSÃO */}
      <div id="comanda-print" style={{ display: 'none' }} className="print:block text-black">
        {lastSale && (
          <div style={{ width: '75mm' }}>
            <center>
              <h2 style={{ fontSize: '16px', margin: '0', fontWeight: 'bold' }}>PEDIDO CONFIRMADO</h2>
              <p style={{ fontSize: '10px' }}>{new Date(lastSale.date).toLocaleString('pt-BR')}</p>
            </center>

            <hr style={{ borderTop: '1px dashed black', margin: '10px 0' }} />

            <div style={{ fontSize: '12px', fontWeight: 'bold' }}>
              ITEM / QTD <span style={{ float: 'right' }}>VALOR</span>
            </div>
            
            {lastSale.items.map((item, idx) => (
              <div key={idx} style={{ fontSize: '12px', margin: '5px 0' }}>
                {item.quantity}x {item.product.name}
                <span style={{ float: 'right' }}>R$ {(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}

            <hr style={{ borderTop: '1px dashed black', margin: '10px 0' }} />

            <div style={{ fontSize: '12px' }}>
              <div>Subtotal: <span style={{ float: 'right' }}>R$ {(lastSale.total - ((lastSale as any).deliveryFee || 0)).toFixed(2)}</span></div>
              <div style={{ fontWeight: 'bold', marginTop: '4px' }}>
                TAXA MOTOBOY: <span style={{ float: 'right' }}>R$ {((lastSale as any).deliveryFee || 0).toFixed(2)}</span>
              </div>
              <div style={{ fontSize: '16px', fontWeight: 'black', marginTop: '8px', borderTop: '1px solid black', paddingTop: '5px' }}>
                TOTAL: <span style={{ float: 'right' }}>R$ {lastSale.total.toFixed(2)}</span>
              </div>
            </div>

            <hr style={{ borderTop: '1px dashed black', margin: '10px 0' }} />

            <div style={{ fontSize: '11px' }}>
              <p><strong>PAGAMENTO:</strong> {translatePayment(lastSale.paymentMethod)}</p>
              {lastSale.changeFor && lastSale.changeFor > 0 && (
                <p><strong>TROCO PARA:</strong> R$ {lastSale.changeFor.toFixed(2)}</p>
              )}
              {lastSale.customer?.name && (
                <div style={{ marginTop: '8px', padding: '5px', border: '1px solid black' }}>
                  <p><strong>CLIENTE:</strong> {lastSale.customer.name}</p>
                  <p><strong>ENDEREÇO:</strong> {lastSale.customer.street}, {lastSale.customer.number}</p>
                  <p><strong>BAIRRO:</strong> {lastSale.customer.neighborhood}</p>
                  {lastSale.customer.phone && <p><strong>TEL:</strong> {lastSale.customer.phone}</p>}
                </div>
              )}
              {lastSale.observations && (
                <p style={{ marginTop: '5px', fontSize: '10px' }}><strong>OBS:</strong> {lastSale.observations}</p>
              )}
            </div>
            <center style={{ marginTop: '20px', fontSize: '9px' }}>--- OBRIGADO PELA PREFERÊNCIA ---</center>
          </div>
        )}
      </div>
    </div>
  );
}