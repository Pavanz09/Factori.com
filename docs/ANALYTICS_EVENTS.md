# Analytics Events (`src/utils/track.ts`)

All analytics events are written via `track(event, props)` to an in-memory log array (accessible via `getTrackedEvents()`, `clearTrackedEvents()`, and `subscribeTrackedEvents()`). Event names are strictly `snake_case`.

| Event Name | When Fired | Properties |
| :--- | :--- | :--- |
| `item_added` | User adds a product to the cart (or increments quantity) | `{ productId: string, category: string, price: number, quantity: number, cartSubtotal: number }` |
| `quest_unlocked` | A quest transitions from `unlocked: false` to `unlocked: true` during `recomputeQuests()` | `{ questId: string, questType: 'BUY_N_GET_FREE' \| 'SPEND_MILESTONE', rewardId: string, rewardKind: string, userLevel: number }` |
| `checkout_completed` | User completes mocked checkout payment in `completeCheckout()` | `{ orderId: string, paidSubtotal: number, coinsUsed: number, couponCode?: string, finalTotal: number, unlockedQuestCount: number, earnedMysteryBox: boolean }` |
| `reward_opened` | User opens a Mystery Box (`openMysteryBox`), spins the Wheel (`spinRewardWheel`), or plays Scratch (`recordMiniGameWin`) | `{ rewardId: string, source: 'MYSTERY_BOX' \| 'SCRATCH' \| 'WHEEL' \| 'QUEST', outcomeKind: string, outcomeValue?: number }` |
| `streak_claimed` | User claims their daily check-in reward in `claimDailyCheckIn()` | `{ streak: number, coinsAwarded: number, usedFreeze: boolean, date: string }` |

## Inspecting Events In-App
Tap the version text (`factori v0.0.1 (build 7)`) 5 times at the bottom of the **Profile** tab to open the hidden `DebugTracker` screen (`src/screens/DebugTracker/`), which displays the live reverse-chronological event log along with QA controls to trigger a Flash Drop, jump the simulated clock forward 1 day, add +500 coins, or reset demo data.
