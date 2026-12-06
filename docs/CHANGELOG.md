# Changelog

## Direct-to-Home Launch & Optional Profile Sign-In (2026-12-07)
- Removed the blocking initial `Auth` gate in `RootNavigator.tsx` so the app opens straight into `HomeScreen` (`MainTabs`).
- Moved `Sign In with Mobile OTP` (and `Sign Out` once verified) into `ProfileScreen`, routing smoothly to `AuthScreen` as a stack screen.

## Home Vibe AI Chatbot & Category Strip (2026-12-06)
- Added `VibeChatbotModal` (`src/components/VibeChatbotModal/`) and `vibeMatcher.ts` (`src/utils/vibeMatcher.ts`), launched from a compact floating `Vibe AI` button on `HomeScreen`.
- Added clickable vibe presets (`Aesthetic`, `Cool`, `Birthday`, `Tech`, `Cozy`) and custom text prompt filtering showing **4 products + Load More** (+4 per tap) with direct `Add` to cart actions inside the chatbot sheet.
- Moved **Exclusive Offers** heading above the hero scroll carousel and converted the quick strip below into **Categories** (`Clothing`, `Gadgets`, `Home`, `All Drops`).

## Instagram 100K Creator Sponsorship & Clean Navigation (2026-12-06)
- Removed the Spin Wheel and Reward Vault shortcut sections from `ProfileScreen`, Cart header, and Home's Exclusive Offers strip.
- Added the **100K Creator Challenge** banner on `HomeScreen` (Hero Offer Slider + `Instagram Reel` quick offer tile) and `ProfileScreen`, linked to the new `InstagramChallengeScreen` (`src/screens/InstagramChallenge/`).
- Added `instagramEntry`, `submitInstagramEntry`, and `clearInstagramEntry` in `userSlice.ts` plus geometric `instagram` `<Icon />` support for submitting a Post/Reel and tracking progress toward 100,000 views for sponsored future gifts.

## Multi-Genre Offers, Daily Retention & Membership Tiers (2026-12-06)
- Expanded `HomeScreen` offer slider across 5 genres (`Virat Kohli #18` 5+1 Signed Tee, `Birthday Surprise`, `Gift Your Loved Ones`, `Free Movie Pass`, `Live Flash Drop`) and added a compact `Exclusive Offers` horizontal strip.
- Added **Deal of the Day** (24-hour rotating deal with midnight countdown) and **Friends Squad Share** (`Share +50` daily coin bonus in `Loved by Friends`) on `HomeScreen`.
- Added **Gift Your Loved Ones** interactive modal (`userSlice.setGiftRecipient`) with luxury wrap preview, occasion chips, recipient note, Cart summary banner, and `+100 XP` checkout bonus.
- Upgraded `ProfileScreen` to **Bronze / Silver / Gold / Obsidian VIP** membership tiers with benefit progression (`getMembershipTier`) and removed the Drop Coins log, Collector Badges grid, and Weekly Leaderboard sections.

## Aesthetic 4-Color Palette, Studio Photography & Simplified Home (2026-12-06)
- Added bespoke studio product photography (`src/assets/products/` + `src/data/productAssets.ts`) for apparel, headphones, earbuds, smartwatch, homeware, Virat Kohli `#18` Signed Jersey Tee, and Birthday Gift Box, replacing mismatched random scenery URLs across all 40 catalog items and hero banners.
- Updated `Product`, `Reward`, `Celebrity`, `SafeImage`, and `ProductCard` to support local bundled `ImageAssetSource` assets alongside remote URLs.
- Tailored the entire Light & Dark UI (`src/theme/colors.ts`) to a cohesive 4-color editorial palette: Warm Alabaster (`#F7F5F2`), Pure White (`#FFFFFF`), Obsidian Charcoal (`#18181B`), and Champagne Bronze (`#B6722E`).
- Simplified `HomeScreen` (`src/screens/Home/`) by removing redundant tracker boxes and bottom overlays below the hero slider so the screen flows straight from the offer carousel (`Virat Kohli #18 Tee`, `Birthday Surprise Gift`, `Flash Drop`) into `Products Loved by Friends` and `Curated Drops`.
- Removed the recurring background `REWARD_UNLOCKED` live popup toast in `App.tsx` so toasts only appear on direct user actions.

