import { getCelebrityById } from '../data/celebrities';
import { pickWeightedMysteryOutcome } from '../data/mysteryBox';
import {
  BIRTHDAY_TARGET_ORDER_AMOUNT,
  MYSTERY_BOX_ORDER_THRESHOLD,
  QUEST_IDS,
} from '../data/quests';
import { pickWeightedWheelSegment } from '../data/spinWheel';
import type {
  CollectorBadge,
  Reward,
  SpinWheelSegment,
  VaultReward,
  VaultSource,
} from '../types';
import { getLocalDateKey } from '../utils/time';
import { track } from '../utils/track';
import type { CartSlice } from './cartSlice';
import type { QuestsSlice } from './questsSlice';
import type { UserSlice } from './userSlice';

export type RewardsState = {
  vault: VaultReward[];
  badges: CollectorBadge[];
  scratchPlaysRemaining: number;
  wheelSpinsRemaining: number;
  lastFreeSpinDate: string | null;
  pendingRevealRewardId: string | null;
  pendingRevealRewardIds: string[];
};

export type CheckoutCompletionInput = {
  paidSubtotal: number;
  coinsUsed: number;
  couponCode?: string | null;
  couponVaultId?: string | null;
  finalTotal: number;
};

export type CheckoutCompletionResult = {
  orderId: string;
  earnedVaultRewards: VaultReward[];
  earnedMysteryBoxId: string | null;
  xpEarned: number;
  coinsEarned: number;
  newLevel: number;
  leveledUp: boolean;
};

export type SpinWheelOutcome = {
  segment: SpinWheelSegment;
  segmentIndex: number;
  vaultReward?: VaultReward;
};

export type RewardsSlice = {
  rewards: RewardsState;
  completeCheckout: (
    input: CheckoutCompletionInput,
  ) => CheckoutCompletionResult;
  openMysteryBox: (
    vaultRewardId: string,
    randomValue?: number,
  ) => VaultReward | null;
  toggleVaultRewardUsed: (vaultRewardId: string) => void;
  spinRewardWheel: (
    todayDate?: string,
    randomValue?: number,
  ) => SpinWheelOutcome | null;
  recordMiniGameWin: (
    source: 'SCRATCH' | 'WHEEL',
    reward: Reward,
  ) => VaultReward | null;
  setPendingRevealRewardId: (id: string | null) => void;
  clearPendingReveal: () => void;
};

export const INITIAL_REWARDS_STATE: RewardsState = {
  vault: [],
  badges: [],
  scratchPlaysRemaining: 1,
  wheelSpinsRemaining: 0,
  lastFreeSpinDate: null,
  pendingRevealRewardId: null,
  pendingRevealRewardIds: [],
};

export function getAvailableWheelSpins(
  rewards: RewardsState,
  todayDate: string = getLocalDateKey(),
): number {
  const freeToday = rewards.lastFreeSpinDate !== todayDate ? 1 : 0;
  return freeToday + rewards.wheelSpinsRemaining;
}

let rewardSeq = 0;
function nextRewardId(prefix: string): string {
  rewardSeq += 1;
  return `${prefix}_${Date.now()}_${rewardSeq}`;
}

function generateTicketCode(seed: number): string {
  const num = ((seed * 7919) % 900000) + 100000;
  return `FCT-${num}`;
}

function formatTicketShowDate(timestamp: number): string {
  const d = new Date(timestamp + 3 * 24 * 60 * 60 * 1000);
  const months = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  return `${d.getDate()} ${months[d.getMonth()]} • 7:30 PM`;
}

function buildSeatLabel(seed: number): string {
  const rows = ['F', 'G', 'H', 'J'];
  const row = rows[seed % rows.length];
  const seatNum = (seed % 18) + 4;
  return `AUDI 2 • ${row}${seatNum}`;
}

export function createRewardsSlice<
  T extends RewardsSlice & UserSlice & CartSlice & QuestsSlice,
