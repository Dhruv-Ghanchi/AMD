# NutriSense AI - Design System

## 1. Brand Identity & North Star
- **App name**: NutriSense AI
- **Creative North Star**: "The Biological Intelligence Interface"
- **Visual metaphor**: A high-performance instrument inspired by modern engineering tools. It visualizes the human engine using intentional asymmetry, extreme typographic scales, and overlapping glass layers to create a futuristic HUD (Heads-Up Display) feel rather than a standard mobile app.

## 2. Color Palette & Surface Philosophy
*The system uses precise fractional styling. The dark background void is essential to make the vibrance pop. 1px solid borders for sectioning are prohibited—use tonal shifts and negative space instead.*

### Colors
- **`background` / `surface`**: `#131318` (Deep, immersive void)
- **`surface-container-lowest`**: `#0e0e13`
- **`surface-container-low`**: `#1b1b20`
- **`surface-container`**: `#1f1f25`
- **`surface-container-high`**: `#2a292f`
- **`surface-container-highest`**: `#35343a`
- **`surface-variant`**: `#35343a`
- **`primary`**: `#43ed9e` (Vitality Emerald)
- **`primary-container`**: `#00d084`
- **`on-primary`**: `#003920`
- **`on-primary-fixed`**: `#002111`
- **`secondary`**: `#d2bbff` (AI Insight Purple)
- **`secondary-container`**: `#6001d1`
- **`tertiary`**: `#ffc3c0` 
- **`error`**: `#ffb4ab`
- **`on-surface`**: `#e4e1e9` (Main Text, never pure white)
- **`on-surface-variant`**: `#bacbbd` (Muted/Secondary Text)
- **`outline`**: `#859588`
- **`outline-variant`**: `#3c4a40`

### Surface Layering Rule
- Base layer is `surface` (`#131318`).
- Placed elements use `surface-container-low`.
- Nested items within use `surface-container-high` (The Insight Layer).
- Modals or highest focus states use `surface-container-highest`.

### Effects
- **Glassmorphism Overlay (Glass Card)**: `rgba(53, 52, 58, 0.4)` background, backdrop blur of `16px` or `20px`.
- **Ghost Border**: 0.5px solid `rgba(60, 74, 64, 0.25)` or `rgba(60, 74, 64, 0.20)`. Provides a razor edge to catch light without boxing content in.
- **Ambient Glows**: Drop shadows are not used. Instead, use ambient glow. e.g. `box-shadow: 0 0 30px -5px rgba(67, 237, 158, 0.15)` for emerald, or similar for purple.

## 3. Typography Scale
**Font family**: `Inter` (sans-serif) - Google Fonts. Data uses system `mono`.

- **Display**: For Hero Metrics (e.g. `text-5xl` or `text-7xl` or up to `text-[64px]`). Heaviest weights (`font-black`), tracking tight (`tracking-tighter`).
- **Headline**: Section titles. Often placed asymmetrically. `font-bold` to `font-black`.
- **Title**: Card headings. Uses `on-surface` color.
- **Body & Labels**: Uses `on-surface-variant` (`#bacbbd`). Create hierarchy by color shift rather than purely font size.
- **Mono Accent**: Use `font-mono` with uppercase tracking (`tracking-widest`) for pure metrics, AI timestamps, and small status text.

## 4. Spacing, Rules & Layout System
- Emphasize intentional asymmetry (dense data balanced by negative space).
- Border radii scale heavily relies on fully rounded pills or `xl` (`0.5rem`), `2xl` (`1rem`), and `[2rem]` for main dashboard enclosures. `md` / `lg` used for nested inner containers.
- Avoid 90-degree corners.

## 5. Component Specifications

### Primary Button
- **Background**: Linear gradient from `primary` (`#43ed9e`) to `primary-container` (`#00d084`).
- **Text**: `on-primary-fixed` or `on-primary`, `font-bold`.
- **Interactions**: Button should `active:scale-95` on press. Hover states often increase the glow or brightness (`hover:brightness-110`).

### Interactive Glass Cards
- Background `rgba(53, 52, 58, 0.4)` + Blur `16px` + Ghost border.
- Hover state: Border turns to `primary/50` or `primary` + transition.

### Input Fields
- "Glass Box" styling structure.
- **Focus State**: Ghost border transitions to 100% `primary` (`#43ed9e`) with subtle outer glow if needed. Uses zero inner ring/outline focus default.

### Data Chips / Context Tags
- Dark fill with outline (e.g. `bg-primary/5 text-primary border border-primary/30`).
- **Selection**: Active state fills with background and contrasts text, or employs glow.

### The "Bio-Metric" Card
- Features asymmetrical placement—metric is often tucked into the bottom right while labels are placed top left.
- Grayscale AI-generated/abstract backgrounds that reveal color (`grayscale hover:grayscale-0`) over 700ms duration transition.

### Bottom Navigation Bar (Mobile)
- Docked, blurred background (`bg-[#131318]/90 backdrop-blur-xl`).
- Selected icon: `text-primary` with filled style. Unselected: `text-on-surface-variant`.

## 6. Motion & Animation Principles
- Smooth, duration-heavy transitions (300ms to 700ms) for opacity and grayscales.
- Scale snapping on active hits (`active:scale-95`).
- Small ambient pulses for "Live System" indicators or active recording rings.

## 7. Icons
- Default to `Material Symbols Outlined`.
- Unfilled for regular states (`FILL 0`), Filled for active/hero states (`FILL 1`).
- Typical sizes: 24px (`text-lg` or default), with large display sizes up to `text-6xl`.
