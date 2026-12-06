import type { SpinWheelSegment } from '../types';

export const SPIN_WHEEL_SEGMENTS: SpinWheelSegment[] = [
  {
    id: 'spin-coins-100',
    label: '100 Drop Coins',
    shortLabel: '100 🪙',
    kind: 'COINS',
    value: 100,
    weight: 30,
    colorRole: 'primary',
  },
  {
    id: 'spin-coupon-300',
    label: '₹300 Spin Coupon',
    shortLabel: '₹300 OFF',
    kind: 'COUPON',
    value: 300,
    weight: 24,
    colorRole: 'secondary',
  },
  {
    id: 'spin-scratch',
    label: 'Bonus Scratch Play',
    shortLabel: 'SCRATCH',
    kind: 'SCRATCH',
    value: 1,
    weight: 18,
    colorRole: 'gold',
  },
  {
    id: 'spin-freeze',
    label: 'Streak Freeze Shield',
    shortLabel: 'FREEZE ❄️',
    kind: 'FREEZE',
    value: 1,
    weight: 12,
    colorRole: 'success',
  },
  {
    id: 'spin-coins-250',
    label: '250 Drop Coins',
    shortLabel: '250 🪙',
    kind: 'COINS',
    value: 250,
    weight: 10,
    colorRole: 'primary',
  },
  {
    id: 'spin-mystery-box',
    label: 'Golden Mystery Box',
    shortLabel: 'MYSTERY 🎁',
    kind: 'MYSTERY_BOX',
    value: 500,
    weight: 6,
    colorRole: 'gold',
  },
];

export function pickWeightedWheelSegment(
  randomValue: number = Math.random(),
): { segment: SpinWheelSegment; index: number } {
  const totalWeight = SPIN_WHEEL_SEGMENTS.reduce(
    (sum, seg) => sum + seg.weight,
    0,
  );
  const clamped = Math.max(0, Math.min(0.999999, randomValue));
  let cursor = clamped * totalWeight;

  for (let i = 0; i < SPIN_WHEEL_SEGMENTS.length; i += 1) {
    cursor -= SPIN_WHEEL_SEGMENTS[i].weight;
    if (cursor < 0) {
      return { segment: SPIN_WHEEL_SEGMENTS[i], index: i };
    }
  }

  return { segment: SPIN_WHEEL_SEGMENTS[0], index: 0 };
}
