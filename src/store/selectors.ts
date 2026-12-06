import { QUEST_IDS } from '../data/quests';
import {
  computePaidSubtotal,
  type NudgeSummary,
} from '../engine/questEngine';
import type { CartItem, QuestProgress, VaultReward } from '../types';
import { getLocalDateKey } from '../utils/time';
import type { AppStore } from './useAppStore';

export const selectUser = (state: AppStore) => state.user;
export const selectWishlistIds = (state: AppStore): string[] =>
  state.user.wishlistIds;

export const selectIsWishlisted =
  (productId: string) =>
  (state: AppStore): boolean =>
    state.user.wishlistIds.includes(productId);

export const selectCanClaimToday =
  (todayKey: string = getLocalDateKey()) =>
  (state: AppStore): boolean =>
    state.user.lastCheckInDate !== todayKey;

export const selectCartItems = (state: AppStore): CartItem[] =>
  state.cart.items;

export const selectPaidSubtotal = (state: AppStore): number =>
  computePaidSubtotal(state.cart.items);

export const selectPaidItemCount = (state: AppStore): number =>
  state.cart.items.reduce(
    (sum, item) => (item.isGift ? sum : sum + item.quantity),
    0,
  );

export const selectGiftCount = (state: AppStore): number =>
  state.cart.items.reduce(
    (sum, item) => (item.isGift ? sum + item.quantity : sum),
    0,
  );

export const selectQuests = (state: AppStore) => state.quests.quests;
export const selectQuestsProgress = (state: AppStore): QuestProgress[] =>
  state.quests.progress;

export const selectQuestProgressById =
  (questId: string) =>
  (state: AppStore): QuestProgress | undefined =>
    state.quests.progress.find(p => p.questId === questId);

export const selectIsFreeShippingUnlocked = (state: AppStore): boolean =>
  state.quests.progress.some(
    p => p.questId === QUEST_IDS.SPEND_FREE_SHIPPING && p.unlocked,
  );

export const selectNextLockedNudge = (state: AppStore): NudgeSummary | null =>
  state.quests.nextLockedNudge;

export const selectVaultRewards = (state: AppStore): VaultReward[] =>
  state.rewards.vault;

export const selectVaultBadges = (state: AppStore) => state.rewards.badges;

export const selectPendingRevealIds = (state: AppStore): string[] =>
  state.rewards.pendingRevealRewardIds;

export const selectScratchPlaysRemaining = (state: AppStore): number =>
  state.rewards.scratchPlaysRemaining;

export const selectWheelSpinsRemaining = (state: AppStore): number =>
  state.rewards.wheelSpinsRemaining;

export const selectLastFreeSpinDate = (state: AppStore): string | null =>
  state.rewards.lastFreeSpinDate;

export const selectCoinHistory = (state: AppStore) => state.user.coinHistory;

export const selectStreakHistory = (state: AppStore) =>
  state.user.streakHistory;

export const selectLeaderboardRankOverrides = (state: AppStore) =>
  state.live.leaderboardRankOverrides;

export const selectRecentLiveTicker = (state: AppStore) =>
  state.live.recentTicker;

export const selectActiveFlashDrop = (state: AppStore) =>
  state.live.activeFlashDrop;
