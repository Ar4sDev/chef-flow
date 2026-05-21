import { safeGetJson, safeSetJson } from '@/lib/storage';

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  isPaused?: boolean;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Customer {
  name: string;
  phone: string;
  street: string;
  number: string;
  neighborhood: string;
  complement: string;
}

export type PaymentMethod = 'credit' | 'debit' | 'pix' | 'cash';

export type KitchenOrderStatus = 'pending' | 'preparing' | 'ready' | 'delivered';

export interface KitchenOrderItem {
  name: string;
  quantity: number;
}

export interface KitchenOrder {
  id: string;
  orderRef: string;
  createdAt: string;
  time: string;
  items: KitchenOrderItem[];
  customer: string;
  status: KitchenOrderStatus;
  operator?: string;
}

// Adicionado 'status' para o Modo Cozinha (KDS)
export interface Sale {
  method: string;
  id: string;
  items: CartItem[];
  customer: Customer;
  paymentMethod: PaymentMethod;
  total: number;
  date: string;
  observations: string;
  changeFor?: number;
  cancelled?: boolean;
  status: KitchenOrderStatus; // Novo campo KDS
  deliveryFee?: number; // Campo para evitar erro de tipagem no Sales.tsx
}

export interface CashMovement {
  id: string;
  type: 'sangria' | 'suprimento';
  amount: number;
  description: string;
  note?: string;
  operator?: string;
  date: string;
}

export interface CashSession {
  id: string;
  isOpen: boolean;
  openedAt: string | null;
  initialValue: number;
  operator?: string;
}

export interface ClosedSession {
  id: string;
  sessionId: string;
  operator?: string;
  openedAt: string | null;
  closedAt: string;
  initialValue: number;
  totalCash: number;
  totalSangria: number;
  totalSuprimento: number;
  totalPix: number;
  totalCard: number;
  finalBalance: number;
  cashDifference: number;
  observations?: string;
  topProduct: string;
  totalSalesCount: number;
}

const PRODUCTS_KEY = 'pdv_products';
const SALES_KEY = 'pdv_sales';
const MOVEMENTS_KEY = 'pdv_cash_movements';
const CASH_SESSION_KEY = 'pdv_cash_session';
const CLOSED_SESSIONS_KEY = 'pdv_closed_sessions';
const KITCHEN_ORDERS_KEY = 'pdv_kitchen_orders';

const defaultProducts: Product[] = [
  { id: '1', name: 'X-Burger', price: 22.90, image: '', category: 'Lanches', isPaused: false },
  { id: '2', name: 'X-Salada', price: 25.90, image: '', category: 'Lanches', isPaused: false },
  { id: '3', name: 'X-Bacon', price: 28.90, image: '', category: 'Lanches', isPaused: false },
  { id: '4', name: 'Hot Dog', price: 15.90, image: '', category: 'Lanches', isPaused: false },
  { id: '5', name: 'Coca-Cola 350ml', price: 6.00, image: '', category: 'Bebidas', isPaused: false },
  { id: '6', name: 'Suco Natural', price: 8.00, image: '', category: 'Bebidas', isPaused: false },
  { id: '7', name: 'Água Mineral', price: 3.50, image: '', category: 'Bebidas', isPaused: false },
  { id: '8', name: 'Batata Frita', price: 12.00, image: '', category: 'Acompanhamentos', isPaused: false },
  { id: '9', name: 'Onion Rings', price: 14.00, image: '', category: 'Acompanhamentos', isPaused: false },
  { id: '10', name: 'Milk Shake', price: 16.00, image: '', category: 'Sobremesas', isPaused: false },
];

// --- GESTÃO DE PRODUTOS ---

export function getProducts(): Product[] {
  const stored = safeGetJson<Product[] | null>(PRODUCTS_KEY, null);
  if (stored) return stored;
  if (typeof window !== 'undefined') safeSetJson(PRODUCTS_KEY, defaultProducts);
  return defaultProducts;
}

export function saveProducts(products: Product[]): void {
  safeSetJson(PRODUCTS_KEY, products);
}

// --- GESTÃO DE VENDAS ---
export function getSales(): Sale[] {
  return safeGetJson<Sale[]>(SALES_KEY, []);
}

// CRM Inteligente: Busca cliente pelo telefone no histórico
export function findCustomerByPhone(phone: string): Customer | null {
  const sales = getSales();
  // Busca a venda mais recente desse telefone para pegar o endereço atualizado
  const lastSale = [...sales].reverse().find(s => s.customer?.phone === phone);
  return lastSale ? lastSale.customer : null;
}