## Home Luxury UI, Birthday Surprise & Loved by Friends (2026-12-06)
- Created `Icon` (`src/components/Icon/index.tsx`) using crisp geometric vector-style primitives and replaced raw emoji tab bar / UI icons across `RootNavigator`, `Home`, `ProductBrowse`, `ProductCard`, `GiftBoxItem`, `Cart`, `ProductDetail`, and `Profile`.
- Upgraded Light & Dark palettes in `src/theme/colors.ts` to an editorial luxe theme (warm alabaster `#FAF8F5` canvas, pure white cards, deep royal indigo `#2E1A73`, champagne gold `#C27803`, and ruby coral `#E11D48`).
- Removed the duplicate dual-celebrity banner from Home's offer slider so it spotlights the single **Virat Kohli #18 Signed Tee** offer, a **Birthday Surprise Gift** offer, and the **Live Flash Drop / Movie Ticket** offer.
- Added `user.birthdayDate`, `setBirthdayDate`, an interactive **Birthday Date Picker** modal + ₹5,000 target tracker on `HomeScreen`, and automatic Birthday Surprise Gift vault delivery in `rewardsSlice.ts`.
- Added the **Products Loved by Friends** horizontal slider on `HomeScreen` featuring friend avatar stacks and purchase social proof.

## Simplified UX & Product-First Home Redesign (2026-12-06)
- Removed `Onboarding` ("Choose Your Celebrity") and `QuestsTab` screens (`src/screens/Onboarding/`, `src/screens/Quests/`) and simplified `MainTabsNavigator` (`RootNavigator.tsx`) to 4 core shopping tabs (`Home`, `Shop`, `Cart`, `Profile`) with direct `Auth` entry on first launch.
- Updated `src/data/celebrities.ts` to feature Virat Kohli (`Signed #18 Match-Edition T-Shirt`, default) and MS Dhoni (`Signed #7 Captain-Edition T-Shirt`), switchable inline on Home and Cart (`setCelebrity` calls `refreshCartGifts()` to update unlocked cart gifts live).
- Updated `QUEST_IDS.CLOTHING_BUY_5_GET_FREE` (`src/data/quests.ts` & `src/engine/questEngine.ts`) so purchasing any 5+ paid products across all categories unlocks the 6th free Signed T-Shirt.
- Redesigned `HomeScreen` (`src/screens/Home/`) into a product-and-offer storefront with an auto-advancing horizontal Offer Slider carousel (Signed Tee 5+1, Dual-Celebrity Tee Choice, Live Flash Drop, Movie Ticket & Mystery Box), inline 5+1 Signed Tee progress & celebrity swap card, Flash Drop product slider, Trending Tees slider, category-filtered Explore Products grid, quick-add actions, and `MiniCartBar`.
- Moved the 7-day Daily Streak Check-in calendar cleanly into `ProfileScreen` (`src/screens/Profile/`) while preserving quick 1-tap daily coin claiming on `HomeScreen`.

## Phase 7.1 — Android Runtime Bug Fixes & Live Verification (2026-12-06)
- Added `<uses-permission android:name="android.permission.VIBRATE" />` to `android/app/src/main/AndroidManifest.xml` to prevent `VibrationModule.vibrate` `SecurityException` crashes on Android on interactive taps.
- Added `import 'react-native-gesture-handler';` at the top of `index.js` for proper Android gesture initialization.
- Created `SafeImage` (`src/components/SafeImage/index.tsx`) with Reanimated opacity fade-in, `overflow: 'hidden'` container clipping, and fallback initials on image load error; adopted across `Onboarding`, `Home`, `ProductDetail`, `Cart`, `FlashDrop`, and `RewardVault`.
- Switched animated track fills in `ProgressLadder`, `MiniCartBar`, and `CoinSlider` from `%` strings to numeric `trackWidth * ratio` via `onLayout`, and added `onResponderTerminationRequest={() => false}` in `CoinSlider` so Checkout `ScrollView` doesn't hijack slider drags.
- Fixed `RewardReveal` Mystery Box state reset race caused by `isUnopenedMystery` flipping when opening the box.
- Fixed `ShimmerSilhouette` label text wrapping (`flex: 1`, `numberOfLines={2}`) so locked quest labels don't clip on narrow widths.
- Fixed `Profile` Weekly Leaderboard sorting and score consistency when `liveService` emits `RANK_CHANGE`, ensured `(You)` always appears at its true rank, and restricted `liveService` rank jumps to realistic ±1 steps.
- Gated live `REWARD_UNLOCKED` toasts in `App.tsx` on `user.hasAuthenticated`, added multi-digit OTP paste support in `Auth`, added `RefreshControl` to `RewardVault`, and fixed singular/plural copy in `Home` and `MiniGame`.

