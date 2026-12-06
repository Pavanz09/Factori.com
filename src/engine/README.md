# Quest Engine (`src/engine/`)

This directory contains **pure TypeScript** domain logic for evaluating shopping cart quests.

## Rules
1. **Zero side effects or framework imports**: Do not import React, Zustand, AsyncStorage, or `liveService` inside `src/engine/`.
2. **BUY_N_GET_FREE**: Counts paid (non-gift) items matching `rule.category`. Reaching `rule.count` unlocks the 6th celebrity-signed gift item.
3. **SPEND_MILESTONE**: Sums `price * quantity` for paid (`isGift === false`) cart items against level-adjusted thresholds:
   - Level 1: `100%` of base amount (e.g., ₹3,000 / ₹5,000 / ₹10,000 / ₹15,000)
   - Level 2: `90%` of base amount
   - Level 3+: `80%` of base amount (e.g., Free Movie Ticket drops from ₹10,000 to ₹8,000)
4. **Gift Isolation**: Items with `isGift: true` never contribute to Clothing item counts or paid spend subtotals, and quests automatically re-lock when paid items are removed below target.

## Running Tests
```sh
npm test -- src/engine/__tests__/questEngine.test.ts
```
