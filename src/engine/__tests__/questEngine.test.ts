import { QUEST_IDS, QUESTS } from '../../data/quests';
import type { CartItem, Product } from '../../types';
import {
  computePaidSubtotal,
  computeProgress,
  getAdjustedThreshold,
} from '../questEngine';

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: 'prod-1',
    name: 'Test Tee',
    brand: 'Kora Loom',
    price: 1000,
    mrp: 1500,
    category: 'Clothing',
    images: ['https://picsum.photos/seed/test/400/400'],
    rating: 4.5,
    reviews: 10,
    stock: 10,
    ...overrides,
  };
}

function makeCartItem(
  product: Product,
  quantity = 1,
  isGift = false,
): CartItem {
  return {
    lineId: `${product.id}_${isGift ? 'gift' : 'paid'}`,
    product,
    quantity,
    isGift,
  };
}

describe('questEngine', () => {
  it('unlocks BUY_N_GET_FREE when Clothing quantity is exactly at threshold (5)', () => {
    const shirt = makeProduct({ id: 'c1', price: 900, category: 'Clothing' });
    const progress = computeProgress([makeCartItem(shirt, 5)], QUESTS, 1);

    const buy5 = progress.find(
      p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
    );
    expect(buy5).toEqual({
      questId: QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
      current: 5,
      target: 5,
      unlocked: true,
      claimed: false,
    });
  });

  it('keeps BUY_N_GET_FREE and SPEND_MILESTONE locked when one below threshold', () => {
    const shirt = makeProduct({ id: 'c1', price: 749, category: 'Clothing' });
    // 4 paid products = 1 below 5; 4 * 749 = 2996 (< 3000)
    const progress = computeProgress([makeCartItem(shirt, 4)], QUESTS, 1);

    const buy5 = progress.find(
      p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
    );
    const shipping = progress.find(
      p => p.questId === QUEST_IDS.SPEND_FREE_SHIPPING,
    );

    expect(buy5?.current).toBe(4);
    expect(buy5?.unlocked).toBe(false);
    expect(shipping?.current).toBe(2996);
    expect(shipping?.target).toBe(3000);
    expect(shipping?.unlocked).toBe(false);
  });

  it('unlocks 6th Signed T-Shirt across mixed categories at 5 paid products', () => {
    const shirt = makeProduct({ id: 'c1', price: 999, category: 'Clothing' });
    const gadget = makeProduct({ id: 'g1', price: 1499, category: 'Gadgets' });
    const progress = computeProgress(
      [makeCartItem(shirt, 3), makeCartItem(gadget, 2)],
      QUESTS,
      1,
    );
    const buy5 = progress.find(
      p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
    );
    expect(buy5?.current).toBe(5);
    expect(buy5?.unlocked).toBe(true);
  });

  it('unlocks SPEND_MILESTONE when spend is exactly at threshold', () => {
    const gadget = makeProduct({ id: 'g1', price: 3000, category: 'Gadgets' });
    const progress = computeProgress([makeCartItem(gadget, 1)], QUESTS, 1);

    const shipping = progress.find(
      p => p.questId === QUEST_IDS.SPEND_FREE_SHIPPING,
    );
    expect(shipping?.current).toBe(3000);
    expect(shipping?.target).toBe(3000);
    expect(shipping?.unlocked).toBe(true);
  });

  it('re-locks rewards when an item is removed from the cart', () => {
    const tee = makeProduct({ id: 'c1', price: 1000, category: 'Clothing' });
    const initialCart = [makeCartItem(tee, 5)];
    const unlockedProgress = computeProgress(initialCart, QUESTS, 1);

    expect(
      unlockedProgress.find(
        p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
      )?.unlocked,
    ).toBe(true);
    expect(
      unlockedProgress.find(p => p.questId === QUEST_IDS.SPEND_SCRATCH_CARD)
        ?.unlocked,
    ).toBe(true);

    // Remove 1 tee -> 4 tees, Rs 4,000
    const reducedCart = [makeCartItem(tee, 4)];
    const relockedProgress = computeProgress(reducedCart, QUESTS, 1);

    expect(
      relockedProgress.find(
        p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
      )?.unlocked,
    ).toBe(false);
    expect(
      relockedProgress.find(p => p.questId === QUEST_IDS.SPEND_SCRATCH_CARD)
        ?.unlocked,
    ).toBe(false);
    expect(
      relockedProgress.find(p => p.questId === QUEST_IDS.SPEND_FREE_SHIPPING)
        ?.unlocked,
    ).toBe(true);
  });

  it('lowers the movie-ticket threshold to Rs 8,000 at level 3', () => {
    const gadget = makeProduct({ id: 'g1', price: 8000, category: 'Gadgets' });

    const level1Progress = computeProgress([makeCartItem(gadget, 1)], QUESTS, 1);
    const level1Ticket = level1Progress.find(
      p => p.questId === QUEST_IDS.SPEND_MOVIE_TICKET,
    );
    expect(level1Ticket?.target).toBe(10000);
    expect(level1Ticket?.unlocked).toBe(false);

    const level3Progress = computeProgress([makeCartItem(gadget, 1)], QUESTS, 3);
    const level3Ticket = level3Progress.find(
      p => p.questId === QUEST_IDS.SPEND_MOVIE_TICKET,
    );
    expect(level3Ticket?.target).toBe(8000);
    expect(level3Ticket?.unlocked).toBe(true);
    expect(getAdjustedThreshold(15000, 3)).toBe(12000);
  });

  it('excludes gift items from both spend totals and Clothing item counts', () => {
    const paidShirt = makeProduct({
      id: 'c1',
      price: 700,
      category: 'Clothing',
    });
    const giftSignedTee = makeProduct({
      id: 'gift-celeb',
      price: 2999,
      category: 'Clothing',
    });

    const cart = [
      makeCartItem(paidShirt, 4, false),
      makeCartItem(giftSignedTee, 1, true),
    ];

    expect(computePaidSubtotal(cart)).toBe(2800);

    const progress = computeProgress(cart, QUESTS, 1);
    const buy5 = progress.find(
      p => p.questId === QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
    );
    const shipping = progress.find(
      p => p.questId === QUEST_IDS.SPEND_FREE_SHIPPING,
    );

    expect(buy5?.current).toBe(4);
    expect(buy5?.unlocked).toBe(false);
    expect(shipping?.current).toBe(2800);
    expect(shipping?.unlocked).toBe(false);
  });
});
