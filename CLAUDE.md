# factori: Project Rules
A gamified shopping app (React Native CLI `0.88.1`, TypeScript). The cart is the game.
All data is mocked. Read `docs/SPEC.md` and `docs/README.md` first in every session.

## Repo Stack & Current Baseline
- **Framework**: React Native CLI `0.88.1` (`react` `19.3.0`, `typescript` `^6.0.3`), Node `>= 22.11.0` (`fnm use 22.23.4`).
- **iOS Integration**: CocoaPods (`ios/Factori.xcworkspace`, `ios/Podfile`). Note: switched from SPM to CocoaPods because `@react-native-async-storage/async-storage` contains mixed Swift + Obj-C/C++ sources. When adding native dependencies later, run `cd ios && pod install` and rebuild the native app.
- **Already Installed**: `react-native-safe-area-context` (`^5.5.2`), `zustand`, `@react-native-async-storage/async-storage`, `@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-reanimated` (`4.8.1`), `react-native-worklets` (`0.14.1`), `react-native-gesture-handler`, `lottie-react-native`.
- **Pending User Approval (not yet installed)**:
  - Haptics: `react-native-haptic-feedback` (currently using RN `Vibration` fallback in `src/utils/haptics.ts`)
  - Babel: `react-native-reanimated/plugin` is configured as the last plugin in `babel.config.js`.

## Non-negotiables
- TypeScript strict. No `any`, no `@ts-ignore` without a comment explaining why.
- React Native CLI only. No Expo packages.
- No business logic in components. UI reads from store/engine and calls actions.
- The quest engine (`src/engine/`) is pure: no React, no store, no I/O.
- Never add a dependency without asking first. Say what it is and why.
- Android and iOS must both work. Platform code goes through `Platform.select`.

## Folder structure
```
src/
  engine/       # Pure domain logic (questEngine.ts + tests)
  store/        # State slices, selectors, persistence middleware
  data/         # Mock catalog, celebrities, quests, leaderboard
  services/     # liveService emitter & hooks
  screens/      # One folder per screen: index.tsx + styles.ts
  components/   # Shared reusable UI components
  navigation/   # Navigators & typed route params
  theme/        # Colors, spacing, radius, typography (light + dark)
  utils/        # format.ts, track.ts, haptics.ts, time.ts
  types/        # Shared TypeScript domain & UI types
  assets/       # Images, Lottie JSON files (src/assets/lottie/)
docs/           # All project documentation
```

## Naming
- Components/screens `PascalCase`; hooks `useThing`; slices `thingSlice`; other files `camelCase`.
- Event names `snake_case`. Money is whole rupees (`number`), formatted only via `src/utils/format.ts`.

## UI consistency
- Colors, spacing, radius, font sizes come from `src/theme/` only. No hardcoded hex or magic numbers.
- Reuse components before creating new ones.
- Every list has skeleton, empty, and error states.
- Every tappable element has a pressed state and haptic feedback via `src/utils/haptics.ts`.
- Reanimated for UI motion; Lottie only for reward moments (confetti, gift box).

## Code style
- Functional components under ~150 lines; split when bigger.
- Styles in `styles.ts` with `StyleSheet.create`. Named exports, except screens (default export).
- Comments explain WHY, not WHAT.

## Testing
- Every function in `src/engine/` has Jest tests: exactly at threshold, one below, removal re-locks, level reduction, and gift-item spend exclusion.
- Run `npm test` and `npx tsc --noEmit` (plus `npm run lint`) before calling a phase done.

## Documentation rules
After every phase or meaningful change, update docs in the same pass:
- screens -> `docs/SCREENS.md`
- state -> `docs/STATE.md`
- quests/thresholds -> `docs/QUEST_ENGINE.md`
- events -> `docs/ANALYTICS_EVENTS.md`
- theme -> `docs/DESIGN_SYSTEM.md`
- non-obvious choices -> `docs/DECISIONS.md`
- always -> `docs/CHANGELOG.md`
Docs must match the code; if they disagree, fix them and say so.

## Working style
- Work in phases. Stop after each, list files changed, and give manual test steps for both platforms.
- If something is ambiguous, ask one question rather than guessing.
- At the start of each phase, re-read `CLAUDE.md`, `docs/SPEC.md`, and `docs/CHANGELOG.md`.
