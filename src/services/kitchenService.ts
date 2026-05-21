import { getKitchenOrders, updateKitchenOrderStatus } from '@/lib/store';
import type { KitchenOrder, KitchenOrderStatus } from '@/lib/store';

const KITCHEN_DELAY_MINUTES = 10;

export function loadKitchenOrders(): KitchenOrder[] {
  return getKitchenOrders();
}

export function advanceKitchenOrderStatus(id: string, currentStatus: KitchenOrderStatus): KitchenOrderStatus | null {
  const order = getKitchenOrders().find((item) => item.id === id);
  const statusFlow: Record<KitchenOrderStatus, KitchenOrderStatus | null> = {
    pending: 'preparing',
    preparing: 'ready',
    ready: 'delivered',
    delivered: null,
  };
  const nextStatus = statusFlow[currentStatus];
  if (!nextStatus) return null;
  updateKitchenOrderStatus(id, nextStatus);
  return nextStatus;
}

export function computeOrderElapsed(order: KitchenOrder) {
  const started = new Date(order.createdAt).getTime();
  const diff = Math.max(Date.now() - started, 0);
  const minutes = Math.floor(diff / 60000);
  const seconds = Math.floor((diff % 60000) / 1000);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function isOrderDelayed(order: KitchenOrder) {
  const started = new Date(order.createdAt).getTime();
  return Date.now() - started > KITCHEN_DELAY_MINUTES * 60 * 1000 && (order.status === 'pending' || order.status === 'preparing');
}

export function playNewOrderTone() {
  if (typeof window === 'undefined' || !window.AudioContext) return;
  try {
    const audioCtx = new window.AudioContext();
    const oscillator = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    oscillator.type = 'triangle';
    oscillator.frequency.value = 880;
    gain.gain.value = 0.12;
    oscillator.connect(gain);
    gain.connect(audioCtx.destination);
    oscillator.start();
    oscillator.stop(audioCtx.currentTime + 0.12);
    oscillator.onended = () => audioCtx.close();
  } catch (error) {
    console.warn('Falha ao reproduzir som de pedido', error);
  }
}
