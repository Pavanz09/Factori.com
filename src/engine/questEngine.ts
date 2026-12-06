import type { CartItem, Quest, QuestProgress } from '../types';

const LEVEL_DISCOUNT_FLOOR = 0.8;

/**
 * Higher user levels reduce SPEND_MILESTONE thresholds:
 * Level 1 -> 100%, Level 2 -> 90%, Level 3+ -> 80% (e.g. Rs 10,000 -> Rs 8,000).
 */
export function getSpendMultiplierForLevel(userLevel: number): number {
  const safeLevel = Math.max(1, Math.floor(userLevel));
  const reduction = (safeLevel - 1) * 0.1;
  return Math.max(LEVEL_DISCOUNT_FLOOR, Number((1 - reduction).toFixed(2)));
}

export function getAdjustedThreshold(
  baseAmount: number,
  userLevel: number,
): number {
  if (baseAmount <= 0) {
    return 0;
  }
  const multiplier = getSpendMultiplierForLevel(userLevel);
  return Math.round((baseAmount * multiplier) / 100) * 100;
}

/**
 * Gift items never count toward paid spend totals.
 */
export function computePaidSubtotal(cartItems: CartItem[]): number {
  return cartItems.reduce((total, item) => {
    if (item.isGift || item.quantity <= 0) {
      return total;
    }
    return total + item.product.price * item.quantity;
  }, 0);
}

/**
 * Gift items never count toward paid item counts.
 */
export function computePaidItemCount(cartItems: CartItem[]): number {
  return cartItems.reduce((total, item) => {
    if (item.isGift || item.quantity <= 0) {
      return total;
    }
    return total + item.quantity;
  }, 0);
}

/**
 * Gift items never count toward qualifying category item counts.
 */
export function computeCategoryItemCount(
  cartItems: CartItem[],
  category: string,
): number {
  return cartItems.reduce((total, item) => {
    if (item.isGift || item.quantity <= 0) {
      return total;
    }
    if (item.product.category !== category) {
      return total;
    }
    return total + item.quantity;
  }, 0);
}

export function computeProgress(
  cartItems: CartItem[],
  quests: Quest[],
  userLevel: number,
  claimedQuestIds?: ReadonlySet<string>,
): QuestProgress[] {
  const paidSubtotal = computePaidSubtotal(cartItems);

  return quests.map(quest => {
    const claimed = claimedQuestIds ? claimedQuestIds.has(quest.id) : false;

    if (quest.type === 'BUY_N_GET_FREE') {
      const target = Math.max(1, quest.rule.count ?? 1);
      const category = quest.rule.category;
      const current =
        category && category !== 'All'
          ? computeCategoryItemCount(cartItems, category)
          : computePaidItemCount(cartItems);
      return {
        questId: quest.id,
        current,
        target,
        unlocked: current >= target,
        claimed,
      };
    }

    const baseAmount = quest.rule.amount ?? 0;
    const target = getAdjustedThreshold(baseAmount, userLevel);
    const unlocked = target > 0 ? paidSubtotal >= target : false;

    return {
      questId: quest.id,
      current: paidSubtotal,
      target,
      unlocked,
      claimed,
    };
  });
}

export type NudgeSummary = {
  questId: string;
  type: Quest['type'];
  remaining: number;
  rewardTitle: string;
};

export function getNextLockedQuestNudge(
  quests: Quest[],
  progressList: QuestProgress[],
): NudgeSummary | null {
  const progressMap = new Map(progressList.map(p => [p.questId, p]));

  // Prioritize the closest locked spend milestone or active clothing quest.
  let bestCandidate: { ratio: number; summary: NudgeSummary } | null = null;

  for (const quest of quests) {
    const prog = progressMap.get(quest.id);
    if (!prog || prog.unlocked || prog.target <= 0) {
      continue;
    }
    const remaining = Math.max(0, prog.target - prog.current);
    const ratio = prog.current / prog.target;
    if (!bestCandidate || ratio > bestCandidate.ratio) {
      bestCandidate = {
        ratio,
        summary: {
          questId: quest.id,
          type: quest.type,
          remaining,
          rewardTitle: quest.reward.title,
        },
      };
    }
  }

  return bestCandidate ? bestCandidate.summary : null;
}