## Phase 7 — Polish & QA Debug Tracker (2026-12-06)
- Removed dead template code (`src/screens/_shared/PlaceholderView.tsx`) and uninstalled unused `@react-native/new-app-screen` dependency from `package.json`.
- Built hidden `DebugTracker` screen (`src/screens/DebugTracker/`) triggered by tapping the version label 5 times in `ProfileScreen`, listing live tracked events (`track.ts`) with QA controls (trigger Flash Drop, jump clock +1 day via `user.debugDayOffset`, add +500 coins, reset demo data, clear event log).
- Added pull-to-refresh (`RefreshControl`) on `Home`, `Quests`, and `Profile`, and `getItemLayout` optimizations on `Home` trending deals, `ProductDetail` image carousel, and `Onboarding` celebrity picker.
- Audited codebase for `console.*`, `TODO`, `any`, `@ts-ignore`, and hardcoded hex colors outside `src/theme/` and `src/data/`.
- Completed final documentation sweep across `docs/README.md`, `docs/SCREENS.md`, `docs/STATE.md`, `docs/ANALYTICS_EVENTS.md`, `docs/DECISIONS.md`, and `docs/CHANGELOG.md`.

## Phase 6 — Mini-Game, Profile/Leaderboard, Onboarding/Login (2026-12-06)
- Added weighted Spin Wheel segments (`src/data/spinWheel.ts`) and extended `src/types/index.ts`, `userSlice.ts`, `rewardsSlice.ts`, `useAppStore.ts`, and `selectors.ts` with `hasAuthenticated`, guest `+50` coin bonus, `coinHistory`, `streakHistory`, daily-limited `spinRewardWheel` (`lastFreeSpinDate` + quest bonus spins), and `resetDemoData()`.
- Built Screen 10 (`MiniGame`: Reanimated cubic ease-out spin wheel, progressive tick haptics, result modal, daily free spin + bonus spin counter).
- Built Screen 12 (`Profile`: Level/XP bar, coin history, badges grid, streak history, live-ranked leaderboard with user row highlighted, appearance mode toggle, reset demo data).
- Built Screen 1 (`Onboarding`: animated splash, swipeable celebrity picker, category selector) and Screen 2 (`Auth`: 6-digit auto-advancing OTP flow with 30s resend timer + guest entry with coin bonus).
- Updated `RootNavigator.tsx` with conditional `Onboarding` -> `Auth` -> `MainTabs` gating and added Spin shortcut on `HomeScreen`.
- Added Phase 6 integration tests in `src/store/__tests__/store.test.ts` and updated `SCREENS.md`, `STATE.md`, `DECISIONS.md`, and `CHANGELOG.md`.

## Phase 5 — Home Hub, Quests, Daily Streak, Flash Drop (2026-12-06)
- Updated `src/store/userSlice.ts` with Day-7 Big Prize (`250` coins + `+1` Streak Freeze) and `flashDropRemindMe` toggle; added Day-7 + streak-reset assertions in `src/store/__tests__/store.test.ts`.
- Built `CountdownTimer`, `CoinFlyOverlay` (Reanimated arc coins), and `ShimmerSilhouette` (Reanimated sweeping highlight) in `src/components/`.
- Built Screen 3 (`Home`: streak flame, 7-day calendar, once-per-day claim with `AppState` date sync, live "Your next reward" card, active quest rail, trending deals, Flash Drop banner), Screen 4 (`Quests`: progress cards with `IN PROGRESS` / `UNLOCKED` / `CLAIMED` badges, shimmer prize silhouettes, tap-to-filter Browse), and `FlashDrop` screen (countdown, limited-stock items, Remind Me toggle).
- Updated `RootNavigator.tsx` (`HomeTab` initial route + `FlashDrop` stack route), `ProductBrowse` (`initialCategory` navigation param), and `App.tsx` (rate-limited `REWARD_UNLOCKED` live toasts every 18s).
- Updated `SCREENS.md`, `STATE.md`, `DESIGN_SYSTEM.md`, `DECISIONS.md`, and `CHANGELOG.md`.

## Phase 4 — Checkout, Reward Reveal, Vault (2026-12-06)
- Added weighted Mystery Box outcome table (`pickWeightedMysteryOutcome`), checkout coupons, and mock addresses in `src/data/mysteryBox.ts`, plus `CollectorBadge`, `CheckoutCoupon`, and ticket metadata fields in `src/types/index.ts`.
- Updated `src/store/rewardsSlice.ts` (`completeCheckout` marks quests claimed, grants XP & bonus coins, detects level-ups, awards collector badges, persists `vault`, clears cart; `openMysteryBox` uses weighted outcomes; `toggleVaultRewardUsed` supports used/unused states) and `src/store/selectors.ts`.
- Built `CoinSlider` (`src/components/CoinSlider/`) and `PerforatedTicket` with deterministic 9x9 QR matrix (`src/components/PerforatedTicket/`), adding `qrInk` to `src/theme/colors.ts`.
- Built Screen 8 (`Checkout` with Order Confirmation), Screen 9 (`RewardReveal` sequential shake/confetti opener with Skip), and Screen 11 (`RewardVault` with Tickets, Signed Items, Coupons, and Badges tabs), plus Vault shortcuts in `Cart` and `Profile`.
- Added checkout-to-vault Jest integration test in `src/store/__tests__/store.test.ts` and updated docs (`SCREENS.md`, `STATE.md`, `DESIGN_SYSTEM.md`, `DECISIONS.md`, `CHANGELOG.md`).

