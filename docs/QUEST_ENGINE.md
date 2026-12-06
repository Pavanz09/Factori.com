# Quest Engine Specification (`src/engine/questEngine.ts`)

The quest engine is **100% pure TypeScript**: no React imports, no store imports, no timers, no storage/network I/O. Given the current cart items, quest definitions, and user level, `computeProgress(cartItems, quests, userLevel)` deterministically returns `QuestProgress[]`.

## Signature

```ts
computeProgress(
  cartItems: CartItem[],
  quests: Quest[],
  userLevel: number,
  claimedQuestIds?: ReadonlySet<string>,
): QuestProgress[]
```

Additional pure helpers exported from `src/engine/questEngine.ts`:
- `getSpendMultiplierForLevel(userLevel)` — Level 1 `1.0`, Level 2 `0.9`, Level 3+ `0.8`
- `getAdjustedThreshold(baseAmount, userLevel)` — level-scaled target rounded to nearest ₹100
- `computePaidSubtotal(cartItems)` — sum of `price * quantity` excluding `isGift` items
- `computeCategoryItemCount(cartItems, category)` — quantity sum excluding `isGift` items
- `getNextLockedQuestNudge(quests, progressList)` — returns `NudgeSummary | null` for the closest locked quest

## Quest Rules

### 1. `BUY_N_GET_FREE` (Clothing 5 + 1 Signed Gift)
- **Rule**: `{ category: 'Clothing', count: 5 }`
- **Qualifying Count**: Sum of `item.quantity` for all cart items where `item.product.category === rule.category` AND `!item.isGift`.
- **Target**: `rule.count` (`5`).
- **Unlock Condition**: `current >= target`.
- **Reward**: `kind: 'ITEM'`, representing the 6th item free, signed by the fictional celebrity chosen at onboarding.
- **Gift Item Constraints**:
  - Gift items have `isGift: true` and effective price `0`.
  - Gift items **never** count toward `current` on `BUY_N_GET_FREE` quests.
  - Gift items **never** count toward the spend total on `SPEND_MILESTONE` quests.
  - Gift items cannot be removed individually by the user; if paid Clothing quantity drops below `5`, the quest becomes `unlocked: false` and the store removes the gift item automatically.

### 2. `SPEND_MILESTONE` (Spend Ladder)
Base thresholds against paid cart subtotal (sum of `item.price * item.quantity` where `!item.isGift`):

| Milestone | Base Threshold (Level 1) | Reward Kind | Reward |
| :--- | :--- | :--- | :--- |
| Tier 1 | ₹3,000 | `SHIPPING` | Free Express Shipping |
| Tier 2 | ₹5,000 | `SCRATCH` | Bonus Scratch Card Play |
| Tier 3 | ₹10,000 | `TICKET` | Free Movie Ticket |
| Tier 4 | ₹15,000 | `ITEM` / Mystery | Bigger Prize / Grand Mystery Box |

*(Mystery Box threshold: orders above the qualifying checkout threshold earn a Mystery Box that opens to coins, a coupon, a movie ticket, or a signed celebrity item.)*

## Level Boost (Threshold Reduction)

Higher user levels reduce `SPEND_MILESTONE` thresholds while keeping `BUY_N_GET_FREE` item counts unchanged:
- **Level 1**: `100%` of base threshold (e.g., Movie Ticket at ₹10,000)
- **Level 2**: `90%` of base threshold (e.g., Movie Ticket at ₹9,000)
- **Level 3+**: `80%` of base threshold (e.g., Movie Ticket at ₹8,000 — matches spec example *"movie ticket at Rs 8,000 at level 3"*), capped at a minimum 80% floor (or per-level table rounded to nearest ₹100) so thresholds never collapse to zero.

| Tier | Level 1 (0% off) | Level 2 (10% off) | Level 3+ (20% off) |
| :--- | :--- | :--- | :--- |
| Free Shipping | ₹3,000 | ₹2,700 | ₹2,400 |
| Scratch Card | ₹5,000 | ₹4,500 | ₹4,000 |
| Movie Ticket | ₹10,000 | ₹9,000 | ₹8,000 |
| Bigger Prize | ₹15,000 | ₹13,500 | ₹12,000 |

## Edge Cases & Required Jest Coverage

1. **Exactly at threshold**: `current === target` -> `unlocked: true`.
2. **One below threshold**: `current === target - 1` -> `unlocked: false` (e.g., 4 Clothing items, or ₹2,999 / ₹9,999).
3. **Removal re-locks reward**: Decreasing quantity or removing an item drops `current < target` -> `unlocked` flips back from `true` to `false`.
4. **Level 3 threshold reduction**: At `userLevel = 3`, cart subtotal of ₹8,000 unlocks the Movie Ticket quest (`target === 8000`, `unlocked === true`), whereas at `userLevel = 1`, ₹8,000 leaves it locked (`target === 10000`, `unlocked === false`).
5. **Gift item isolation**: A gift item (`isGift: true`) in the cart contributes `0` to Clothing count and `0` to spend subtotal, even if its underlying catalog product has a non-zero price/MRP.
6. **Empty cart / unknown level (< 1)**: Returns `current: 0`, `unlocked: false` for all quests; `userLevel < 1` clamps safely to Level 1.
