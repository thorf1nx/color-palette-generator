# paintbox — Color Palette Generator

**paintbox** is a five-color palette generator built around the Frontend Mentor **Color palette generator** challenge using semantic HTML, classic CSS layout rules, and vanilla JavaScript. It generates balanced five-color palettes across five color modes, lets users lock colors and test them on a sample **Fellside** landing page in both light and dark modes, and provides one-click copying and URL sharing.

## Overview & Purpose

Designing color palettes is often trial-and-error: a palette might look fine as five swatches on a blank screen, yet fail when applied to real UI surfaces, buttons, cards, or text. **paintbox** helps explore color combinations quickly while keeping text readable across light and dark hues and adapting to desktop, tablet, and mobile viewports.

## Key Features

### Color Generation & Control
- **Five Palette Modes (loaded from `data.json`):**
  - **Random:** Generates five well-separated hues across the color wheel.
  - **Monochrome:** Builds a palette along a single hue across lightness bands.
  - **Analogous:** Uses neighboring hues around a base hue (`-40°`, `-20°`, `0°`, `+20°`, `+40°`).
  - **Complementary:** Combines a base hue with its opposite hue (`+180°`).
  - **Triadic:** Distributes hues evenly around the wheel (`0°`, `+120°`, `+240°`).
- **Color Locking:** Lock individual swatches so they stay unchanged during regeneration. When colors are locked in non-random modes, the first locked color steers the base hue; if all five colors are locked, a clear message prompts you to unlock one.
- **History (Undo / Redo):** Step backward and forward through generated palettes using the header buttons or keyboard shortcuts (`Ctrl+Z` / `Shift+Ctrl+Z` or `Cmd+Z` / `Shift+Cmd+Z`).
- **Keyboard & Screen Reader Support:** Press `Space` (outside focused form/button controls) to generate a new palette, navigate interactive elements with keyboard focus, and rely on live announcements for palette, mode, and copy updates.

### Copying & Sharing
- **Single Hex Copy:** Click any hex code to copy it to the clipboard with visual confirmation and toast feedback (or an error message if clipboard access fails).
- **Full Palette Export:** Copy all five colors at once as **CSS variables** (`--color-1` through `--color-5`), **hex codes**, or a **shareable link**.
- **URL State Persistence:** Keeps the active mode and five hex colors synced in the URL query string (`?mode=...&colors=...`) so refreshing or sharing the link restores the exact palette.

### Sample Page Preview (`Fellside`)
- **Palette & Preview Tabs:** Switch between the full-height swatch view and the **Preview** mode where swatches shrink into a compact top strip above a sample outdoor walking site (**Fellside**).
- **Automatic Role Assignment:** Assigns colors dynamically by luminance and chroma to **Page**, **Cards**, **Buttons**, **Footer**, and **Text**, with automatic contrast selection for surface text.
- **Dark Preview:** Toggle **Dark preview** inside the Preview tab to invert the light/dark surface and text roles and inspect how the palette holds up in a dark theme.

## How Color & Contrast Logic Works

- Each generated color uses HSL adjustments across five lightness bands (from lightest on the left/top to darkest on the right/bottom) and checks neighbor contrast so adjacent swatches do not look nearly identical.
- Swatch labels and hex codes automatically choose between `#1B1F24` and `#FFFFFF` based on relative luminance and contrast ratio so text stays legible across varying backgrounds.

## Project Structure

```text
color-palette-generator/
├── starter-code/
│   ├── assets/
│   │   ├── fonts/
│   │   └── images/
│   ├── data.json
│   ├── index.html
│   ├── style.css
│   └── app.js
├── README.md
└── preview.jpg
