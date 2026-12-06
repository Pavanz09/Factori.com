import { useEffect, useState } from 'react';
import { MOCK_LEADERBOARD } from '../data/leaderboard';
import { PRODUCTS } from '../data/products';
import { useAppStore } from '../store/useAppStore';
import type { LiveEvent } from '../types';

export type LiveListener = (event: LiveEvent) => void;

const SAMPLE_SHOPPERS = [
  'Aarav',
  'Diya',
  'Rohan',
  'Sneha',
  'Vikram',
  'Ananya',
  'Devansh',
  'Kavya',
];

const SAMPLE_UNLOCK_LABELS = [
  'a Virat Kohli Signed Tee',
  'a MS Dhoni #7 Collector Tee',
  'Free Express Shipping',
  'a PVR Prime Movie Ticket',
  'a Golden Mystery Box',
];

const FLASH_DROP_PRODUCT_IDS = [
  'cl-03',
  'cl-06',
  'gd-01',
  'gd-04',
  'hm-04',
];

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickRandom<T>(items: T[]): T {
  return items[randomInt(0, items.length - 1)];
}

class LiveService {
  private listeners = new Set<LiveListener>();
  private timers = new Set<ReturnType<typeof setTimeout>>();
  private running = false;
  private refCount = 0;

  isRunning(): boolean {
    return this.running;
  }

  subscribe(listener: LiveListener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  emit(event: LiveEvent): void {
    useAppStore.getState().ingestLiveEvent(event);
    this.listeners.forEach(listener => listener(event));
  }

  acquire(): () => void {
    this.refCount += 1;
    if (!this.running) {
      this.start();
    }
    return () => {
      this.refCount = Math.max(0, this.refCount - 1);
      if (this.refCount === 0) {
        this.stop();
      }
    };
  }

  start(): void {
    if (this.running) {
      return;
    }
    this.running = true;

    const now = Date.now();
    this.emit({
      type: 'FLASH_DROP',
      startsAt: now,
      endsAt: now + 2 * 60 * 60 * 1000,
      productIds: FLASH_DROP_PRODUCT_IDS,
    });

    this.scheduleNext(2200, 4200, () => {
      const product = pickRandom(PRODUCTS);
      this.emit({
        type: 'VIEWERS',
        productId: product.id,
        count: randomInt(12, 94),
      });
    });

    this.scheduleNext(5000, 9000, () => {
      const product = pickRandom(PRODUCTS);
      const nextStock = Math.max(1, Math.min(product.stock, randomInt(1, 5)));
      this.emit({
        type: 'STOCK',
        productId: product.id,
        left: nextStock,
      });
    });

    this.scheduleNext(10000, 16000, () => {
      const product = pickRandom(PRODUCTS);
      const dropAmount = Math.max(100, Math.round((product.price * 0.1) / 50) * 50);
      this.emit({
        type: 'PRICE_DROP',
        productId: product.id,
        newPrice: Math.max(499, product.price - dropAmount),
      });
    });

    this.scheduleNext(4500, 8500, () => {
      this.emit({
        type: 'REWARD_UNLOCKED',
        user: pickRandom(SAMPLE_SHOPPERS),
        reward: pickRandom(SAMPLE_UNLOCK_LABELS),
      });
    });

    this.scheduleNext(7500, 13000, () => {
      const idx = randomInt(0, MOCK_LEADERBOARD.length - 1);
      const entry = MOCK_LEADERBOARD[idx];
      const delta = Math.random() < 0.5 ? -1 : 1;
      const rank = Math.max(
        1,
        Math.min(MOCK_LEADERBOARD.length, idx + 1 + delta),
      );
      this.emit({
        type: 'RANK_CHANGE',
        userId: entry.id,
        rank,
      });
    });
  }

  stop(): void {
    this.running = false;
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();
  }

  private scheduleNext(
    minDelayMs: number,
    maxDelayMs: number,
    callback: () => void,
  ): void {
    if (!this.running) {
      return;
    }
    const timer = setTimeout(() => {
      this.timers.delete(timer);
      if (!this.running) {
        return;
      }
      callback();
      this.scheduleNext(minDelayMs, maxDelayMs, callback);
    }, randomInt(minDelayMs, maxDelayMs));

    this.timers.add(timer);
  }
}

export const liveService = new LiveService();

export function useLiveEvents() {
  const [lastEvent, setLastEvent] = useState<LiveEvent | null>(null);
  const recentTicker = useAppStore(state => state.live.recentTicker);
  const activeFlashDrop = useAppStore(state => state.live.activeFlashDrop);

  useEffect(() => {
    const release = liveService.acquire();
    const unsubscribe = liveService.subscribe(event => {
      setLastEvent(event);
    });
    return () => {
      unsubscribe();
      release();
    };
  }, []);

  return {
    lastEvent,
    recentTicker,
    activeFlashDrop,
  };
}

export function useProductLive(productId: string) {
  const viewers = useAppStore(
    state => state.live.viewersByProduct[productId] ?? null,
  );
  const stockOverride = useAppStore(
    state => state.live.stockOverrides[productId] ?? null,
  );
  const priceDrop = useAppStore(
    state => state.live.priceDropOverrides[productId] ?? null,
  );
  const isFlashDrop = useAppStore(
    state =>
      state.live.activeFlashDrop?.productIds.includes(productId) ?? false,
  );

  useEffect(() => {
    const release = liveService.acquire();
    return () => {
      release();
    };
  }, []);

  return {
    viewers,
    stockOverride,
    priceDrop,
    isFlashDrop,
  };
}
