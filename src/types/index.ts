export type ProductCategory = 'Clothing' | 'Gadgets' | 'Home';
export type ImageAssetSource = string | number;

export type Product = {
  id: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  category: string;
  images: ImageAssetSource[];
  sizes?: string[];
  colors?: string[];
  rating: number;
  reviews: number;
  stock: number;
};

export type RewardKind =
  | 'ITEM'
  | 'TICKET'
  | 'COINS'
  | 'COUPON'
  | 'SHIPPING'
  | 'SCRATCH';

export type Reward = {
  id: string;
  kind: RewardKind;
  title: string;
  imageUrl?: ImageAssetSource;
  value?: number;
};

export type QuestType = 'BUY_N_GET_FREE' | 'SPEND_MILESTONE';

export type QuestRule = {
  category?: string;
  count?: number;
  amount?: number;
};

export type Quest = {
  id: string;
  type: QuestType;
  title: string;
  rule: QuestRule;
  reward: Reward;
};

export type QuestProgress = {
  questId: string;
  current: number;
  target: number;
  unlocked: boolean;
  claimed: boolean;
};

export type LiveEvent =
  | { type: 'VIEWERS'; productId: string; count: number }
  | { type: 'STOCK'; productId: string; left: number }
  | { type: 'PRICE_DROP'; productId: string; newPrice: number }
  | {
      type: 'FLASH_DROP';
      startsAt: number;
      endsAt: number;
      productIds: string[];
    }
  | { type: 'REWARD_UNLOCKED'; user: string; reward: string }
  | { type: 'RANK_CHANGE'; userId: string; rank: number };

export type Celebrity = {
  id: string;
  name: string;
  tagline: string;
  specialty: string;
  avatarUrl: ImageAssetSource;
  signedReward: Reward;
};

export type CartItem = {
  lineId: string;
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
  isGift: boolean;
  unlockedByQuestId?: string;
  signedByCelebrityName?: string;
};

export type VaultSource = 'QUEST' | 'MYSTERY_BOX' | 'SCRATCH' | 'WHEEL';

export type VaultReward = {
  id: string;
  reward: Reward;
  earnedAt: number;
  source: VaultSource;
  opened: boolean;
  used?: boolean;
  code?: string;
  celebrityName?: string;
  expiresAt?: number;
  venue?: string;
  showDate?: string;
  seat?: string;
};

export type CollectorBadge = {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedAt: number;
};

export type CheckoutCoupon = {
  code: string;
  title: string;
  discountAmount: number;
  minSubtotal: number;
};

export type CoinHistoryEntry = {
  id: string;
  label: string;
  delta: number;
  timestamp: number;
};

export type StreakHistoryEntry = {
  date: string;
  streak: number;
  coinsAwarded: number;
  usedFreeze: boolean;
};

export type SpinWheelSegmentKind =
  | 'COINS'
  | 'COUPON'
  | 'SCRATCH'
  | 'FREEZE'
  | 'MYSTERY_BOX';

export type SpinWheelSegment = {
  id: string;
  label: string;
  shortLabel: string;
  kind: SpinWheelSegmentKind;
  value: number;
  weight: number;
  colorRole: 'primary' | 'secondary' | 'gold' | 'success';
};

export type LeaderboardEntry = {
  id: string;
  name: string;
  handle: string;
  level: number;
  score: number;
  streak: number;
  unlockedCount: number;
  avatarColor: string;
};

export type AnalyticsEventName =
  | 'quest_unlocked'
  | 'item_added'
  | 'checkout_completed'
  | 'reward_opened'
  | 'streak_claimed';

export type AnalyticsProps = Record<
  string,
  string | number | boolean | undefined
>;

export type TrackedEvent = {
  id: string;
  event: AnalyticsEventName;
  props: AnalyticsProps;
  timestamp: number;
};
