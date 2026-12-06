# State Architecture (`src/store/`)

State is implemented with **Zustand** (`useAppStore`) in five domain slices with strict separation between derived quest evaluation and UI components, persisted via `@react-native-async-storage/async-storage` (`src/store/storage.ts`).

## Slices

### 1. `userSlice` (`src/store/userSlice.ts`)
- **State (`user`)**:
  - `id: string`, `name: string`, `phone?: string`, `isGuest: boolean`, `hasOnboarded: boolean` (defaults `true`), `hasAuthenticated: boolean`
  - `selectedCelebrityId: string | null` (defaults `'celeb-virat'`, inline switchable with `'celeb-dhoni'`), `preferredCategories: string[]`
  - `level: number` (derived from `xp`: L1 `< 500`, L2 `< 1500`, L3+ every `1000`), `xp: number`, `coins: number`, `coinHistory: CoinHistoryEntry[]`
  - `streak: number`, `streakHistory: StreakHistoryEntry[]`, `lastCheckInDate: string | null` (`YYYY-MM-DD`), `streakFreezes: number`
  - `wishlistIds: string[]`, `themePreference: 'system' | 'light' | 'dark'`, `flashDropRemindMe: boolean`, `debugDayOffset: number`
- **Actions**:
  - `completeOnboarding(celebrityId, categories)`, `setCelebrity(celebrityId)`
  - `loginWithPhone(name, phone)`, `continueAsGuest()`, `logout()`
  - `claimDailyCheckIn(todayDate?)` — awards coins (`50 + min((streak - 1) * 15, 100)`, or Day 7 big prize `250` coins + `+1` Streak Freeze), increments `streak` (consumes `streakFreezes` if a day was missed), tracks `streak_claimed`
  - `addXp(amount)`, `addCoins(amount)`, `spendCoins(amount)`, `addStreakFreeze(count?)`
  - `toggleWishlist(productId)`, `setThemePreference(pref)`, `toggleFlashDropReminder()`, `advanceDebugDay()`

### 2. `cartSlice` (`src/store/cartSlice.ts`)
- **State (`cart`)**:
  - `items: CartItem[]`, `appliedCouponCode: string | null`, `coinsApplied: number`
- **Actions**:
  - `addItem(product, options?)` — adds/increments paid item, runs `syncGiftCartItems`, triggers `recomputeQuests()`, tracks `item_added`
  - `updateQuantity(lineId, delta)` — updates paid item only (no-op on `isGift`), syncs gift items, triggers `recomputeQuests()`
  - `removeItem(lineId)` — no-op on `isGift`, syncs gift items, triggers `recomputeQuests()`
  - `applyCoupon(code)`, `setCoinsApplied(coins)`, `clearCartAfterCheckout()`

### 3. `questsSlice` (`src/store/questsSlice.ts`)
- **State (`quests`)**:
  - `quests: Quest[]` (from `src/data/quests.ts`)
  - `progress: QuestProgress[]` (derived via `computeProgress(cart.items, quests, user.level)`)
  - `recentlyUnlockedQuestIds: string[]`, `claimedQuestIds: string[]`
- **Actions**:
  - `recomputeQuests()` — syncs gift items, recomputes progress, emits `quest_unlocked` on `false -> true` transitions
  - `acknowledgeUnlock(questId)`, `markUnlockedQuestsClaimed(questIds)`

### 4. `rewardsSlice` (`src/store/rewardsSlice.ts`)
- **State (`rewards`)**:
  - `vault: VaultReward[]`, `badges: CollectorBadge[]`, `scratchPlaysRemaining: number`, `wheelSpinsRemaining: number`, `lastFreeSpinDate: string | null`, `pendingRevealRewardId: string | null`, `pendingRevealRewardIds: string[]`
- **Actions**:
  - `completeCheckout(input)` — grants unlocked quest rewards + Mystery Box (`paidSubtotal >= 4000`), marks quests claimed, marks redeemed Vault coupon used, awards collector badges, deducts redeemed coins, awards XP & order coins, checks level-up, clears cart, tracks `checkout_completed`
  - `openMysteryBox(vaultRewardId, randomValue?)` — resolves weighted outcome from `src/data/mysteryBox.ts` (`COINS`, `COUPON`, `TICKET`, or celebrity-signed `ITEM`), tracks `reward_opened`
  - `spinRewardWheel(todayDate?, randomValue?)` — consumes 1 daily free spin or quest bonus spin, resolves weighted segment from `src/data/spinWheel.ts` into coins/vault/freeze/scratch, tracks `reward_opened`
  - `toggleVaultRewardUsed(vaultRewardId)` — toggles `used` state on Vault items
  - `recordMiniGameWin(source, reward)`, `setPendingRevealRewardId(id)`, `clearPendingReveal()`

### 5. `liveSlice` (`src/store/liveSlice.ts`)
- **State (`live`)**:
  - `viewersByProduct`, `stockOverrides`, `priceDropOverrides`, `activeFlashDrop`, `recentTicker`, `leaderboardRankOverrides`
- **Actions**:
  - `ingestLiveEvent(event: LiveEvent)`

## Selectors (`src/store/selectors.ts`) & Store Reset
`selectUser`, `selectWishlistIds`, `selectIsWishlisted`, `selectCanClaimToday`, `selectCartItems`, `selectPaidSubtotal`, `selectPaidItemCount`, `selectGiftCount`, `selectQuests`, `selectQuestsProgress`, `selectQuestProgressById`, `selectIsFreeShippingUnlocked`, `selectNextLockedNudge`, `selectVaultRewards`, `selectVaultBadges`, `selectPendingRevealIds`, `selectScratchPlaysRemaining`, `selectWheelSpinsRemaining`, `selectLastFreeSpinDate`, `selectCoinHistory`, `selectStreakHistory`, `selectLeaderboardRankOverrides`, `selectRecentLiveTicker`, `selectActiveFlashDrop`, plus `resetDemoData()` on `useAppStore`.

## Persistence
`persist` middleware in `src/store/useAppStore.ts` persists `user` (including `wishlistIds`, `streak`, `lastCheckInDate`), `cart`, and `rewards` (`vault`, plays remaining) via `appStorage` (`src/store/storage.ts`), and calls `recomputeQuests()` inside `onRehydrateStorage`.
