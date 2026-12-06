# factori

**factori** is a gamified shopping app built with React Native CLI (`0.88.1`) and TypeScript where **the cart is the game** — every item added advances the shopper along a visible reward ladder, unlocks celebrity-signed gift items, and feeds live activity and streaks. All data is mocked locally with no backend or real payments.

## Documentation Index

| Document | Purpose |
| :--- | :--- |
| [SPEC.md](./SPEC.md) | Verbatim product, domain, data-model, and realism specification (source of truth) |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | Layer boundaries, folder structure, cart-to-reward data flow, and `liveService` integration |
| [QUEST_ENGINE.md](./QUEST_ENGINE.md) | Quest rules, spend ladder thresholds, level boosts, gift-item rules, and edge cases |
| [STATE.md](./STATE.md) | Store slices, state shapes, actions, selectors, and persistence plan |
| [SCREENS.md](./SCREENS.md) | All 12 screens with routes, purposes, state dependencies, and status |
| [DESIGN_SYSTEM.md](./DESIGN_SYSTEM.md) | Theme tokens (brand + reward gold, light/dark), typography, spacing, radius, shared components |
| [ANALYTICS_EVENTS.md](./ANALYTICS_EVENTS.md) | Tracked events, trigger points, and event property schemas |
| [DECISIONS.md](./DECISIONS.md) | Architecture and tooling decision log with rationale and alternatives |
| [CHANGELOG.md](./CHANGELOG.md) | Phase-by-phase change history |

## How to Run

### Prerequisites
- Node `>= 22.11.0` (run `fnm use 22.23.4` in this repo)
- Xcode (`27.1` detected) for iOS Simulator / device builds
- Android Studio + JDK 17 (`ANDROID_HOME` configured) for Android emulator / device builds

### Commands
```sh
# Ensure Node 22+
fnm use 22.23.4

# Install JS dependencies
npm install

# Install iOS CocoaPods (first time or after adding native modules)
cd ios && pod install && cd ..

# Start Metro bundler
npm start

# Run on iOS Simulator / device
npm run ios

# Run on Android Emulator / device (requires JDK 17 + ANDROID_HOME)
npm run android

# Typecheck, lint, and unit tests
npx tsc --noEmit
npm run lint
npm test
```

> **Note on Native Dependencies:** This project uses CocoaPods on iOS (`ios/Factori.xcworkspace`). Whenever a native package is added, run `cd ios && pod install` and rebuild the native iOS/Android binaries.
>
> **QA Debug Tracker:** Open the **Profile** tab and tap the version label (`factori v0.0.1 (build 7)`) 5 times to inspect tracked analytics events, trigger a Flash Drop, advance the simulated clock by +1 day, grant coins, or reset demo data.
