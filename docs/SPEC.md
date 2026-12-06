# factori Specification

### Mechanics
1. BUY-N-UNLOCK: add 5 items from "Clothing" and a gift item unlocks: the 6th item free,
   signed by the celebrity chosen at onboarding.
2. SPEND LADDER (cart total): Rs 3,000 free shipping, Rs 5,000 scratch card,
   Rs 10,000 free movie ticket, Rs 15,000 bigger prize.
3. CELEBRITY COLLECTION: signed merch is reward-only, never purchasable. Fictional celebrity
   names and placeholder portraits only.
4. MYSTERY BOX: orders above a threshold earn a box that opens to coins, a coupon, a ticket,
   or a signed item.
5. LEVEL BOOST: higher levels lower ladder thresholds (movie ticket at Rs 8,000 at level 3).
6. DAILY STREAK: daily check-in gives coins and increments the streak. Missing a day resets
   it unless the user owns a streak-freeze item.

### Data model
```ts
type Product = { id: string; name: string; brand: string; price: number; mrp: number; category: string;
  images: string[]; sizes?: string[]; colors?: string[]; rating: number; reviews: number; stock: number }
type Reward = { id: string; kind: 'ITEM' | 'TICKET' | 'COINS' | 'COUPON' | 'SHIPPING' | 'SCRATCH';
  title: string; imageUrl?: string; value?: number }
type Quest = { id: string; type: 'BUY_N_GET_FREE' | 'SPEND_MILESTONE'; title: string;
  rule: { category?: string; count?: number; amount?: number }; reward: Reward }
type QuestProgress = { questId: string; current: number; target: number; unlocked: boolean; claimed: boolean }
type LiveEvent =
  | { type: 'VIEWERS'; productId: string; count: number }
  | { type: 'STOCK'; productId: string; left: number }
  | { type: 'PRICE_DROP'; productId: string; newPrice: number }
  | { type: 'FLASH_DROP'; startsAt: number; endsAt: number; productIds: string[] }
  | { type: 'REWARD_UNLOCKED'; user: string; reward: string }
  | { type: 'RANK_CHANGE'; userId: string; rank: number }
```

### Architecture
- Pure quest engine `src/engine/questEngine.ts`: `computeProgress(cartItems, quests, userLevel)`.
- Store slices: user, cart, rewards (vault), quests (derived), live.
  Cart changes recompute quest progress automatically.
- Gift items never count toward the spend total, can't be removed individually, and disappear
  if the quest is no longer satisfied.
- `src/services/liveService.ts`: event emitter that mimics a socket; UI subscribes via hooks so a
  real socket could replace it without touching screens.
- `src/utils/track.ts`: in-memory event log (quest_unlocked, item_added, checkout_completed,
  reward_opened, streak_claimed).

### Realism requirements
- ~40 products: believable names, fictional brands, INR prices, MRP vs sale with discount %,
  ratings, review counts, sizes/colors, stock left. Images with fallback and fade-in.
- Real clock-based countdowns (Flash Drop, daily reset).
- Persistence for cart, user, vault, streak, wishlist across restarts.
- Skeletons, pull-to-refresh, empty and error states on every list.
- Haptics, toasts, spring animations, confetti, coin-fly animation, light and dark mode,
  safe areas, keyboard handling, memoized FlatLists, accessibility labels.

### Screens (12)
1 Splash+Onboarding, 2 Login/Signup, 3 Home/Reward Hub, 4 Quests, 5 Product Browse,
6 Product Detail, 7 Cart, 8 Checkout, 9 Reward Reveal, 10 Mini-game, 11 Reward Vault,
12 Profile+Leaderboard.

### Phases
1 Rules + docs. 2 Foundation (types, data, engine, store, persistence, liveService).
3 Navigation, theme, Browse, Detail, Cart. 4 Checkout, Reveal, Vault.
5 Home hub, Quests, streak, Flash Drop. 6 Mini-game, Profile/Leaderboard, Onboarding/Login.
7 Polish.