export function saveSale(sale: Omit<Sale, 'id' | 'date' | 'status'>): Sale {
  const sales = getSales();
  const newSale: Sale = {
    ...sale,
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
    status: 'pending', // Toda venda nova começa como pendente para a cozinha
  };
  sales.push(newSale);
  safeSetJson(SALES_KEY, sales);
  return newSale;
}

// Função para o KDS: Atualizar status do pedido (preparando, pronto, etc)
export function updateSaleStatus(id: string, status: Sale['status']): void {
  const sales = getSales();
  const idx = sales.findIndex(s => s.id === id);
  if (idx !== -1) {
    sales[idx].status = status;
    safeSetJson(SALES_KEY, sales);
  }
}

export function getSalesBySession(openedAt: string | null): Sale[] {
  const sales = getSales();
  if (!openedAt) return [];
  return sales.filter(s => !s.cancelled && s.date >= openedAt);
}

export function cancelSale(id: string): void {
  const sales = getSales();
  const idx = sales.findIndex(s => s.id === id);
  if (idx !== -1) {
    sales[idx].cancelled = true;
    safeSetJson(SALES_KEY, sales);
  }
}

// --- GESTÃO DE MOVIMENTAÇÕES ---
export function getCashMovements(): CashMovement[] {
  return safeGetJson<CashMovement[]>(MOVEMENTS_KEY, []);
}

export function addCashMovement(movement: Omit<CashMovement, 'id' | 'date'>): CashMovement {
  const movements = getCashMovements();
  const newMovement: CashMovement = {
    ...movement,
    id: crypto.randomUUID(),
    date: new Date().toISOString(),
  };
  movements.push(newMovement);
  safeSetJson(MOVEMENTS_KEY, movements);
  return newMovement;
}

// --- GESTÃO DE SESSÃO DE CAIXA ---
export function getCashSession(): CashSession {
  return safeGetJson<CashSession>(CASH_SESSION_KEY, {
    id: '',
    isOpen: false,
    openedAt: null,
    initialValue: 0,
    operator: undefined,
  });
}

export function openCash(initialValue: number, operator?: string): CashSession {
  const session: CashSession = {
    id: crypto.randomUUID(),
    isOpen: true,
    openedAt: new Date().toISOString(),
    initialValue: initialValue,
    operator,
  };
  safeSetJson(CASH_SESSION_KEY, session);
  return session;
}

export function getClosedSessions(): ClosedSession[] {
  return safeGetJson<ClosedSession[]>(CLOSED_SESSIONS_KEY, []);
}

export function archiveCurrentSession(sessionData: Omit<ClosedSession, 'id' | 'closedAt'>): void {
  const closedSessions = getClosedSessions();
  const newClosedSession: ClosedSession = {
    ...sessionData,
    id: crypto.randomUUID(),
    closedAt: new Date().toISOString(),
  };
  closedSessions.push(newClosedSession);
  safeSetJson(CLOSED_SESSIONS_KEY, closedSessions);
}

export function getKitchenOrders(): KitchenOrder[] {
  return safeGetJson<KitchenOrder[]>(KITCHEN_ORDERS_KEY, []);
}

export function saveKitchenOrders(orders: KitchenOrder[]): void {
  safeSetJson(KITCHEN_ORDERS_KEY, orders);
}

export function addKitchenOrder(order: Omit<KitchenOrder, 'id' | 'createdAt'>): KitchenOrder {
  const orders = getKitchenOrders();
  const newOrder: KitchenOrder = {
    ...order,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  orders.push(newOrder);
  saveKitchenOrders(orders);
  return newOrder;
}

export function updateKitchenOrderStatus(id: string, status: KitchenOrderStatus): void {
  const orders = getKitchenOrders();
  const next = orders.map(order => order.id === id ? { ...order, status } : order);
  saveKitchenOrders(next);
}

export function closeCash(): void {
  localStorage.removeItem(CASH_SESSION_KEY);
  localStorage.removeItem(MOVEMENTS_KEY);
}

export function toggleProductPause(id: string): void {
  const products = getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx !== -1) {
    products[idx].isPaused = !products[idx].isPaused;
    saveProducts(products);
  }
}

export function addProduct(product: Omit<Product, 'id'>): Product {
  const products = getProducts();
  const newProduct = { ...product, id: crypto.randomUUID(), isPaused: false };
  products.push(newProduct);
  saveProducts(products);
  return newProduct;
}

export function updateProduct(id: string, updates: Partial<Product>): void {
  const products = getProducts();
  const idx = products.findIndex(p => p.id === id);
  if (idx !== -1) {
    products[idx] = { ...products[idx], ...updates };
    saveProducts(products);
  }
}

export function deleteProduct(id: string): void {
  const products = getProducts().filter(p => p.id !== id);
  saveProducts(products);
}