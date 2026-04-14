# Design System Documentation

## 1. Overview & Creative North Star: "The Biological Intelligence Interface"

This design system is engineered to move beyond the utility of a standard health app and into the realm of a high-performance instrument. Inspired by the precision of modern engineering tools, the creative north star is **"The Biological Intelligence Interface."** 

We are not just displaying data; we are visualizing the human engine. To achieve this, the system breaks away from "template-style" grids. We prioritize **intentional asymmetry**—where data density on one side is balanced by generous negative space on the other. We employ a "High-End Editorial" approach, using extreme typographic scales and overlapping glass layers to create a sense of depth that feels like a futuristic HUD (Heads-Up Display) rather than a flat mobile screen.

---

## 2. Colors & Surface Philosophy

The palette is rooted in the void of `background: #131318`, allowing the vibrant `primary: #43ed9e` (Emerald) to represent vitality and the `secondary: #d2bbff` (Purple) to represent AI-driven insights.

### The "No-Line" Rule
Standard UI relies on lines to separate content. This design system prohibits the use of 1px solid borders for sectioning. Structural boundaries must be defined through:
*   **Tonal Shifts:** Placing a `surface-container-low` element against the `surface` background.
*   **Negative Space:** Using the spacing scale to create mental boundaries without physical ones.

### Surface Hierarchy & Nesting
Treat the UI as a physical stack of semi-transparent materials. 
*   **Base:** `surface` (#131318).
*   **Layer 1:** `surface-container-low` for large content blocks.
*   **Layer 2 (The Insight Layer):** `surface-container-high` for interactive elements or nested data.
*   **Layer 3 (The Focus Layer):** `surface-container-highest` for active states or modals.

### The Glass & Gradient Rule
To achieve a "Liquid-Tech" feel, primary CTAs and hero data visualizations should use linear gradients transitioning from `primary` (#43ed9e) to `primary_container` (#00d084). Floating cards must utilize **Glassmorphism**:
*   **Fill:** `surface_variant` at 40-60% opacity.
*   **Blur:** 12px - 20px Backdrop Blur.
*   **Texture:** A subtle 0.5px "Ghost Border" (see Section 4).

---

## 3. Typography: Editorial Authority

We use **Inter** to bridge the gap between high-tech utility and premium editorial.

*   **Display (lg/md):** Use for "Hero Metrics" (e.g., total daily macros). Tracking should be set to -2% or -3% to create a "dense," powerful look.
*   **Headline (sm/md):** Used for section titles. These should often be paired with an asymmetrical layout—placed at the extreme top-left of a container to anchor the eye.
*   **Title (md/sm):** For card headings. Use `on_surface` for maximum readability.
*   **Body & Labels:** Use `on_surface_variant` (#bacbbd) for secondary information to create a natural hierarchy without changing font sizes.

**The "Mono" Accent:** For purely numerical data or AI timestamps, utilize a monospaced font (like Berkeley Mono) to reinforce the "Data-Driven" atmosphere.

---

## 4. Elevation & Depth: Tonal Layering

Traditional drop shadows are too "heavy" for this aesthetic. We achieve lift through light and transparency.

### The Layering Principle
Depth is achieved by "stacking" the surface-container tiers. A `surface-container-lowest` card sitting on a `surface-container-low` section creates a recessed, "carved-in" look, whereas the inverse creates a "lifted" look.

### Ambient Shadows
When an element must float (e.g., a FAB or a Tooltip), use an **Ambient Glow**:
*   **Color:** A 10% opacity version of the `primary` or `secondary` accent color.
*   **Blur:** 30px - 40px.
*   **Spread:** -5px.
This mimics the way a screen glows in the dark, rather than a physical shadow.

### The "Ghost Border"
Where containment is required for accessibility, use a **Ghost Border**.
*   **Token:** `outline_variant` (#3c4a40).
*   **Weight:** 0.5px to 1px.
*   **Opacity:** 15% - 25%.
*   **Effect:** This provides a sharp "razor edge" that catches the light without creating a "boxed-in" feeling.

---

## 5. Components

### Buttons
*   **Primary:** Gradient fill (`primary` to `primary_container`). 0.5px `primary_fixed` border. Text: `on_primary_fixed` (Bold).
*   **Secondary (Glass):** Backdrop blur, `surface_variant` at 20% opacity, 1px Ghost Border.
*   **Interactive State:** On hover/active, the button should "glow" by increasing the shadow spread of the accent color.

### Data Chips
*   **Design:** Forbid heavy backgrounds. Use a 0.5px `outline` with `body-sm` typography. 
*   **Selection:** When selected, the chip fills with `secondary_container` and the text shifts to `on_secondary_container`.

### Lists & Activity Feeds
*   **No Dividers:** Vertical white space is your only divider. 
*   **Alternating Tones:** Use a subtle shift between `surface` and `surface-container-low` to distinguish between list items.

### Input Fields
*   **Style:** Minimalist underline or "Glass Box." 
*   **Focus State:** The `ghost border` transitions from 20% opacity to 100% `primary` (#43ed9e) with a subtle 4px outer glow.

### The "Bio-Metric" Card
*   **Feature:** Use for health scores. It must feature a `surface-container-highest` background, a 20px backdrop blur, and an asymmetrical layout where the metric (Display-md) is tucked into the bottom-right corner, defying standard "top-left" logic.

---

## 6. Do’s and Don’ts

### Do:
*   **Embrace the Void:** Let the `background` (#131318) breathe. Large areas of empty dark space make the emerald accents feel more "powerful."
*   **Use Micro-Interactions:** Elements should "breath" (subtle scale pulses) when active.
*   **Layer with Intent:** Ensure that every glass card has a distinct blur level to indicate its height in the stack.

### Don't:
*   **Don't use 100% White:** Use `on_surface` (#e4e1e9). Pure white (#FFFFFF) is too harsh and breaks the premium dark-mode immersion.
*   **Don't use 90-degree corners:** Stick strictly to the **Roundedness Scale**. Use `xl` (0.75rem) for main cards and `md` (0.375rem) for nested elements to create a "nested radius" effect.
*   **Don't crowd the data:** If a screen feels busy, increase the font size of the primary metric and remove the labels of the secondary metrics. Trust the user's intelligence.