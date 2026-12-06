# Architecture

## Layer Boundaries

```
+-------------------------------------------------------------------+
|  UI Layer (src/screens/, src/components/, src/navigation/)        |
|  - Pure presentation, layout, gestures, Reanimated/Lottie motion  |
|  - Reads selectors from store; dispatches store actions           |
|  - Subscribes to live events via hooks (never touches liveService)|
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|  State & Services Layer (src/store/, src/services/, src/utils/)   |
|  - Store slices: user, cart, rewards, quests (derived), live      |
|  - Persistence adapter for user, cart, vault, streak, wishlist    |
|  - liveService: socket-like emitter pushing LiveEvents into store |
|  - track(): records structured analytics events in memory         |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|  Domain Engine Layer (src/engine/)                                |
|  - Pure TypeScript functions only (no React, no store, no I/O)    |
|  - computeProgress(cartItems, quests, userLevel)                  |
|  - Level threshold adjustment & gift eligibility evaluation       |
+---------------------------------+---------------------------------+
                                  |
                                  v
+-------------------------------------------------------------------+
|  Data & Types Layer (src/data/, src/types/)                       |
|  - Mock catalog (~40 products), 4 fictional celebrities, quests,  |
|    mock leaderboard                                               |
+-------------------------------------------------------------------+
```

## Folder Map

| Folder | Responsibility |
| :--- | :--- |
| `src/types/` | Domain contracts (`Product`, `Reward`, `Quest`, `QuestProgress`, `LiveEvent`, `CartItem`, `User`, etc.) |
| `src/data/` | Static mock datasets (products, celebrities, quests, leaderboard) |
| `src/engine/` | Pure quest computation, threshold scaling, gift-item derivation + Jest unit tests |
| `src/store/` | State slices (`userSlice`, `cartSlice`, `rewardsSlice`, `questsSlice`, `liveSlice`), selectors, persistence |
| `src/services/` | `liveService.ts` simulated WebSocket emitter and React hooks (`useLiveEvents`, `useProductLive`) |
| `src/theme/` | Light/dark palettes, spacing, border radius, typography tokens |
| `src/utils/` | `format.ts` (INR formatting), `track.ts` (analytics), `haptics.ts`, `time.ts` (countdowns) |
| `src/components/` | Reusable UI primitives (cards, badges, skeletons, empty/error states, ladders, modals) |
| `src/screens/` | 12 feature screens (`<ScreenName>/index.tsx` + `styles.ts`) |
| `src/navigation/` | Typed root stack, auth/onboarding flow, and bottom-tab navigators |
| `src/assets/` | Local images and Lottie JSON files (`src/assets/lottie/`) |

## Data Flow: Add to Cart -> Quest Progress -> Reward Unlock

1. **User Interaction**: User taps **Add to Cart** on Product Browse or Product Detail (`haptics.ts` triggers light impact).
2. **Cart Action**: Screen calls `cartActions.addItem(product, options)`.
3. **State Update & Automatic Recompute**:
   - `cartSlice` updates item quantity and computes `subtotal` **excluding** any free/gift items (`isGift === true`).
   - `cartSlice` synchronously invokes `computeProgress(cartItems, quests, user.level)` from `src/engine/questEngine.ts`.
4. **Gift Synchronization**:
   - If a `BUY_N_GET_FREE` quest transitions to `unlocked: true` and a gift item is not yet in the cart, the store injects the locked gift item (`isGift: true`, signed by `user.celebrity`) into `cartItems`.
   - If item removal drops the qualifying count below target, the store removes the gift item automatically and marks the quest `unlocked: false`.
5. **Tracking & UI Reaction**:
   - `track('item_added', ...)` logs the addition; any newly unlocked quest fires `track('quest_unlocked', ...)`.
   - UI selectors re-render: progress bar springs to the new fill, nudge text updates, and newly unlocked quests trigger the gift-box shake/confetti animation and unlock haptic.

## How `liveService` Plugs In

- `src/services/liveService.ts` exposes `start()`, `stop()`, and `subscribe(listener)` mimicking a WebSocket client.
- On app foreground/start, `liveService` emits realistic timed `LiveEvent` payloads (`VIEWERS`, `STOCK`, `PRICE_DROP`, `FLASH_DROP`, `REWARD_UNLOCKED`, `RANK_CHANGE`).
- Events are routed into `liveSlice` (and price/stock overlays where applicable).
- Screens never import `liveService` directly; they read via `useLiveEvents()` and `useProductLive(productId)` hooks so swapping in a real WebSocket transport later requires zero UI changes.
