# Screens Inventory

Screens live under `src/screens/<ScreenName>/` with `index.tsx` + `styles.ts`. Bottom tabs are simplified to 4 core tabs (`HomeTab`, `BrowseTab`, `CartTab`, `ProfileTab`) and onboarding/celebrity-picker & standalone Quests pages were removed to keep the shopping UX focused.

| # | Screen Name | Route | Purpose | State Used | Status |
| :---: | :--- | :--- | :--- | :--- | :--- |
| 1 | Sign In | `Auth` | Optional Mobile OTP sign-in (6-digit auto-advance/paste + 30s resend timer) opened from Profile (`Sign In with Mobile OTP`) | `user` | Updated |
| 2 | Home (Product Storefront) | `HomeTab` | **Exclusive Offers** multi-genre 5-slide carousel (Virat Kohli `#18` 5+1 Tee, Birthday Surprise, Gift Loved Ones, Instagram 100K, Movie Pass, Flash Drop), horizontal **Categories** strip, 24h Deal of the Day, Loved by Friends with Squad Share `+50`, Curated Drops grid | `user`, `quests`, `live`, `cart` | Redesigned |
| 3 | Product Shop | `BrowseTab` | 2-column catalog grid (40 items), search/category/sort filters, wishlist hearts, live viewers/stock, floating `MiniCartBar` | `cart`, `quests`, `user`, `live` | Updated |
| 4 | Product Detail | `ProductDetail` | Swipeable image carousel, MRP vs sale discount %, ratings, size/color picker, live viewer/stock indicator, contextual Signed Tee / milestone nudge line | `cart`, `quests`, `user`, `live` | Updated |
| 5 | Cart | `CartTab` | Animated spring `ProgressLadder`, inline Virat Kohli #18 / MS Dhoni #7 Signed Tee picker & `GiftBoxItem` with shake + Lottie confetti, nudge text, order summary, empty state | `cart`, `quests`, `user` | Updated |
| 6 | Checkout | `Checkout` | Mock address picker, `CoinSlider`, coupon picker, price breakdown, mocked payment states, Order Confirmation with order ID & "View rewards" CTA | `cart`, `user`, `rewards`, `quests` | Built |
| 7 | Reward Reveal | `RewardReveal` | Full-screen shaking box + Lottie confetti sequential reward reveal, weighted Mystery Box opener, haptics, skippable | `rewards`, `user` | Built |
| 8 | Mini-Game | `MiniGame` | Reanimated ease-out spin wheel with weighted outcomes, tick haptics, 1 free spin/day + quest bonus spins, result sheet | `rewards`, `user` | Updated |
| 9 | Reward Vault | `RewardVault` | 4-tab Vault (Tickets with `PerforatedTicket` + QR matrix, Signed Items, Coupons, Badges), used/unused toggles, pull-to-refresh, per-tab empty states | `rewards`, `user` | Updated |
| 10 | Profile & Membership Tiers | `ProfileTab` | Bronze/Silver/Gold/Obsidian VIP tier progression & unlocked benefits, Instagram 100K Sponsorship banner, 7-day Daily Streak calendar, appearance toggle, reset demo data | `user`, `rewards` | Redesigned |
| + | 100K Creator Challenge | `InstagramChallenge` | Instagram post/Reel 100,000-view sponsorship challenge, tag sharing, submission form & live view milestone tracker | `user` | Built |
| + | Flash Drop | `FlashDrop` | Full-screen limited-stock live Flash Drop with `CountdownTimer`, "Remind me" toggle, quick add-to-cart | `live`, `user`, `cart` | Updated |
| + | Event Tracker (QA) | `DebugTracker` | Hidden debug screen (tap version 5x in Profile): live tracked events log, trigger Flash Drop, jump clock +1 day, add 500 coins, reset demo data | `user`, `live`, `track` | Built |
