import type { LiveEvent } from '../types';

export type LiveTickerEntry = {
  id: string;
  message: string;
  timestamp: number;
};

export type FlashDropState = {
  startsAt: number;
  endsAt: number;
  productIds: string[];
};

export type LiveState = {
  viewersByProduct: Record<string, number>;
  stockOverrides: Record<string, number>;
  priceDropOverrides: Record<string, number>;
  activeFlashDrop: FlashDropState | null;
  recentTicker: LiveTickerEntry[];
  leaderboardRankOverrides: Record<string, number>;
};

export type LiveSlice = {
  live: LiveState;
  ingestLiveEvent: (event: LiveEvent) => void;
};

const MAX_TICKER_ITEMS = 12;
let tickerSeq = 0;

export const INITIAL_LIVE_STATE: LiveState = {
  viewersByProduct: {},
  stockOverrides: {},
  priceDropOverrides: {},
  activeFlashDrop: null,
  recentTicker: [],
  leaderboardRankOverrides: {},
};

export function createLiveSlice<T extends LiveSlice>(
  set: (
    partial: Partial<T> | ((state: T) => Partial<T>),
  ) => void,
): LiveSlice {
  return {
    live: { ...INITIAL_LIVE_STATE },

    ingestLiveEvent: event => {
      set(state => {
        const nextLive = { ...state.live };

        switch (event.type) {
          case 'VIEWERS': {
            nextLive.viewersByProduct = {
              ...state.live.viewersByProduct,
              [event.productId]: event.count,
            };
            break;
          }
          case 'STOCK': {
            nextLive.stockOverrides = {
              ...state.live.stockOverrides,
              [event.productId]: event.left,
            };
            break;
          }
          case 'PRICE_DROP': {
            nextLive.priceDropOverrides = {
              ...state.live.priceDropOverrides,
              [event.productId]: event.newPrice,
            };
            break;
          }
          case 'FLASH_DROP': {
            nextLive.activeFlashDrop = {
              startsAt: event.startsAt,
              endsAt: event.endsAt,
              productIds: event.productIds,
            };
            break;
          }
          case 'REWARD_UNLOCKED': {
            tickerSeq += 1;
            const entry: LiveTickerEntry = {
              id: `tick_${Date.now()}_${tickerSeq}`,
              message: `${event.user} unlocked ${event.reward}`,
              timestamp: Date.now(),
            };
            nextLive.recentTicker = [
              entry,
              ...state.live.recentTicker,
            ].slice(0, MAX_TICKER_ITEMS);
            break;
          }
          case 'RANK_CHANGE': {
            nextLive.leaderboardRankOverrides = {
              ...state.live.leaderboardRankOverrides,
              [event.userId]: event.rank,
            };
            break;
          }
        }

        return { live: nextLive } as Partial<T>;
      });
    },
  };
}
