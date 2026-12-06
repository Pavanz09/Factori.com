import type { Quest } from '../types';

export const QUEST_IDS = {
  CLOTHING_BUY_5_GET_FREE: 'quest-clothing-5-plus-1',
  SPEND_FREE_SHIPPING: 'quest-spend-3000-shipping',
  SPEND_SCRATCH_CARD: 'quest-spend-5000-scratch',
  SPEND_MOVIE_TICKET: 'quest-spend-10000-ticket',
  SPEND_BIGGER_PRIZE: 'quest-spend-15000-grand',
} as const;

export const MYSTERY_BOX_ORDER_THRESHOLD = 4000;
export const BIRTHDAY_TARGET_ORDER_AMOUNT = 5000;
export const DAILY_STREAK_BASE_COINS = 50;

export const QUESTS: Quest[] = [
  {
    id: QUEST_IDS.CLOTHING_BUY_5_GET_FREE,
    type: 'BUY_N_GET_FREE',
    title: 'Buy 5 products, unlock a 6th Signed T-Shirt free',
    rule: { count: 5 },
    reward: {
      id: 'rew-celebrity-gift',
      kind: 'ITEM',
      title: 'Virat Kohli / Celebrity Signed T-Shirt',
      value: 2999,
    },
  },
  {
    id: QUEST_IDS.SPEND_FREE_SHIPPING,
    type: 'SPEND_MILESTONE',
    title: 'Unlock Free Express Shipping',
    rule: { amount: 3000 },
    reward: {
      id: 'rew-free-shipping',
      kind: 'SHIPPING',
      title: 'Free Express Shipping',
      value: 199,
    },
  },
  {
    id: QUEST_IDS.SPEND_SCRATCH_CARD,
    type: 'SPEND_MILESTONE',
    title: 'Unlock a Bonus Scratch Card',
    rule: { amount: 5000 },
    reward: {
      id: 'rew-scratch-card',
      kind: 'SCRATCH',
      title: 'Golden Scratch Card Play',
      value: 500,
    },
  },
  {
    id: QUEST_IDS.SPEND_MOVIE_TICKET,
    type: 'SPEND_MILESTONE',
    title: 'Unlock a Free Movie Ticket',
    rule: { amount: 10000 },
    reward: {
      id: 'rew-movie-ticket',
      kind: 'TICKET',
      title: 'PVR / INOX Prime Movie Ticket',
      value: 650,
    },
  },
  {
    id: QUEST_IDS.SPEND_BIGGER_PRIZE,
    type: 'SPEND_MILESTONE',
    title: 'Unlock the Grand Collector Prize',
    rule: { amount: 15000 },
    reward: {
      id: 'rew-grand-prize',
      kind: 'COUPON',
      title: 'VIP ₹2,000 Drop Voucher + Collector Badge',
      value: 2000,
    },
  },
];
