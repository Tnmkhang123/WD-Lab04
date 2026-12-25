---
name: RecipeBox
description: Herb-Tin & Market Card visual system for the RecipeBox personal recipe manager.
colors:
  persimmon-accent: "#d4552a"
  persimmon-hover: "#b6431c"
  persimmon-soft: "#fcece6"
  pandan-rail: "#183629"
  pandan-rail-surface: "#214636"
  pandan-herb: "#21593f"
  pandan-soft: "#e2f0e7"
  linen-ground: "#f3f6f1"
  surface-white: "#ffffff"
  surface-subtle: "#eaf0e7"
  herb-ink: "#1a261f"
  herb-muted: "#4b5d52"
  rail-text: "#eef5f0"
  rail-muted: "#b5cbbd"
  border-soft: "#d7e1d4"
  border-strong: "#bccbb8"
  danger-ink: "#b92e24"
  danger-bg: "#fdf0ef"
typography:
  headline:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  section-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.28rem"
    fontWeight: 700
    lineHeight: 1.3
    letterSpacing: "-0.015em"
  card-title:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "1.02rem"
    fontWeight: 700
    lineHeight: 1.35
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.9rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "-apple-system, BlinkMacSystemFont, Segoe UI, Roboto, Helvetica Neue, Arial, sans-serif"
    fontSize: "0.82rem"
    fontWeight: 600
    lineHeight: 1.4
rounded:
  sm: "8px"
  md: "12px"
  modal: "14px"
  pill: "999px"
spacing:
  xs: "6px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "28px"
components:
  button-primary:
    backgroundColor: "{colors.persimmon-accent}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.sm}"
    padding: "9px 15px"
  button-primary-hover:
    backgroundColor: "{colors.persimmon-hover}"
  button-ghost:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.herb-ink}"
    rounded: "{rounded.sm}"
    padding: "9px 15px"
  chip-active:
    backgroundColor: "{colors.persimmon-accent}"
    textColor: "{colors.surface-white}"
    rounded: "{rounded.pill}"
    padding: "7px 13px"
  card-recipe:
    backgroundColor: "{colors.surface-white}"
    textColor: "{colors.herb-ink}"
    rounded: "{rounded.md}"
---

# Design System: RecipeBox

## Overview

**Creative North Star: "Herb-Tin & Market Card"**

RecipeBox pairs a deep pandan navigation rail with a crisp, daylight-ready linen workspace so home cooks can scan dishes, cook times, and matched fridge ingredients at a glance. Every visual choice serves daily Operate-mode utility: clear tabular numbers, uniform inline SVG icons, flat non-nested panels, and zero decorative food-blog ornament.

**Key Characteristics:**
- Committed deep-pandan rail (`#183629`) anchoring a light linen work surface (`#f3f6f1`).
- Single warm persimmon accent (`#d4552a`) reserved strictly for primary CTAs, active filters, and favorite `♥` state.
- Live matched-ingredient chips surfaced directly on recipe cards when filtering by ingredient.
- Consistent inline SVG strokes (`1.8px`), skeleton loading cards, and crisp semantic difficulty badges.

## Colors

A restrained botanical kitchen palette anchored by deep pandan green and crisp linen white, with persimmon-chili carrying primary actions and favorite indicators.

### Primary
- **Persimmon Accent** (`#d4552a`): Primary buttons, active category chips, favorite `♥` state, and focus rings.
- **Persimmon Hover** (`#b6431c`): Hover state for primary actions and text inside soft persimmon ingredient-match pills.

### Secondary
- **Pandan Rail** (`#183629`): Sidebar shell and toast background.
- **Pandan Herb** (`#21593f`): Secondary structural focus, count pills, and hover borders on secondary controls.

### Neutral
- **Linen Ground** (`#f3f6f1`): Page canvas background and subtle toolbar control fills.
- **Surface White** (`#ffffff`): Main section panels, recipe cards, stat tiles, inputs, and detail `<dialog>`.
- **Herb Ink** (`#1a261f`): Primary headings, card titles, and body text.
- **Herb Muted** (`#4b5d52`): Supporting subtitles, metadata, and helper copy (≥ 4.5:1 contrast).
- **Rail Text / Rail Muted** (`#eef5f0` / `#b5cbbd`): High-contrast light text tinted from the pandan rail hue.

### Semantic
- **Difficulty Easy / Medium / Hard:** `#1c5f3c` on `#e3f3ea` (`Dễ`), `#8a5000` on `#fcf0d8` (`Vừa`), `#a62a21` on `#fde8e5` (`Khó`).
- **Category Card Bands:** `#1f4c38` (`Món chính`), `#2b5d56` (`Món phụ`), `#885020` (`Tráng miệng`), `#2a5772` (`Đồ uống`).
- **Danger:** `#b92e24` text/border on `#fdf0ef` for validation errors and delete hover states.

## Typography

A single system UI sans stack with a tight, fixed `rem` scale (`1.75rem` → `1.28rem` → `1.02rem` → `0.9rem` → `0.82rem`) and `font-variant-numeric: tabular-nums` on all stats, times, servings, and counters. Headings use `text-wrap: balance` with no eyebrow/kicker labels above them.

## Layout

- **Shell:** Sticky `244px` left sidebar + centered main workspace (`max-width: 1220px`, `28px` vertical section spacing).
- **Breakpoints:** `≤ 960px` collapses sidebar into a horizontal top bar, stats to 2 columns, and form grid to 2 columns; `≤ 600px` tightens outer padding to `14px`, stacks form and explore inputs to 1 column, and guarantees zero horizontal overflow down to `390px`.

## Elevation & Depth

Flat tonal layering with `1px` borders (`#d7e1d4`), minimal ambient shadow (`0 2px 8px rgba(24, 54, 41, 0.05)`) on tiles/panels, and gentle hover elevation (`0 10px 26px rgba(24, 54, 41, 0.1)`) on recipe cards. No nested cards and no one-sided border stripes.

## Shapes

Consistent `12px` radius on panels and recipe cards, `8px` on inputs/buttons, `14px` on the detail `<dialog>`, and `999px` pill radius on search bar, filter chips, difficulty badges, and ingredient-match tags.

## Components

- **Recipe Card:** Colored category band with inline-SVG favorite toggle, title, cuisine/servings line, conditional `.ingredient-hit` match row, tabular spec strip (formatted time, difficulty pill, ingredient count), and 3-column action footer (`Chi tiết`, `Sửa`, `Xóa`).
- **Detail Dialog:** Native `<dialog>` opened via `showModal()`, colored header band, 2-column fact grid, semantic `<ul class="ingredient-list">`, and cooking notes.
- **Loading & Empty States:** Shimmering `.skeleton-card` grid for initial fetch; actionable empty state with `"Đặt lại bộ lọc"` button; recoverable error banner with `"Thử lại"`.

## Do's and Don'ts

- **Do** preserve `escapeHTML()` on all user/API strings inserted into `innerHTML`.
- **Do** keep `150–250ms` state transitions (`cubic-bezier(0.16, 1, 0.3, 1)`) strictly tied to user feedback.
- **Don't** add eyebrows/kickers above headings, emoji icons in UI chrome, nested cards, or external JS frameworks.
