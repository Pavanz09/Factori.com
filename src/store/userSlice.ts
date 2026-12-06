import { DAILY_STREAK_BASE_COINS } from '../data/quests';
import type { CoinHistoryEntry, StreakHistoryEntry } from '../types';
import { getLocalDateKey, getPreviousDateKey } from '../utils/time';
import { track } from '../utils/track';

export type ThemePreference = 'system' | 'light' | 'dark';

export type GiftRecipient = {
  recipientName: string;
  occasion: string;
  message: string;
};

export type InstagramChallengeEntry = {
  handle: string;
  postUrl: string;
  views: number;
  submittedAt: number;
};

export type MembershipTierInfo = {
  tierName: 'Bronze' | 'Silver' | 'Gold' | 'Obsidian VIP';
  nextTierName: string | null;
  summary: string;
};

export function getMembershipTier(level: number): MembershipTierInfo {
  if (level <= 1) {
    return {
      tierName: 'Bronze',
      nextTierName: 'Silver',
      summary: 'Standard 5+1 Signed Tee & Milestone perks active',
    };
  }
  if (level === 2) {
    return {
      tierName: 'Silver',
      nextTierName: 'Gold',
      summary: '10% lower spend goals across shipping, scratch & movie passes',
    };
  }
  if (level === 3) {
    return {
      tierName: 'Gold',
      nextTierName: 'Obsidian VIP',
      summary: '20% lower spend goals (Movie Ticket unlocks at ₹8,000)',
    };
  }
  return {
    tierName: 'Obsidian VIP',
    nextTierName: null,
    summary: 'Maximum 20% discount thresholds + free express gift wrap',
  };
}

export const GUEST_WELCOME_BONUS_COINS = 50;

export type UserState = {
  id: string;
  name: string;
  phone?: string;
  isGuest: boolean;
  hasOnboarded: boolean;
  hasAuthenticated: boolean;
  selectedCelebrityId: string | null;
  preferredCategories: string[];
  level: number;
  xp: number;
  coins: number;
  coinHistory: CoinHistoryEntry[];
  streak: number;
  streakHistory: StreakHistoryEntry[];
  lastCheckInDate: string | null;
  streakFreezes: number;
  wishlistIds: string[];
  themePreference: ThemePreference;
  flashDropRemindMe: boolean;
  birthdayDate: string | null;
  lastSquadShareDate: string | null;
  giftRecipient: GiftRecipient | null;
  instagramEntry: InstagramChallengeEntry | null;
  debugDayOffset: number;
};

export type CheckInResult = {
  claimed: boolean;
  coinsAwarded: number;
  usedFreeze: boolean;
  newStreak: number;
};

export type UserSlice = {
  user: UserState;
  completeOnboarding: (celebrityId: string, categories: string[]) => void;
  setCelebrity: (celebrityId: string) => void;
  loginWithPhone: (name: string, phone: string) => void;
  continueAsGuest: () => void;
  logout: () => void;
  claimDailyCheckIn: (todayDate?: string) => CheckInResult;
  addXp: (amount: number) => void;
  addCoins: (amount: number, label?: string) => void;
  spendCoins: (amount: number, label?: string) => boolean;
  addStreakFreeze: (count?: number) => void;
  toggleWishlist: (productId: string) => void;
  setThemePreference: (pref: ThemePreference) => void;
  toggleFlashDropReminder: () => void;
  setBirthdayDate: (dateLabel: string) => void;
  claimSquadShareBonus: (todayDate: string) => boolean;
  setGiftRecipient: (gift: GiftRecipient | null) => void;
  submitInstagramEntry: (handle: string, postUrl: string) => void;
  clearInstagramEntry: () => void;
  advanceDebugDay: () => void;
};

export function computeLevelFromXp(xp: number): number {
  if (xp < 500) {
    return 1;
  }
  if (xp < 1500) {
    return 2;
  }
  return 3 + Math.floor((xp - 1500) / 1000);
}

export function getXpForNextLevel(level: number): number {
  if (level <= 1) {
    return 500;
  }
  if (level === 2) {
    return 1500;
  }
  return 1500 + (level - 2) * 1000;
}

const MAX_HISTORY_ENTRIES = 25;
let historySeq = 0;

function makeCoinEntry(label: string, delta: number): CoinHistoryEntry {
  historySeq += 1;
  return {
    id: `ch_${Date.now()}_${historySeq}`,
    label,
    delta,
    timestamp: Date.now(),
  };
}