>(
  set: (partial: Partial<T> | ((state: T) => Partial<T>)) => void,
  get: () => T,
): RewardsSlice {
  return {
    rewards: { ...INITIAL_REWARDS_STATE },

    completeCheckout: input => {
      const { user, quests, rewards } = get();
      const prevLevel = user.level;
      const now = Date.now();
      const orderId = nextRewardId('ord');
      const unlockedProgress = quests.progress.filter(p => p.unlocked);
      const unlockedQuestIds = unlockedProgress.map(p => p.questId);
      const earnedVaultRewards: VaultReward[] = [];
      let extraScratchPlays = 0;
      let extraWheelSpins = 0;

      for (const prog of unlockedProgress) {
        const questDef = quests.quests.find(q => q.id === prog.questId);
        if (!questDef) {
          continue;
        }

        if (questDef.id === QUEST_IDS.CLOTHING_BUY_5_GET_FREE) {
          const celeb = getCelebrityById(user.selectedCelebrityId);
          earnedVaultRewards.push({
            id: nextRewardId('vlt'),
            reward: celeb.signedReward,
            earnedAt: now,
            source: 'QUEST',
            opened: true,
            used: false,
            celebrityName: celeb.name,
          });
        } else if (questDef.reward.kind === 'SCRATCH') {
          extraScratchPlays += 1;
          extraWheelSpins += 1;
        } else if (questDef.reward.kind === 'TICKET') {
          earnedVaultRewards.push({
            id: nextRewardId('vlt'),
            reward: questDef.reward,
            earnedAt: now,
            source: 'QUEST',
            opened: true,
            used: false,
            code: generateTicketCode(now + rewardSeq),
            venue: 'PVR ICON • Screen 2',
            showDate: formatTicketShowDate(now),
            seat: buildSeatLabel(rewardSeq),
            expiresAt: now + 30 * 24 * 60 * 60 * 1000,
          });
        } else if (questDef.reward.kind === 'COUPON') {
          earnedVaultRewards.push({
            id: nextRewardId('vlt'),
            reward: questDef.reward,
            earnedAt: now,
            source: 'QUEST',
            opened: true,
            used: false,
            code: `VIP${questDef.reward.value ?? 2000}`,
            expiresAt: now + 14 * 24 * 60 * 60 * 1000,
          });
        }
      }

      const earnedMysteryBox =
        input.paidSubtotal >= MYSTERY_BOX_ORDER_THRESHOLD;
      let earnedMysteryBoxId: string | null = null;

      if (earnedMysteryBox) {
        const boxReward: VaultReward = {
          id: nextRewardId('box'),
          reward: {
            id: 'rew-mystery-box',
            kind: 'COINS',
            title: 'Golden Mystery Box',
            value: 500,
          },
          earnedAt: now,
          source: 'MYSTERY_BOX',
          opened: false,
          used: false,
        };
        earnedMysteryBoxId = boxReward.id;
        earnedVaultRewards.push(boxReward);
      }

      if (
        user.birthdayDate &&
        input.paidSubtotal >= BIRTHDAY_TARGET_ORDER_AMOUNT
      ) {
        earnedVaultRewards.push({
          id: nextRewardId('bday'),
          reward: {
            id: 'rew-birthday-surprise',
            kind: 'COUPON',
            title: `Birthday Surprise Gift (${user.birthdayDate})`,
            value: 1000,
          },
          earnedAt: now,
          source: 'QUEST',
          opened: true,
          used: false,
          code: `BDAY${user.birthdayDate.replace(/\s+/g, '').toUpperCase()}`,
          expiresAt: now + 60 * 24 * 60 * 60 * 1000,
        });
      }

      if (input.coinsUsed > 0) {
        get().spendCoins(input.coinsUsed, 'Checkout Redemption');
      }

      // Grant XP proportional to paid spend and bonus coins for the completed order
      const giftBonusXp = user.giftRecipient ? 100 : 0;
      const xpEarned = Math.max(50, Math.floor(input.paidSubtotal / 20)) + giftBonusXp;
      const coinsEarned = Math.max(25, Math.floor(input.finalTotal / 100));
      get().addXp(xpEarned);
      get().addCoins(coinsEarned, `Order ${orderId.slice(-6)} Bonus`);
      if (user.giftRecipient) {
        get().setGiftRecipient(null);
      }

      const newLevel = get().user.level;
      const leveledUp = newLevel > prevLevel;

      const existingBadgeIds = new Set(rewards.badges.map(b => b.id));
      const nextBadges = [...rewards.badges];
      const pushBadge = (
        id: string,
        title: string,
        description: string,
        icon: string,
      ) => {
        if (!existingBadgeIds.has(id)) {
          existingBadgeIds.add(id);
          nextBadges.push({ id, title, description, icon, earnedAt: now });
        }
      };

      pushBadge(
        'badge-first-drop',
        'First Drop',
        'Completed your first factori order',
        '🚀',
      );
      if (unlockedQuestIds.includes(QUEST_IDS.CLOTHING_BUY_5_GET_FREE)) {
        pushBadge(
          'badge-signed-collector',
          '5+1 Signed Collector',
          'Unlocked a celebrity-signed clothing gift',
          '✍️',
        );
      }
      if (input.paidSubtotal >= 10000) {
        pushBadge(
          'badge-high-roller',
          'High Roller',
          'Placed an order worth ₹10,000 or more',
          '💎',
        );
      }
      if (newLevel >= 2) {
        pushBadge(
          'badge-vip-boost',
          `Level ${newLevel} VIP`,
          'Unlocked Level Boost quest discounts',
          '⚡',
        );
      }

      const revealIds = earnedVaultRewards.map(r => r.id);

      set(state => ({
        rewards: {
          ...state.rewards,
          vault: [
            ...earnedVaultRewards,
            ...state.rewards.vault.map(v =>
              input.couponVaultId && v.id === input.couponVaultId
                ? { ...v, used: true }
                : v,
            ),
          ],
          badges: nextBadges,
          scratchPlaysRemaining:
            state.rewards.scratchPlaysRemaining + extraScratchPlays,
          wheelSpinsRemaining:
            state.rewards.wheelSpinsRemaining + extraWheelSpins,
          pendingRevealRewardId:
            earnedMysteryBoxId ?? earnedVaultRewards[0]?.id ?? null,
          pendingRevealRewardIds: revealIds,
        },
      } as Partial<T>));

      get().markUnlockedQuestsClaimed(unlockedQuestIds);
      get().clearCartAfterCheckout();

      track('checkout_completed', {
        orderId,
        paidSubtotal: input.paidSubtotal,
        coinsUsed: input.coinsUsed,
        couponCode: input.couponCode ?? undefined,
        finalTotal: input.finalTotal,
        unlockedQuestCount: unlockedProgress.length,
        earnedMysteryBox,
      });

      return {
        orderId,
        earnedVaultRewards,
        earnedMysteryBoxId,
        xpEarned,
        coinsEarned,
        newLevel,
        leveledUp,
      };
    },

    openMysteryBox: (vaultRewardId, randomValue) => {
      const { rewards, user } = get();
      const target = rewards.vault.find(v => v.id === vaultRewardId);
      if (!target || target.opened) {
        return target ?? null;
      }

      const celeb = getCelebrityById(user.selectedCelebrityId);
      const outcome = pickWeightedMysteryOutcome(celeb, randomValue);
      const now = Date.now();

      if (outcome.reward.kind === 'COINS' && outcome.reward.value) {
        get().addCoins(outcome.reward.value, 'Mystery Box Coins');
      }

      const updatedItem: VaultReward = {
        ...target,
        reward: outcome.reward,
        opened: true,
        used: false,
        code: outcome.code,
        celebrityName: outcome.celebrityName,
        venue: outcome.venue,
        showDate:
          outcome.reward.kind === 'TICKET'
            ? formatTicketShowDate(now)
            : undefined,
        seat:
          outcome.reward.kind === 'TICKET'
            ? buildSeatLabel(now % 20)
            : undefined,
        expiresAt:
          outcome.reward.kind === 'COUPON' || outcome.reward.kind === 'TICKET'
            ? now + 30 * 24 * 60 * 60 * 1000
            : undefined,
      };

      set(state => ({
        rewards: {
          ...state.rewards,
          vault: state.rewards.vault.map(v =>
            v.id === vaultRewardId ? updatedItem : v,
          ),
          pendingRevealRewardId: null,
        },
      } as Partial<T>));

      track('reward_opened', {
        rewardId: outcome.reward.id,
        source: target.source,
        outcomeKind: outcome.reward.kind,
        outcomeValue: outcome.reward.value,
      });

      return updatedItem;
    },

    toggleVaultRewardUsed: vaultRewardId => {
      set(state => ({
        rewards: {
          ...state.rewards,
          vault: state.rewards.vault.map(v =>
            v.id === vaultRewardId ? { ...v, used: !v.used } : v,
          ),
        },
      } as Partial<T>));
    },

    spinRewardWheel: (todayDate = getLocalDateKey(), randomValue) => {
      const { rewards } = get();
      const usingDailyFree = rewards.lastFreeSpinDate !== todayDate;
      if (!usingDailyFree && rewards.wheelSpinsRemaining <= 0) {
        return null;
      }

      const { segment, index } = pickWeightedWheelSegment(randomValue);
      const now = Date.now();
      let vaultReward: VaultReward | undefined;
      let nextScratch = rewards.scratchPlaysRemaining;

      if (segment.kind === 'COINS') {
        get().addCoins(segment.value, 'Spin Wheel Coins');
      } else if (segment.kind === 'FREEZE') {
        get().addStreakFreeze(segment.value);
      } else if (segment.kind === 'SCRATCH') {
        nextScratch += segment.value;
      } else if (segment.kind === 'COUPON') {
        vaultReward = {
          id: nextRewardId('spn'),
          reward: {
            id: segment.id,
            kind: 'COUPON',
            title: segment.label,
            value: segment.value,
          },
          earnedAt: now,
          source: 'WHEEL',
          opened: true,
          used: false,
          code: `SPIN${segment.value}-${(now % 899) + 100}`,
          expiresAt: now + 14 * 24 * 60 * 60 * 1000,
        };
      } else if (segment.kind === 'MYSTERY_BOX') {
        vaultReward = {
          id: nextRewardId('box'),
          reward: {
            id: 'rew-mystery-box',
            kind: 'COINS',
            title: 'Golden Mystery Box',
            value: segment.value,
          },
          earnedAt: now,
          source: 'MYSTERY_BOX',
          opened: false,
          used: false,
        };
      }

      set(state => ({
        rewards: {
          ...state.rewards,
          lastFreeSpinDate: usingDailyFree
            ? todayDate
            : state.rewards.lastFreeSpinDate,
          wheelSpinsRemaining: usingDailyFree
            ? state.rewards.wheelSpinsRemaining
            : state.rewards.wheelSpinsRemaining - 1,
          scratchPlaysRemaining: nextScratch,
          vault: vaultReward
            ? [vaultReward, ...state.rewards.vault]
            : state.rewards.vault,
        },
      } as Partial<T>));

      track('reward_opened', {
        rewardId: segment.id,
        source: 'WHEEL',
        outcomeKind: segment.kind,
        outcomeValue: segment.value,
      });

      return {
        segment,
        segmentIndex: index,
        vaultReward,
      };
    },

    recordMiniGameWin: (
      source: Extract<VaultSource, 'SCRATCH' | 'WHEEL'>,
      reward,
    ) => {
      const { rewards } = get();
      if (source === 'SCRATCH' && rewards.scratchPlaysRemaining <= 0) {
        return null;
      }
      if (source === 'WHEEL' && rewards.wheelSpinsRemaining <= 0) {
        return null;
      }

      const now = Date.now();
      const entry: VaultReward = {
        id: nextRewardId('mg'),
        reward,
        earnedAt: now,
        source,
        opened: true,
        used: false,
        code:
          reward.kind === 'COUPON' || reward.kind === 'TICKET'
            ? generateTicketCode(now)
            : undefined,
        venue: reward.kind === 'TICKET' ? 'PVR ICON • Screen 1' : undefined,
        showDate:
          reward.kind === 'TICKET' ? formatTicketShowDate(now) : undefined,
        seat: reward.kind === 'TICKET' ? buildSeatLabel(rewardSeq) : undefined,
      };

      if (reward.kind === 'COINS' && reward.value) {
        get().addCoins(reward.value, 'Mini-Game Coins');
      }

      set(state => ({
        rewards: {
          ...state.rewards,
          vault:
            reward.kind === 'COINS'
              ? state.rewards.vault
              : [entry, ...state.rewards.vault],
          scratchPlaysRemaining:
            source === 'SCRATCH'
              ? state.rewards.scratchPlaysRemaining - 1
              : state.rewards.scratchPlaysRemaining,
          wheelSpinsRemaining:
            source === 'WHEEL'
              ? state.rewards.wheelSpinsRemaining - 1
              : state.rewards.wheelSpinsRemaining,
        },
      } as Partial<T>));

      track('reward_opened', {
        rewardId: reward.id,
        source,
        outcomeKind: reward.kind,
        outcomeValue: reward.value,
      });

      return entry;
    },

    setPendingRevealRewardId: id => {
      set(state => ({
        rewards: {
          ...state.rewards,
          pendingRevealRewardId: id,
        },
      } as Partial<T>));
    },

    clearPendingReveal: () => {
      const emptyIds: string[] = [];
      set(state => ({
        rewards: {
          ...state.rewards,
          pendingRevealRewardId: null,
          pendingRevealRewardIds: emptyIds,
        },
      } as Partial<T>));
    },
  };
}
