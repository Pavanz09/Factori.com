import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { createCartSlice, INITIAL_CART_STATE, type CartSlice } from './cartSlice';
import { createLiveSlice, INITIAL_LIVE_STATE, type LiveSlice } from './liveSlice';
import {
  createInitialQuestsState,
  createQuestsSlice,
  type QuestsSlice,
} from './questsSlice';
import {
  createRewardsSlice,
  INITIAL_REWARDS_STATE,
  type RewardsSlice,
} from './rewardsSlice';
import { appStorage } from './storage';
import { createUserSlice, INITIAL_USER_STATE, type UserSlice } from './userSlice';
import { clearTrackedEvents } from '../utils/track';

export type AppStore = UserSlice &
  CartSlice &
  QuestsSlice &
  RewardsSlice &
  LiveSlice & {
    resetDemoData: () => void;
  };

export const useAppStore = create<AppStore>()(
  persist(
    (set, get) => ({
      ...createUserSlice(set, get),
      ...createCartSlice(set, get),
      ...createQuestsSlice(set, get),
      ...createRewardsSlice(set, get),
      ...createLiveSlice(set),
      resetDemoData: () => {
        clearTrackedEvents();
        set({
          user: { ...INITIAL_USER_STATE },
          cart: { ...INITIAL_CART_STATE },
          rewards: { ...INITIAL_REWARDS_STATE },
          quests: createInitialQuestsState(),
          live: { ...INITIAL_LIVE_STATE },
        });
      },
    }),
    {
      name: 'factori-app-store-v1',
      storage: createJSONStorage(() => appStorage),
      partialize: state => ({
        user: state.user,
        cart: state.cart,
        rewards: state.rewards,
      }),
      onRehydrateStorage: () => state => {
        // Re-derive quest progress and gift sync immediately after disk hydration.
        state?.recomputeQuests();
      },
    },
  ),
);
