import type { Celebrity, CheckoutCoupon, Reward } from '../types';

export type MysteryBoxOutcomeDef = {
  id: string;
  weight: number;
  kind: 'COINS' | 'COUPON' | 'TICKET' | 'ITEM';
  title: string;
  value: number;
  couponPrefix?: string;
  venue?: string;
};

export const MYSTERY_BOX_OUTCOMES: MysteryBoxOutcomeDef[] = [
  {
    id: 'mb-coins-300',
    weight: 40,
    kind: 'COINS',
    title: '300 Bonus Drop Coins',
    value: 300,
  },
  {
    id: 'mb-coupon-500',
    weight: 30,
    kind: 'COUPON',
    title: '₹500 Mystery Drop Coupon',
    value: 500,
    couponPrefix: 'MYST500',
  },
  {
    id: 'mb-ticket-imax',
    weight: 20,
    kind: 'TICKET',
    title: 'Weekend IMAX Movie Pass',
    value: 700,
    venue: 'PVR ICON IMAX • Screen 3',
  },
  {
    id: 'mb-signed-celeb',
    weight: 10,
    kind: 'ITEM',
    title: 'Celebrity-Signed Mystery Drop',
    value: 2999,
  },
];

export function pickWeightedMysteryOutcome(
  celebrity: Celebrity,
  randomValue: number = Math.random(),
): {
  reward: Reward;
  code?: string;
  celebrityName?: string;
  venue?: string;
} {
  const totalWeight = MYSTERY_BOX_OUTCOMES.reduce(
    (sum, entry) => sum + entry.weight,
    0,
  );
  const clamped = Math.max(0, Math.min(0.999999, randomValue));
  let cursor = clamped * totalWeight;

  let chosen = MYSTERY_BOX_OUTCOMES[0];
  for (const outcome of MYSTERY_BOX_OUTCOMES) {
    cursor -= outcome.weight;
    if (cursor < 0) {
      chosen = outcome;
      break;
    }
  }

  if (chosen.kind === 'ITEM') {
    return {
      reward: celebrity.signedReward,
      celebrityName: celebrity.name,
    };
  }

  if (chosen.kind === 'COUPON') {
    const suffix = Math.floor(clamped * 899) + 100;
    return {
      reward: {
        id: chosen.id,
        kind: 'COUPON',
        title: chosen.title,
        value: chosen.value,
      },
      code: `${chosen.couponPrefix ?? 'DROP'}-${suffix}`,
    };
  }

  if (chosen.kind === 'TICKET') {
    const codeNum = Math.floor(clamped * 899999) + 100000;
    return {
      reward: {
        id: chosen.id,
        kind: 'TICKET',
        title: chosen.title,
        value: chosen.value,
      },
      code: `FCT-${codeNum}`,
      venue: chosen.venue,
    };
  }

  return {
    reward: {
      id: chosen.id,
      kind: 'COINS',
      title: chosen.title,
      value: chosen.value,
    },
  };
}

export const CHECKOUT_COUPONS: CheckoutCoupon[] = [
  {
    code: 'DROP250',
    title: '₹250 off orders ₹2,000+',
    discountAmount: 250,
    minSubtotal: 2000,
  },
  {
    code: 'STYLE600',
    title: '₹600 off orders ₹5,000+',
    discountAmount: 600,
    minSubtotal: 5000,
  },
  {
    code: 'VIP1200',
    title: '₹1,200 off orders ₹10,000+',
    discountAmount: 1200,
    minSubtotal: 10000,
  },
];

export type MockAddress = {
  id: string;
  label: string;
  recipient: string;
  line1: string;
  cityPin: string;
  phone: string;
};

export const MOCK_ADDRESSES: MockAddress[] = [
  {
    id: 'addr-home',
    label: 'Home',
    recipient: 'Aarav Mehta',
    line1: '42, 100 Feet Road, Indiranagar',
    cityPin: 'Bengaluru, KA 560038',
    phone: '+91 98450 22190',
  },
  {
    id: 'addr-studio',
    label: 'Work',
    recipient: 'Aarav Mehta',
    line1: 'Level 6, Orbit Plaza, Bandra West',
    cityPin: 'Mumbai, MH 400050',
    phone: '+91 98450 22190',
  },
];
