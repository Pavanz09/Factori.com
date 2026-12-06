# Design System (`src/theme/`)

All visual tokens live in `src/theme/` with first-class **light** and **dark** theme support. Components must consume theme tokens only — no hardcoded hex codes or magic spacing numbers.

## Color Roles (Strict 4-Color Aesthetic Palette)

- **Warm Alabaster Canvas**: `#F7F5F2` (light `background`) / `#0D0E10` (dark `background`).
- **Pure Card White**: `#FFFFFF` (light `surface`) / `#17181C` (dark `surface`), hairline borders `#E6E1D9` / `#2A2B33`.
- **Obsidian Charcoal Ink (`primary`)**: `#18181B` (light) / `#F4F4F5` (dark) — primary CTAs, typography, active tabs; soft stone `#EFECE6` / `#23242B`.
- **Warm Champagne Bronze (`secondary` / `gold`)**: `#B6722E` (light, soft tint `#F6EDE2`) / `#DDA15E` (dark, soft tint `#2B2117`) — reward accents, discounts, Flash Drops, and milestone highlights.

## Spacing Scale

| Token | Value | Usage |
| :--- | :--- | :--- |
| `xs` | `4` | Tight icon gaps, badge padding |
| `sm` | `8` | Inline chip spacing, compact rows |
| `md` | `12` | Card inner gaps, grid gutters |
| `lg` | `16` | Screen horizontal padding, card padding |
| `xl` | `24` | Section vertical separation |
| `xxl` | `32` | Hero headers, modal vertical breathing room |

## Border Radius

| Token | Value | Usage |
| :--- | :--- | :--- |
| `sm` | `6` | Discount tags, micro badges |
| `md` | `12` | Buttons, inputs, product thumbnails |
| `lg` | `16` | Product cards, quest cards, modal sheets |
| `xl` | `24` | Bottom sheets, perforated ticket cutouts |
| `full` | `9999` | Pills, progress bars, avatars |

## Typography

| Token | Size / LineHeight | Weight | Usage |
| :--- | :--- | :--- | :--- |
| `display` | `28 / 34` | `700` | Hero titles, reward reveal headlines |
| `h1` | `22 / 28` | `700` | Screen headers |
| `h2` | `18 / 24` | `600` | Section headers, card titles |
| `body` | `15 / 22` | `400` | Descriptions, quest rules, nudge lines |
| `bodyBold` | `15 / 22` | `600` | Product names, prices, CTA labels |
| `caption` | `12 / 16` | `500` | MRP strikethrough, stock badges, timestamps |
| `micro` | `10 / 14` | `700` | Tab labels, pill tags, uppercase kickers |

## Implemented Shared Components (`src/components/`)

- `Text` (`src/components/Text/index.tsx`), `Button` (`src/components/Button/index.tsx`, pressed state + haptics), `SafeImage` (`src/components/SafeImage/index.tsx`, Reanimated fade-in + error fallback), `Icon` (`src/components/Icon/index.tsx`, custom geometric vector-style UI icons replacing raw emojis), `VibeChatbotModal` (`src/components/VibeChatbotModal/index.tsx`, Home vibe stylist chatbot with 4 + Load More product cards)
- `ProductCard` (image fade-in + fallback, discount badge, wishlist heart, quest badge, live viewer pill, low-stock indicator)
- `ProgressLadder` (Reanimated spring-animated spend ladder + level-boost badges)
- `GiftBoxItem` (locked/unlocked state, Reanimated shake + Lottie confetti burst from `src/assets/lottie/confetti.json`)
- `MiniCartBar` (floating cart summary + spring quest progress + nudge text)
- `Skeleton` & `ProductGridSkeleton`, `EmptyState`, `ErrorState`, `ToastHost` / `showToast`
- `CoinSlider` (interactive touch track + Reanimated spring fill + preset chips)
- `PerforatedTicket` (notched ticket layout with deterministic 9x9 QR matrix, seat/venue/date metadata, and used/unused toggle)
- `CountdownTimer` (clock-based `HH:MM:SS` for Flash Drop & daily midnight reset)
- `CoinFlyOverlay` (Reanimated arc burst of 5 coins on daily check-in claim)
- `ShimmerSilhouette` (Reanimated sweeping shimmer for locked quest prizes)
