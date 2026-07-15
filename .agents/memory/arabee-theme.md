---
name: Arabee bee theme
description: Color palette and visual identity for the Arabee app (bee-themed).
---

## Color palette (constants/colors.ts)
- `primary`: `#C47B0B` (rich amber honey — dark enough for white text contrast)
- `background`: `#FFFCF0` (warm honeycomb cream)
- `accent`: `#F5A623` (bright honey gold)
- `accentLight`: `#FFF0C0`
- `secondary`: `#FFF5D6`
- `foreground`: `#1A0A00` (dark brown)
- `muted`: `#FAF0D0`
- `mutedForeground`: `#8B6914`
- `border`: `#EDD89A`
- Daily goal progress bar: `#FFD700` (pure gold on amber background)

## Brand identity
- Name shown as "Arabee" in English (no Arabic text in header/logo)
- Logo: 🐝 emoji in a semi-transparent circle on amber background
- Tagline: "Arabic + Bee = Arabee"
- Login screen has bee emoji (large, 62px), app name 44px bold, amber CTA button

## StreakBanner (components/StreakBanner.tsx)
- Center: beeCircle (52×52 semi-transparent circle) + bee emoji (30px) + "Arabee" text (18px bold)
- Accepts optional `userName` prop for greeting ("Hi, {name}!")
- Progress fill: `#FFD700` (gold) on `rgba(255,255,255,0.2)` track

**Why:** The app name "Arabee" combines "Arabic" + "Bee" — the bee theme reinforces the brand identity and creates a warm, approachable feel distinct from standard Arabic learning apps.