## Phase 3 — Navigation, Theme, Browse, Detail, Cart (2026-12-06)
- Installed approved packages: `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-reanimated` (`4.8.1`), `react-native-worklets` (`0.14.1`), `react-native-gesture-handler`, and `lottie-react-native`; configured `babel.config.js` with `react-native-reanimated/plugin` last and ran `pod install` (94 pods).
- Created `src/theme/` (`colors.ts`, `tokens.ts`, `useTheme.ts`, `index.ts`) with light/dark palettes (Electric Indigo, Coral Pulse, Trophy Gold reward accent, semantic colors).
- Created shared components in `src/components/`: `Text`, `Button`, `ProductCard`, `Skeleton`/`ProductGridSkeleton`, `EmptyState`, `ErrorState`, `ToastHost`/`showToast`, `ProgressLadder`, `GiftBoxItem` (with Reanimated shake + `src/assets/lottie/confetti.json`), and `MiniCartBar`.
- Built typed navigation shell (`src/navigation/types.ts`, `RootNavigator.tsx`) with 5 bottom tabs (`Home`, `Browse`, `Quests`, `Cart`, `Profile`) and root stack routes plus placeholder screens for Phases 4–6.
- Built Screen 5 (`ProductBrowse`), Screen 6 (`ProductDetail`), and Screen 7 (`Cart`), and wired `App.tsx` with `GestureHandlerRootView`, `SafeAreaProvider`, `ToastHost`, and `liveService.acquire()`.
- Updated `questsSlice` (`nextLockedNudge`) and `selectors.ts` for React 19 referential selector stability, added integration test in `src/store/__tests__/store.test.ts`, and updated Jest setup (`jest.config.js`, `jest.setup.js`).

## Phase 2 — Foundation (2026-12-06)
- Installed approved `zustand` and `@react-native-async-storage/async-storage` packages; switched iOS from SwiftPM to CocoaPods (`ios/Factori.xcworkspace`, 88 pods installed) for mixed Swift/Obj-C compatibility.
- Added domain types in `src/types/index.ts`.
- Added mock datasets in `src/data/`: 40 products (`products.ts` — 20 Clothing, 10 Gadgets, 10 Home, with >8 high-discount items and 7 low-stock items), 4 fictional celebrities (`celebrities.ts`), 5 quests (`quests.ts`), and 10 mock leaderboard users (`leaderboard.ts`).
- Implemented pure quest engine `src/engine/questEngine.ts` (`computeProgress`, level-based threshold scaling, gift exclusion, nudge helper), `src/engine/README.md`, and Jest tests (`src/engine/__tests__/questEngine.test.ts`).
- Implemented Zustand store slices (`userSlice`, `cartSlice`, `questsSlice`, `rewardsSlice`, `liveSlice`), selectors (`selectors.ts`), AsyncStorage persistence (`storage.ts`, `useAppStore.ts`), and integration tests (`src/store/__tests__/store.test.ts`).
- Implemented `src/services/liveService.ts` (`start()`, `stop()`, `subscribe()`, `useLiveEvents`, `useProductLive`) and utilities (`format.ts`, `track.ts`, `haptics.ts`, `time.ts`).
- Updated `CLAUDE.md`, `QUEST_ENGINE.md`, `STATE.md`, `ANALYTICS_EVENTS.md`, `DECISIONS.md`, and `CHANGELOG.md`.

## Phase 1 — Rules & Documentation (2026-12-06)
- Inspected baseline React Native CLI `0.88.1` repository (`package.json`, `babel.config.js`, `tsconfig.json`, `App.tsx`, `ios/`, `android/`).
- Confirmed no `src/` folder exists yet and only `react-native-safe-area-context` (`^5.5.2`) is installed beyond `react` and `react-native`.
- Created [CLAUDE.md](../CLAUDE.md) with project rules, folder conventions, testing requirements, and pending package list.
- Created `/docs` knowledge base:
  - [README.md](./README.md)
  - [SPEC.md](./SPEC.md)
  - [ARCHITECTURE.md](./ARCHITECTURE.md)
  - [QUEST_ENGINE.md](./QUEST_ENGINE.md)
  - [STATE.md](./STATE.md)
  - [SCREENS.md](./SCREENS.md)
  - [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md)
  - [ANALYTICS_EVENTS.md](./ANALYTICS_EVENTS.md)
  - [DECISIONS.md](./DECISIONS.md)
  - [CHANGELOG.md](./CHANGELOG.md)
