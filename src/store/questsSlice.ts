import { QUESTS } from '../data/quests';
import {
  computeProgress,
  getNextLockedQuestNudge,
  type NudgeSummary,
} from '../engine/questEngine';
import type { Quest, QuestProgress } from '../types';
import { track } from '../utils/track';
import { syncGiftCartItems, type CartSlice } from './cartSlice';
import type { UserSlice } from './userSlice';

export type QuestsState = {
  quests: Quest[];
  progress: QuestProgress[];
  nextLockedNudge: NudgeSummary | null;
  recentlyUnlockedQuestIds: string[];
  claimedQuestIds: string[];
};

export type QuestsSlice = {
  quests: QuestsState;
  recomputeQuests: () => void;
  acknowledgeUnlock: (questId: string) => void;
  markUnlockedQuestsClaimed: (questIds: string[]) => void;
};

export function createInitialQuestsState(): QuestsState {
  const initialProgress = computeProgress([], QUESTS, 1);
  return {
    quests: QUESTS,
    progress: initialProgress,
    nextLockedNudge: getNextLockedQuestNudge(QUESTS, initialProgress),
    recentlyUnlockedQuestIds: [],
    claimedQuestIds: [],
  };
}

export function createQuestsSlice<
  T extends QuestsSlice & CartSlice & UserSlice,
>(
  set: (
    partial: Partial<T> | ((state: T) => Partial<T>),
  ) => void,
  get: () => T,
): QuestsSlice {
  return {
    quests: createInitialQuestsState(),

    recomputeQuests: () => {
      const { cart, user, quests: currentQuests } = get();
      const syncedItems = syncGiftCartItems(
        cart.items,
        user.level,
        user.selectedCelebrityId,
      );

      const claimedSet = new Set(currentQuests.claimedQuestIds);
      const nextProgress = computeProgress(
        syncedItems,
        currentQuests.quests,
        user.level,
        claimedSet,
      );

      const previousUnlocked = new Map(
        currentQuests.progress.map(p => [p.questId, p.unlocked]),
      );

      const newlyUnlocked: string[] = [];
      for (const prog of nextProgress) {
        const wasUnlocked = previousUnlocked.get(prog.questId) ?? false;
        if (!wasUnlocked && prog.unlocked) {
          newlyUnlocked.push(prog.questId);
          const questDef = currentQuests.quests.find(
            q => q.id === prog.questId,
          );
          if (questDef) {
            track('quest_unlocked', {
              questId: questDef.id,
              questType: questDef.type,
              rewardId: questDef.reward.id,
              rewardKind: questDef.reward.kind,
              userLevel: user.level,
            });
          }
        }
      }

      const recentSet = new Set([
        ...currentQuests.recentlyUnlockedQuestIds,
        ...newlyUnlocked,
      ]);

      // Keep gift sync in sync when user level/celebrity triggers recompute.
      const itemsChanged =
        syncedItems.length !== cart.items.length ||
        syncedItems.some((item, i) => item.lineId !== cart.items[i]?.lineId);

      set(state => ({
        ...(itemsChanged
          ? {
              cart: {
                ...state.cart,
                items: syncedItems,
              },
            }
          : {}),
        quests: {
          ...state.quests,
          progress: nextProgress,
          nextLockedNudge: getNextLockedQuestNudge(
            currentQuests.quests,
            nextProgress,
          ),
          recentlyUnlockedQuestIds: Array.from(recentSet),
        },
      } as Partial<T>));
    },

    acknowledgeUnlock: questId => {
      set(state => ({
        quests: {
          ...state.quests,
          recentlyUnlockedQuestIds: state.quests.recentlyUnlockedQuestIds.filter(
            id => id !== questId,
          ),
        },
      } as Partial<T>));
    },

    markUnlockedQuestsClaimed: questIds => {
      if (questIds.length === 0) {
        return;
      }
      set(state => {
        const merged = Array.from(
          new Set([...state.quests.claimedQuestIds, ...questIds]),
        );
        return {
          quests: {
            ...state.quests,
            claimedQuestIds: merged,
          },
        } as Partial<T>;
      });
      get().recomputeQuests();
    },
  };
}