export const INITIAL_USER_STATE: UserState = {
  id: 'user-local',
  name: 'Shopper',
  isGuest: true,
  hasOnboarded: true,
  hasAuthenticated: false,
  selectedCelebrityId: 'celeb-virat',
  preferredCategories: ['Clothing', 'Gadgets', 'Home'],
  level: 1,
  xp: 0,
  coins: 150,
  coinHistory: [
    {
      id: 'ch_welcome',
      label: 'Starter Drop Balance',
      delta: 150,
      timestamp: Date.now(),
    },
  ],
  streak: 0,
  streakHistory: [],
  lastCheckInDate: null,
  streakFreezes: 1,
  wishlistIds: [],
  themePreference: 'system',
  flashDropRemindMe: false,
  birthdayDate: null,
  lastSquadShareDate: null,
  giftRecipient: null,
  instagramEntry: null,
  debugDayOffset: 0,
};

type SliceCreator<T> = (
  set: (partial: Partial<T> | ((state: T) => Partial<T>)) => void,
  get: () => T,
) => UserSlice;

export function createUserSlice<
  T extends UserSlice & {
    recomputeQuests?: () => void;
    refreshCartGifts?: () => void;
  },
>(
  set: Parameters<SliceCreator<T>>[0],
  get: Parameters<SliceCreator<T>>[1],
): UserSlice {
  return {
    user: { ...INITIAL_USER_STATE },

    completeOnboarding: (celebrityId, categories) => {
      set(state => ({
        user: {
          ...state.user,
          hasOnboarded: true,
          selectedCelebrityId: celebrityId,
          preferredCategories:
            categories.length > 0 ? categories : ['Clothing'],
        },
      } as Partial<T>));
      get().refreshCartGifts?.();
      get().recomputeQuests?.();
    },

    setCelebrity: celebrityId => {
      set(state => ({
        user: {
          ...state.user,
          selectedCelebrityId: celebrityId,
        },
      } as Partial<T>));
      get().refreshCartGifts?.();
      get().recomputeQuests?.();
    },

    loginWithPhone: (name, phone) => {
      set(state => ({
        user: {
          ...state.user,
          name: name.trim() || 'Collector',
          phone,
          isGuest: false,
          hasAuthenticated: true,
        },
      } as Partial<T>));
    },

    continueAsGuest: () => {
      const current = get().user;
      const alreadyBonused = current.coinHistory.some(
        e => e.label === 'Guest Welcome Bonus',
      );
      const bonus = alreadyBonused ? 0 : GUEST_WELCOME_BONUS_COINS;

      set(state => ({
        user: {
          ...state.user,
          isGuest: true,
          hasAuthenticated: true,
          coins: state.user.coins + bonus,
          coinHistory:
            bonus > 0
              ? [
                  makeCoinEntry('Guest Welcome Bonus', bonus),
                  ...state.user.coinHistory,
                ].slice(0, MAX_HISTORY_ENTRIES)
              : state.user.coinHistory,
        },
      } as Partial<T>));
    },

    logout: () => {
      set(() => ({
        user: { ...INITIAL_USER_STATE },
      } as Partial<T>));
      get().recomputeQuests?.();
    },

    claimDailyCheckIn: (todayDate = getLocalDateKey()) => {
      const currentUser = get().user;
      if (currentUser.lastCheckInDate === todayDate) {
        return {
          claimed: false,
          coinsAwarded: 0,
          usedFreeze: false,
          newStreak: currentUser.streak,
        };
      }

      const yesterday = getPreviousDateKey(todayDate);
      let nextStreak = 1;
      let usedFreeze = false;
      let nextFreezes = currentUser.streakFreezes;

      if (currentUser.lastCheckInDate === yesterday) {
        nextStreak = currentUser.streak + 1;
      } else if (
        currentUser.lastCheckInDate !== null &&
        currentUser.streak > 0 &&
        currentUser.streakFreezes > 0
      ) {
        usedFreeze = true;
        nextFreezes = currentUser.streakFreezes - 1;
        nextStreak = currentUser.streak + 1;
      }

      const isDaySevenBonus = nextStreak % 7 === 0;
      const coinsAwarded = isDaySevenBonus
        ? 250
        : DAILY_STREAK_BASE_COINS + Math.min((nextStreak - 1) * 15, 100);
      if (isDaySevenBonus) {
        nextFreezes += 1;
      }
      const nextXp = currentUser.xp + (isDaySevenBonus ? 120 : 50);
      const nextLevel = computeLevelFromXp(nextXp);

      const streakEntry: StreakHistoryEntry = {
        date: todayDate,
        streak: nextStreak,
        coinsAwarded,
        usedFreeze,
      };

      set(state => ({
        user: {
          ...state.user,
          streak: nextStreak,
          streakHistory: [streakEntry, ...state.user.streakHistory].slice(
            0,
            14,
          ),
          lastCheckInDate: todayDate,
          streakFreezes: nextFreezes,
          coins: state.user.coins + coinsAwarded,
          coinHistory: [
            makeCoinEntry(`Day ${nextStreak} Streak Check-in`, coinsAwarded),
            ...state.user.coinHistory,
          ].slice(0, MAX_HISTORY_ENTRIES),
          xp: nextXp,
          level: nextLevel,
        },
      } as Partial<T>));

      track('streak_claimed', {
        streak: nextStreak,
        coinsAwarded,
        usedFreeze,
        date: todayDate,
      });

      if (nextLevel !== currentUser.level) {
        get().recomputeQuests?.();
      }

      return {
        claimed: true,
        coinsAwarded,
        usedFreeze,
        newStreak: nextStreak,
      };
    },

    addXp: amount => {
      if (amount <= 0) {
        return;
      }
      const prevLevel = get().user.level;
      const nextXp = get().user.xp + amount;
      const nextLevel = computeLevelFromXp(nextXp);

      set(state => ({
        user: {
          ...state.user,
          xp: nextXp,
          level: nextLevel,
        },
      } as Partial<T>));

      if (nextLevel !== prevLevel) {
        get().recomputeQuests?.();
      }
    },

    addCoins: (amount, label = 'Reward Coins') => {
      const rounded = Math.round(amount);
      if (rounded <= 0) {
        return;
      }
      set(state => ({
        user: {
          ...state.user,
          coins: state.user.coins + rounded,
          coinHistory: [
            makeCoinEntry(label, rounded),
            ...state.user.coinHistory,
          ].slice(0, MAX_HISTORY_ENTRIES),
        },
      } as Partial<T>));
    },

    spendCoins: (amount, label = 'Checkout Redemption') => {
      const safeAmount = Math.round(amount);
      if (safeAmount <= 0) {
        return true;
      }
      const currentCoins = get().user.coins;
      if (currentCoins < safeAmount) {
        return false;
      }
      set(state => ({
        user: {
          ...state.user,
          coins: state.user.coins - safeAmount,
          coinHistory: [
            makeCoinEntry(label, -safeAmount),
            ...state.user.coinHistory,
          ].slice(0, MAX_HISTORY_ENTRIES),
        },
      } as Partial<T>));
      return true;
    },

    addStreakFreeze: (count = 1) => {
      set(state => ({
        user: {
          ...state.user,
          streakFreezes: state.user.streakFreezes + count,
        },
      } as Partial<T>));
    },

    toggleWishlist: productId => {
      set(state => {
        const exists = state.user.wishlistIds.includes(productId);
        const wishlistIds = exists
          ? state.user.wishlistIds.filter(id => id !== productId)
          : [...state.user.wishlistIds, productId];
        return {
          user: {
            ...state.user,
            wishlistIds,
          },
        } as Partial<T>;
      });
    },

    setThemePreference: themePreference => {
      set(state => ({
        user: {
          ...state.user,
          themePreference,
        },
      } as Partial<T>));
    },

    toggleFlashDropReminder: () => {
      set(state => ({
        user: {
          ...state.user,
          flashDropRemindMe: !state.user.flashDropRemindMe,
        },
      } as Partial<T>));
    },

    setBirthdayDate: dateLabel => {
      set(state => ({
        user: {
          ...state.user,
          birthdayDate: dateLabel,
        },
      } as Partial<T>));
    },

    claimSquadShareBonus: todayDate => {
      if (get().user.lastSquadShareDate === todayDate) {
        return false;
      }
      set(state => ({
        user: {
          ...state.user,
          lastSquadShareDate: todayDate,
        },
      } as Partial<T>));
      get().addCoins(50, 'Friends Squad Share');
      return true;
    },

    setGiftRecipient: giftRecipient => {
      set(state => ({
        user: {
          ...state.user,
          giftRecipient,
        },
      } as Partial<T>));
    },

    submitInstagramEntry: (handle, postUrl) => {
      const cleanHandle = handle.trim().startsWith('@')
        ? handle.trim()
        : `@${handle.trim()}`;
      set(state => ({
        user: {
          ...state.user,
          instagramEntry: {
            handle: cleanHandle,
            postUrl: postUrl.trim(),
            views: 12400,
            submittedAt: Date.now(),
          },
        },
      } as Partial<T>));
    },

    clearInstagramEntry: () => {
      set(state => ({
        user: {
          ...state.user,
          instagramEntry: null,
        },
      } as Partial<T>));
    },

    advanceDebugDay: () => {
      set(state => ({
        user: {
          ...state.user,
          debugDayOffset: state.user.debugDayOffset + 1,
        },
      } as Partial<T>));
    },
  };
}
