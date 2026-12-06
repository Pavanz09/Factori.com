import { getCelebrityById } from '../data/celebrities';
import { QUEST_IDS, QUESTS } from '../data/quests';
import { computePaidSubtotal, computeProgress } from '../engine/questEngine';
import type { CartItem, Product } from '../types';
import { track } from '../utils/track';
import type { QuestsSlice } from './questsSlice';
import type { UserSlice } from './userSlice';

export type CartState = {
  items: CartItem[];
  appliedCouponCode: string | null;
  coinsApplied: number;
};

export type AddCartItemOptions = {
  selectedSize?: string;
  selectedColor?: string;
  quantity?: number;
};

export type CartSlice = {
  cart: CartState;
  addItem: (product: Product, options?: AddCartItemOptions) => void;
  updateQuantity: (lineId: string, delta: number) => void;
  removeItem: (lineId: string) => void;
  applyCoupon: (code: string | null) => void;
  setCoinsApplied: (coins: number) => void;
  refreshCartGifts: () => void;
  clearCartAfterCheckout: () => void;
};

export const INITIAL_CART_STATE: CartState = {
  items: [],
  appliedCouponCode: null,
  coinsApplied: 0,
};

function buildLineId(
  productId: string,
  selectedSize?: string,
  selectedColor?: string,
): string {
  return [productId, selectedSize ?? 'default', selectedColor ?? 'default'].join(
    '::',
  );
}

/**
 * Ensures the celebrity-signed gift item exists in the cart if and only if
 * the BUY_N_GET_FREE quest is unlocked. Gift items never have a purchase price
 * and cannot be removed manually.
 */
export function syncGiftCartItems(
  items: CartItem[],
  userLevel: number,
  selectedCelebrityId: string | null,
): CartItem[] {
  const paidOnly = items.filter(item => !item.isGift);
  const progress = computeProgress(paidOnly, QUESTS, userLevel);
  const buy5Progress = progress.find(
    p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
  );

  if (!buy5Progress?.unlocked) {
    return paidOnly;
  }

  const celebrity = getCelebrityById(selectedCelebrityId);
  const giftProduct: Product = {
    id: celebrity.signedReward.id,
    name: celebrity.signedReward.title,
    brand: `${celebrity.name} Signed Edition`,
    price: 0,
    mrp: celebrity.signedReward.value ?? 2499,
    category: 'Clothing',
    images: celebrity.signedReward.imageUrl
      ? [celebrity.signedReward.imageUrl]
      : [celebrity.avatarUrl],
    rating: 5,
    reviews: 1,
    stock: 1,
  };

  const giftItem: CartItem = {
    lineId: `gift::${QUEST_IDS.CLOTHING_BUY_5_GET_FREE}`,
    product: giftProduct,
    quantity: 1,
    isGift: true,
    unlockedByQuestId: QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
    signedByCelebrityName: celebrity.name,
  };

  return [...paidOnly, giftItem];
}

export function createCartSlice<
  T extends CartSlice & UserSlice & QuestsSlice,
>(
  set: (
    partial: Partial<T> | ((state: T) => Partial<T>),
  ) => void,
  get: () => T,
): CartSlice {
  return {
    cart: { ...INITIAL_CART_STATE },

    addItem: (product, options = {}) => {
      const qtyToAdd = Math.max(1, options.quantity ?? 1);
      const selectedSize = options.selectedSize ?? product.sizes?.[0];
      const selectedColor = options.selectedColor ?? product.colors?.[0];
      const lineId = buildLineId(product.id, selectedSize, selectedColor);

      const { user, cart } = get();
      const existing = cart.items.find(
        item => !item.isGift && item.lineId === lineId,
      );

      const nextPaidAndExisting = existing
        ? cart.items.map(item =>
            item.lineId === lineId
              ? { ...item, quantity: item.quantity + qtyToAdd }
              : item,
          )
        : [
            ...cart.items,
            {
              lineId,
              product,
              quantity: qtyToAdd,
              selectedSize,
              selectedColor,
              isGift: false,
            },
          ];

      const syncedItems = syncGiftCartItems(
        nextPaidAndExisting,
        user.level,
        user.selectedCelebrityId,
      );

      set(state => ({
        cart: {
          ...state.cart,
          items: syncedItems,
        },
      } as Partial<T>));

      get().recomputeQuests();

      track('item_added', {
        productId: product.id,
        category: product.category,
        price: product.price,
        quantity: qtyToAdd,
        cartSubtotal: computePaidSubtotal(syncedItems),
      });
    },

    updateQuantity: (lineId, delta) => {
      const { user, cart } = get();
      const target = cart.items.find(item => item.lineId === lineId);
      if (!target || target.isGift) {
        return;
      }

      const nextQuantity = target.quantity + delta;
      const updated =
        nextQuantity <= 0
          ? cart.items.filter(item => item.lineId !== lineId)
          : cart.items.map(item =>
              item.lineId === lineId ? { ...item, quantity: nextQuantity } : item,
            );

      const syncedItems = syncGiftCartItems(
        updated,
        user.level,
        user.selectedCelebrityId,
      );

      set(state => ({
        cart: {
          ...state.cart,
          items: syncedItems,
        },
      } as Partial<T>));

      get().recomputeQuests();
    },

    removeItem: lineId => {
      const { user, cart } = get();
      const target = cart.items.find(item => item.lineId === lineId);
      if (!target || target.isGift) {
        // Gift items disappear automatically only when the quest is no longer satisfied.
        return;
      }

      const remaining = cart.items.filter(item => item.lineId !== lineId);
      const syncedItems = syncGiftCartItems(
        remaining,
        user.level,
        user.selectedCelebrityId,
      );

      set(state => ({
        cart: {
          ...state.cart,
          items: syncedItems,
        },
      } as Partial<T>));

      get().recomputeQuests();
    },

    applyCoupon: appliedCouponCode => {
      set(state => ({
        cart: {
          ...state.cart,
          appliedCouponCode,
        },
      } as Partial<T>));
    },

    setCoinsApplied: coins => {
      const maxCoins = get().user.coins;
      const safeCoins = Math.max(0, Math.min(Math.round(coins), maxCoins));
      set(state => ({
        cart: {
          ...state.cart,
          coinsApplied: safeCoins,
        },
      } as Partial<T>));
    },

    refreshCartGifts: () => {
      const { user, cart } = get();
      const syncedItems = syncGiftCartItems(
        cart.items,
        user.level,
        user.selectedCelebrityId,
      );
      set(state => ({
        cart: {
          ...state.cart,
          items: syncedItems,
        },
      } as Partial<T>));
    },

    clearCartAfterCheckout: () => {
      set(() => ({
        cart: { ...INITIAL_CART_STATE },
      } as Partial<T>));
      get().recomputeQuests();
    },
  };
}
