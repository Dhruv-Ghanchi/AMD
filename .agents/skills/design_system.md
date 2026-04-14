# Skill: Create Design System

## Objective
You are the @designer. Your job is to define the complete visual identity of NutriSense AI — a bold, modern, health-focused app that feels premium, not clinical. Think Linear meets a health app. Dark-first, clean, trustworthy but exciting.

## Save Location
`production_artifacts/DESIGN.md`

## Rules
- Every value must be EXACT. No vague descriptions.
- Every component must have: dimensions, colors, border-radius, typography, spacing, states (default/hover/active/disabled), and any animation.
- Reference the Developer Knowledge MCP to confirm Tailwind CSS class names are valid before writing them.

## What To Define

### 1. Brand Identity
- App name: NutriSense AI
- Tagline (generate one — make it memorable)
- Brand personality: 3 adjectives
- Visual metaphor: what should this app FEEL like?

### 2. Color Palette (exact hex codes)
Define:
- `--color-primary`: main brand color
- `--color-primary-light`: hover/accent variant
- `--color-secondary`: supporting accent
- `--color-bg-base`: page background
- `--color-bg-surface`: card/panel background
- `--color-bg-elevated`: modal/dropdown background
- `--color-text-primary`: main text
- `--color-text-secondary`: muted/supporting text
- `--color-text-hint`: placeholder/hint text
- `--color-success`: green for streaks/positives
- `--color-warning`: amber for alerts
- `--color-danger`: red for unhealthy flags
- `--color-border`: subtle border color
- Glassmorphism overlay: `rgba(...)` value + blur amount

### 3. Typography Scale
Define font family, and for each level: font-size, font-weight, line-height, letter-spacing, Tailwind class:
- Display (hero headlines)
- H1, H2, H3, H4
- Body Large, Body Default, Body Small
- Caption, Label, Overline

### 4. Spacing & Layout System
- Base unit (e.g., 4px)
- Spacing scale: xs, sm, md, lg, xl, 2xl, 3xl
- Border radius scale: sm, md, lg, xl, full
- Container max-width
- Grid columns and gutters
- Card padding standard

### 5. Component Specifications

#### Primary Button
Exact: height, padding, font, color, background, border-radius, hover state, active state, disabled state, Framer Motion animation on click (scale + opacity)

#### Secondary Button
Same structure as above.

#### Input Field
Height, padding, font, border, background, focus ring color + width, placeholder style, error state, success state

#### Card Component
Background (glassmorphism spec), border, border-radius, padding, shadow, hover lift animation (translateY + shadow change)

#### Meal Log Card
Layout spec: icon left, content center, macro bar right. Colors for each macro (protein/carbs/fat). Swipe-to-delete animation spec.

#### Streak Badge
Shape, size, gradient colors, glow effect spec, animation on milestone (pulse + scale)

#### Bottom Navigation Bar
Height, icon size, active indicator style, transition animation

#### AI Suggestion Card
Gradient border spec, glow animation, typing indicator for AI response

#### Progress Ring
Size, stroke width, gradient colors, animation (draw-in on mount)

### 6. Motion & Animation Principles
- Page transitions: type + duration + easing
- Card entrance: staggered fade + slide up, duration, delay between items
- Button feedback: scale on press, duration
- Loading states: skeleton shimmer spec (gradient + animation)
- Success animations: confetti trigger on streak milestone

### 7. Screen Layout Specs
For each screen, define the exact layout:
- Onboarding (3 steps)
- Home Dashboard
- Meal Log Screen
- AI Suggestions Screen
- Insights/Analytics Screen
- Profile/Settings Screen

### 8. Dark Mode
This app is dark-first. Define the dark mode token overrides for every color above.

### 9. Iconography
Icon library to use, size standards (16/20/24px), color rules for icons.