# 🍉 FRUIT SLICER — Arcade Edition
## Modules 5, 6 & 7: Visual Design, Responsive Mobile UX & User Testing Lab

A complete, high-performance, fully responsive and accessible browser-based arcade game developed using **HTML5 Canvas**, **CSS3**, and **Vanilla JavaScript**. This project demonstrates end-to-end implementation of **Module 5 (Visual Design & UI Design)**, **Module 6 (Responsive Design & Mobile UX)**, and **Module 7 (User Testing — Record and Analyze User Test Data)**.

---

## 📋 Table of Contents
1. [Overview & Architecture](#-overview--architecture)
2. [Module 5: Visual Design & UI Design](#-part-1-visual-design-principles)
3. [Module 6: Responsive Design & Mobile UX](#-module-6-responsive-design--mobile-ux)
4. [Module 7: User Testing (UX Lab Recorder & Analytics)](#-module-7-user-testing-ux-lab-recorder--analytics)
5. [Testing and Verification Checklist](#-testing-and-verification-checklist)
6. [How to Run the Application Locally](#-how-to-run-the-application-locally)
7. [Controls & Shortcut Reference](#-controls--shortcut-reference)

---

## 🌟 Overview & Architecture

Fruit Slicer is designed following modern frontend standards, clean separation of concerns, and zero third-party framework overhead:
- **No React, No Tailwind CSS, No Vite, No NPM Dependencies**: Built purely with native web technologies.
- **HTML5 Canvas API**: High-speed procedural vector rendering for 7 fruit varieties, rare golden dragon fruit, bombs, realistic dual-half sliced fruit physics, blade light trails, splatter pools, and particle fountains.
- **Web Audio API**: Real-time synthesizer generating multi-timbral blade swooshes, juicy fruit pops, explosion sub-bass, harmonic combo fanfare chords, and upbeat tropical arcade BGM.
- **Local Persistence**: `localStorage` handles high-score records, top 8 leaderboard history, achievement badges, and user preferences (difficulty, visual theme, sound settings, high-contrast, text sizing, and reduced motion).

---

## 🎨 Part 1: Visual Design Principles

### A. Color Theory & Semantic Palette
The application uses a purposeful arcade color system mapped through CSS Custom Properties (`:root`):
- **Primary Navy / Midnight Background** (`--bg-primary: #0a0e17`, `--bg-secondary: #131b2e`): Establishes depth and minimizes eye fatigue while making vibrant game objects pop.
- **Vibrant Orange** (`--color-orange: #ff9f43`): Primary call to action, interactive highlights, and high-energy touchpoints.
- **Reward Gold** (`--color-gold: #ffd32a`, `--color-accent: #feca57`): Points, high scores, golden fruit bonuses, and trophy indicators.
- **Success Mint / Green** (`--color-success: #10ac84`, `--color-mint: #2ed573`): Positive feedback, active switches, easy difficulty, and unlocked achievements.
- **Hazard Red / Coral** (`--color-danger: #ff4757`, `--color-coral: #ff6b81`): Bombs, lost lives, critical timer warnings (< 10s), and destructive data resets.
- **Interactive Cyan** (`--color-cyan: #00d2d3`): Katana blade trail, glowing button rings, and focus rings.
- **Crisp Text Light** (`--color-text: #ffffff`, `--color-text-dim: #94a3b8`): WCAG-compliant high-contrast reading text.

#### Switchable Color Themes
The interface includes 3 distinct aesthetic color themes selectable from the Settings menu:
1. 🌴 **Tropical Navy** (Default): Lush arcade atmosphere with deep indigos, neon greens, and tropical orange accents.
2. 🌅 **Sunset Dojo**: Warm purple-to-crimson gradients with golden amber, magenta, and coral accents.
3. ⚡ **Cyber Neon**: High-tech midnight teal with electric cyan, laser magenta, and hyper-bright highlights.

### B. Visual Hierarchy
The layout guides user attention along an intuitive visual path:
- **Start Menu**: The oversized, floating **FRUIT SLICER** logo immediately anchors the screen. The pulsing, high-contrast **PLAY GAME** button is the primary focal point, flanked by grouped secondary utilities (How to Play, Settings) and tertiary buttons (Ranks, Badges).
- **Gameplay HUD**: Clean three-column glass card layout at the top:
  - Left: **Score Display** with real-time scaling pop animations.
  - Center: **60-Second Countdown Timer** with alert pulsing under 10 seconds.
  - Right: **Lives Counter** with animated SVG heart icons.
  - *Non-Intrusive Layout*: Outer HUD wrapper uses `pointer-events: none` while child cards enable `pointer-events: auto`, ensuring player slice gestures across the canvas are never blocked.
- **Game Over Screen**: The final score is visually highlighted as the hero metric in gold, directly juxtaposed with the all-time best score. A 6-item statistic grid breaks down fruits sliced, golden fruits hit, bombs triggered, max combo, slicing accuracy percentage, and ninja skill tier.

### C. Typography System
- **Arcade Display Typeface**: `Luckiest Guy` (Google Fonts) for game titles, big numbers, and dynamic combo banners.
- **UI & Reading Typeface**: `Fredoka` and `Outfit` for buttons, instructions, descriptions, and labels.
- **Dynamic Text Scaling**: Supports three user-selectable text sizes (`small`, `medium`, `large`) via `--font-scale` CSS variable, allowing users to increase typography readability without breaking layouts.

### D. Balance and Spacing
- Structured using **CSS Flexbox** and **CSS Grid** layouts with standard 8px spacing increments (`--spacing-xs: 4px`, `--spacing-sm: 8px`, `--spacing-md: 16px`, `--spacing-lg: 24px`, `--spacing-xl: 32px`).
- Consistent padding and gap properties prevent cramped elements and maintain visual harmony across all viewport sizes.

### E. Contrast & High-Contrast Mode
- Default color pairings exceed WCAG 2.1 AA 4.5:1 contrast ratios.
- **Built-in High-Contrast Mode (`data-high-contrast="true"`)**:
  - Replaces soft gradients with deep solid black backgrounds (`#000000`).
  - Implements 100% stark contrast 2px solid white borders (`#ffffff`) and yellow highlights (`#ffeb3b`).
  - Removes backdrop blurs for crisp, razor-sharp edge visibility.
  - Ensures symbols, icons, and text labels accompany all color-coded indicators.

---

## 🛠️ Part 2: UI Design Principles

### A. Navigation & Flow
- Zero page reloads: single-page state machine transitions cleanly between `START`, `PLAYING`, `PAUSED`, and `GAMEOVER`.
- Predictable back-navigation: All modal dialogs (How to Play, Settings, Leaderboard, Achievements) include explicit **BACK** / **SAVE & CLOSE** buttons and support dismissal via the <kbd>Escape</kbd> key.

### B. Interaction States & Tactile Feedback
Every interactive element features 5 distinct, standardized visual states:
1. **Normal**: Elevated glassmorphism card with distinct drop shadow and crisp typography.
2. **Hover**: Smooth `translateY(-3px)` lift, enlarged drop shadow, glowing neon outline, and specular shimmer.
3. **Active (Pressed)**: Physical compression `translateY(2px) scale(0.98)` for immediate mechanical click feel.
4. **Focus-Visible**: High-visibility 3px solid cyan (`#00f0ff`) focus ring with a 3px offset for keyboard navigation.
5. **Disabled**: Muted 50% opacity, grayscale filter, and `cursor: not-allowed`.

### C. User Feedback & Micro-Interactions
- **Katana Blade Trail**: Real-time bezier curve trail rendered with dual inner white sharp blade and outer neon cyan glow.
- **Score Pop Animation**: Score text instantly pulses (`.hud-score-pop`) upon every successful fruit slice.
- **Combo Banners**: Dynamic floating banners announce combo multipliers (e.g., `COMBO x3!`, `AMAZING x4! 🔥`, `UNBELIEVABLE x5! 💥`) accompanied by ascending synthesizer arpeggios.
- **Low-Time Warning**: When timer reaches ≤ 10s, the timer card pulses red with an audible countdown tick.
- **Bomb Flash & Screen Shake**: Detonating a bomb produces a full-screen red warning flash, heart break animation, and camera shake.

### D. User Control & Error Prevention
- **Pause & Resume**: Players can pause gameplay at any time via the on-screen pause button or by pressing <kbd>Esc</kbd> / <kbd>P</kbd>.
- **Data Safety Confirmation**: Resetting local high scores triggers a dedicated **Protected Confirmation Dialog** (`#modal-confirm-reset`) requiring explicit two-step user verification before clearing `localStorage`.

### E. Comprehensive Settings Screen
Centralized settings modal allows players to customize:
- 🔊 **Sound Effects (SFX)**: Independent toggle switch.
- 🎵 **Background Music (BGM)**: Independent toggle switch.
- ⚔️ **Difficulty Selector**: Easy, Medium, or Hard.
- 🎨 **Visual Theme**: Tropical Navy, Sunset Dojo, or Cyber Neon.
- 👁️ **High-Contrast Mode**: On / Off toggle.
- 🏃 **Reduced Motion**: On / Off toggle.
- 🔤 **Text Size**: Small, Medium, or Large.
- ⚠️ **Data Reset**: Protected score reset dialog.

---

## 🧩 Part 3: Components and Patterns

The interface is built using 10 standardized, reusable UI component patterns:

| # | Component | CSS Class / ID | Description & Behavior |
| :- | :--- | :--- | :--- |
| **1** | **Primary Button** | `.btn-primary` | Dominant call-to-action (Play Game, Save & Close). Vibrant orange gradient, floating shadow, high-contrast bold typography. |
| **2** | **Secondary Button** | `.btn-secondary`, `.btn-half` | Supporting actions (How to Play, Settings, Resume, Restart). Translucent glass backdrop, border highlight, tactile hover. |
| **3** | **Score Card** | `.score-card`, `#hud-score` | Displays current in-game score with animated score-pop micro-interaction and trophy icon. |
| **4** | **Timer Display** | `.timer-card`, `#hud-timer` | 60-second countdown with clock icon. Automatically activates `.timer-warning` pulse below 10 seconds. |
| **5** | **Lives Counter** | `.lives-card`, `#hud-lives` | 3 animated SVG hearts that scale down and turn gray when lost, paired with `#lives-sr-text` for screen readers. |
| **6** | **Toggle Switch** | `.btn-toggle`, `.toggle-track` | Accessible switch with sliding pill thumb, active glowing state, and synchronized `aria-pressed="true|false"`. |
| **7** | **Modal Dialog** | `.modal-backdrop`, `.modal-card` | Centered glassmorphic overlays with header, body, close `×` button, and dismissal via <kbd>Escape</kbd>. |
| **8** | **Toast Notification**| `#achievement-toast` | Non-blocking slide-in alert displaying achievement unlock badge, name, and icon with automatic 3.2s dismissal. |
| **9** | **Difficulty Selector**| `.diff-btn`, `.setting-chip-btn`| Segmented radio-group controls with active states, pill indicators, and `aria-checked` attributes. |
| **10**| **Navigation / Footer**| `.menu-buttons`, `.menu-footer`| Structured button stacks with consistent 12px gaps and keyboard shortcut hints. |

---

## 📱 Part 4: Designing for Different Platforms

The application features a fully responsive layout engineered for three major platform categories:

### 1. Desktop (1366 × 768 and wider)
- Large interactive HTML5 canvas taking full advantage of widescreen displays.
- Full keyboard shortcuts: <kbd>Esc</kbd> / <kbd>P</kbd> for pause/resume, <kbd>Tab</kbd> for sequential navigation, and <kbd>Enter</kbd> / <kbd>Space</kbd> for button clicks.
- Precise mouse cursor tracking with glowing blade trail effects and interactive hover transforms.

### 2. Tablet (768 × 1024)
- Touch targets expanded to minimum 48px × 48px to meet Apple HIG and Google Material guidelines.
- Two-column button grid in modal dialogues for comfortable thumb reach in portrait orientation.
- High-performance touch gesture recognition with `touch-action: none` to prevent unintended browser scrolling.

### 3. Mobile (390 × 844 Portrait & Landscape)
- Compact, stacked HUD with optimized font sizing and slimmed padding.
- Full support for portrait and landscape orientation with dynamic canvas resize handling.
- Coordinate normalizer: Canvas coordinates are accurately derived via `getBoundingClientRect()` and scaled with `window.devicePixelRatio`, ensuring slicing hitboxes align perfectly with the player's finger on retina and high-DPI screens.

---

## ♿ Part 5: Accessibility (WCAG 2.1 AA Compliance)

### 1. Keyboard Navigation
- Logical tab order through all menus, buttons, and modals.
- Skip-to-content link (`.skip-link`) allows keyboard users to immediately jump into gameplay.
- <kbd>Escape</kbd> key closes open modals first, and toggles pause/resume during active gameplay.
- High-visibility focus indicators (`:focus-visible`) ensure focus location is never lost.

### 2. Screen Reader Support
- Dedicated live announcements region (`#sr-announcements`) with `aria-live="polite"` announces:
  - Game start and remaining time.
  - Fruit slice scores and combo bonuses.
  - Bomb strikes and lost lives.
  - Pause and resume events.
  - Game over outcomes and new high scores.
- Semantic HTML tags (`<main>`, `<header>`, `<section>`, `<nav>`, `<footer>`) with descriptive `aria-label`, `role="dialog"`, `role="alertdialog"`, and `role="radiogroup"` attributes.
- Lives counter includes dedicated accessible text (`#lives-sr-text`: *"3 of 3 lives remaining"*).

### 3. Visual Accessibility & Low Vision
- Adjustable font sizes (`data-text-size="small|medium|large"`) scaling the entire typography system.
- High-Contrast Mode (`data-high-contrast="true"`) for users requiring maximum edge definition.
- Color is never used as the sole indicator of game state: shapes, emojis, badges, and text labels accompany all scores, timer states, and difficulties.

### 4. Motion Sensitivity & Vestibular Disorders
- Dual reduced-motion support:
  - **OS-Level**: Automatically respects `@media (prefers-reduced-motion: reduce)`.
  - **In-App Toggle**: User can toggle Reduced Motion directly in the Settings menu (`data-reduced-motion="true"`).
- When enabled, rapid keyframe animations, pulsing logos, and full-screen camera shakes are deactivated.

### 5. Sound Accessibility (Deaf & Hard-of-Hearing)
- All audio cues have visual equivalents: floating score numbers, screen flash, low-time HUD red pulsing, combo banners, and achievement toasts.
- Independent mute toggles for Sound Effects (SFX) and Background Music (BGM).

---

## 📱 Module 6: Responsive Design & Mobile UX

### 1. Responsive Web Design (RWD) Foundations
- **Fluid Grids & Viewport Units**: Containers scale fluidly using `%`, `rem`, `100dvh`, Flexbox, and CSS Grid (`repeat(2, 1fr)` → `1fr`), ensuring zero horizontal overflow (`overflow-x: hidden`).
- **Fluid Responsive Typography**: Base body text uses `clamp(1rem, 0.96rem + 0.22vw, 1.1rem)` ensuring **≥ 16px** readability on mobile screens, alongside dynamic scaling (`--font-scale`).
- **DPR-Sharp Responsive Canvas**: `resize()` queries the game container bounds (`clientWidth × clientHeight`) multiplied by `window.devicePixelRatio`, ensuring crisp vector rendering on Retina/high-DPI screens.
- **Standardized CSS Breakpoints**:
  - **Mobile Portrait**: `@media (max-width: 480px)` — single-column vertical stack, slim HUD, thumb-zone action placement.
  - **Tablet**: `@media (min-width: 481px) and (max-width: 768px)` — two-column balanced grids, touch-friendly spacing.
  - **Desktop**: `@media (min-width: 1024px)` — expanded two-column horizontal menu & game-over dashboard.
  - **Mobile Landscape**: `@media (orientation: landscape) and (max-height: 500px)` — horizontal two-column modal layout & slim top HUD preventing vertical clipping.

### 2. Week 6 Built-In Feature: Interactive Responsive Layout Simulator
- Accessible from the collapsible **Layout Simulator Toolbar** (`#simulator-toolbar`) above the viewport stage (or via the Hamburger Drawer on mobile) without obstructing gameplay.
- **Presets**:
  - `Auto (Native)` — native full viewport sizing
  - `Desktop (1366 × 768)`
  - `Tablet Portrait (768 × 1024)` / `Tablet Landscape (1024 × 768)`
  - `Mobile Portrait (390 × 844)`
  - `Mobile Landscape (844 × 390)`
- Includes a live **🔄 Flip Orientation** toggle and **▲ Hide / 📱 Layout View** collapse pill.
- Automatic CSS scale fitting + scale-compensated pointer coordinate normalization keeps fruit hitboxes aligned 1:1 inside any simulated device frame.

### 3. Mobile Navigation Design
- **Bottom Navigation Bar (`#mobile-bottom-nav`)**: Anchored in the lower thumb zone on viewports `≤ 768px` (and simulated mobile/tablet modes), providing 1-tap access to **Home**, **Play**, **Ranks**, and **Settings**. Automatically hides during active slicing gameplay (`state-PLAYING`) so the arena stays completely unobstructed.
- **Compact Mobile Top Bar & Slide-In Hamburger Drawer (`#mobile-drawer`)**: Provides quick access to Rules, Ranks, Ninja Badges, Settings, and Layout Simulator toggle in ≤ 2 taps.
- **Tabbed Modal Organization**: **Settings** (`🎮 Audio & Diff`, `🎨 Theme & Text`, `♿ Access & Data`) and **How to Play** (`📜 Game Rules`, `🍉 Fruit Values`) use touch-friendly ARIA `tablist` tabs (`48px` height) to eliminate long vertical scrolling on phones.

### 4. Touch Interfaces, Ergonomics & Mobile UX
- **Touch Targets ≥ 48×48 px**: Every interactive button, icon button, close button, toggle switch, tab, difficulty chip, and nav item enforces `min-height: 48px; min-width: 48px;` (44px minimum on desktop simulator controls).
- **Spacing ≥ 8 px**: All adjacent interactive buttons maintain `gap: 8px` to `12px` to prevent accidental mis-taps.
- **Thumb-Zone Ergonomics**: Primary CTAs (`PLAY GAME`, `PLAY AGAIN`, `RESUME`) anchor cleanly in the lower comfort zone on mobile portrait screens; destructive score reset remains behind a 2-step confirmation dialog.
- **Multi-Touch Swipe & Scroll Prevention**: Explicit `touch-action: none` and `user-select: none` on `#game-canvas` prevent pull-to-refresh or accidental page scrolling; `activePointers` map tracks simultaneous multi-finger katana trails smoothly.
- **Haptic Feedback**: Safe `navigator.vibrate()` cues on fruit slices (`15ms`), golden fruits/combos, and bomb hits, controllable via Settings.
- **Safe-Area Insets**: Uses `viewport-fit=cover` and `env(safe-area-inset-*)` padding for notched phones.

---

## 🧪 Module 7: User Testing (UX Lab Recorder & Analytics)

A non-intrusive, collapsible **UX Lab / User Testing** mode built directly into the application so moderators can run usability studies with **3–5 participants (`P01`–`P05`)**, capture real-time telemetry, collect post-game Likert feedback, calculate usability metrics, and export report-ready tables.

### 1. Accessing UX Lab Mode (Hidden During Normal Play)
- Desktop Toolbar: Click **🧪 UX Lab** (`#btn-ux-lab-header`).
- Mobile / Tablet / Settings: Open **Settings → Access & Data → 🧪 OPEN LAB**, or **Hamburger Drawer → 🧪 UX Lab / User Testing**.
- Clicking **Minimize (`─`)** collapses the floating **Test Observer HUD** into a compact corner badge (`#ux-observer-pill`) so the game canvas remains unobstructed.

### 2. Automated Telemetry Across 6 Lab Tasks
For the active participant (`P01`–`P05`), `UXLabManager` automatically measures completion status (`YES` / `NO`), high-precision completion time (`seconds`), and error counts:
1. **T1 — Open & start game**: Auto-completes when clicking **Play Game**.
2. **T2 — Understand instructions**: Auto-completes upon opening **How to Play** or completing the first fruit slice.
3. **T3 — Play round & slice controls**: Auto-completes after slicing **5 fruits**.
4. **T4 — Avoid bombs / manage lives**: Tracks bomb hits as errors; completes upon surviving active play (`>= 10` fruits & `> 0` lives) or finishing the round with lives remaining.
5. **T5 — Reach challenge score**: Auto-completes upon reaching **100+ points**.
6. **T6 — Restart or Main Menu**: Auto-completes upon triggering **Restart**, **Play Again**, or **Main Menu**.
- **Error Sources Recorded**: Accidental bomb hits (`T4`), missed unsliced fruits (`T3`/`T4`), menu mis-clicks outside interactive UI targets, plus a manual **`+1 Err`** moderator flag button for hesitation/confusion.

### 3. Post-Game User Feedback Questionnaire (`#modal-ux-feedback`)
- Features the exact **8-item Likert scale** (`1 = Strongly Disagree` to `5 = Strongly Agree`):
  1. The game instructions were easy to understand.
  2. The game interface was visually attractive.
  3. The buttons and controls were easy to use.
  4. Navigation between screens was simple.
  5. The game was easy to learn.
  6. The game provided appropriate feedback.
  7. The difficulty level was appropriate.
  8. I enjoyed playing the game.
- Includes the **3 open-ended qualitative questions** (difficulties experienced, most-liked feature, suggested improvements).

### 4. Live Metrics Formulas & Visual Canvas Charts (`#modal-ux-dashboard`)
- **Task Completion Rate (%)** = `(Tasks Completed / Total Tasks) × 100`
- **Average Task Completion Time (sec)** = `Total Completion Time / Number of Users` *(also reports mean per-task completion time)*
- **Error Frequency** = Total & per-task error counts across participants
- **User Satisfaction Score (%)** = `(Total Rating / Maximum Possible Rating) × 100` *(plus SUS-equivalent `0–100` score)*
- **Visual Charts** (DPR-scaled HTML5 Canvas):
  - **Chart 1 (`#ux-chart-tasks`)**: Grouped dual bar chart displaying Average Completion Time (sec) and Error Frequency per task (`T1`–`T6`).
  - **Chart 2 (`#ux-chart-satisfaction`)**: Color-coded bar chart across Likert criteria (`Q1`–`Q8`).
- Includes **📥 Load Sample 4-User Dataset**, **📋 Export CSV / Report Summary** (clipboard + downloadable `.csv` + copyable preview), and persistent `localStorage` storage (`fruit_slicer_ux_lab_sessions`).

---

## 🧪 Testing and Verification Checklist

| Test Item | Target / Feature | Expected Result | Status |
| :--- | :--- | :--- | :--- |
| **T1: Responsive Breakpoints** | 1366×768, 768×1024, 1024×768, 390×844, 360×640, 844×390 | Fluid adaptation (Multi-col Desktop → 2-col Tablet → 1-col Mobile), zero overflow | ✅ PASS |
| **T2: Layout Simulator** | Auto, Desktop, Tablet, Mobile Portrait/Landscape + Flip | Accurate bezel resizing, CSS scale fitting, live canvas resize & orientation flip | ✅ PASS |
| **T3: Touch Targets & Gaps** | All buttons, icons, tabs, nav items, chips | Computed size ≥ 44×44 px (48×48 px primary/HUD/modal), spacing ≥ 8 px | ✅ PASS |
| **T4: Mobile Navigation** | Bottom Nav Bar, Hamburger Drawer, Modal Tabs | Smooth 1–2 tap navigation; hides automatically during slicing gameplay | ✅ PASS |
| **T5: Touch & Coordinate Map** | `pointerdown`/`move`/`up` + multi-touch inside DPR & Simulator | 1:1 slice trail alignment, `touch-action: none`, no scroll/zoom triggers | ✅ PASS |
| **T6: Haptics & Orientation** | Portrait ↔ Landscape mid-game + Vibration API | Seamless canvas rescale without losing state; safe vibration cues | ✅ PASS |
| **T7: Module 5 Regression** | Themes, High Contrast, Reduced Motion, Text Size, Audio, Storage | All Module 5 UI, accessibility, and localStorage features verified intact | ✅ PASS |

---

## 🚀 How to Run the Application Locally

### Method 1: Direct File Launch (No Server Required)
1. Open Windows File Explorer and navigate to:
   ```
   C:\Users\POLLA VISHNU VARDHAN\OneDrive\Desktop\Fruit-Slice-Game
   ```
2. Double-click **`index.html`** to launch in Google Chrome, Microsoft Edge, Mozilla Firefox, or Brave.

### Method 2: Local HTTP Server (Recommended for Best Audio Support)
1. Open PowerShell or Command Prompt in the project folder:
   ```powershell
   cd "C:\Users\POLLA VISHNU VARDHAN\OneDrive\Desktop\Fruit-Slice-Game"
   ```
2. Start a lightweight HTTP server:
   ```powershell
   python -m http.server 8000
   ```
3. Open your browser and navigate to:
   👉 **[http://localhost:8000](http://localhost:8000)**

---

## 🎮 Controls & Shortcut Reference

| Action | Desktop (Mouse) | Mobile / Tablet (Touch) | Keyboard |
| :--- | :--- | :--- | :--- |
| **Slice Fruits** | Click and Drag | Swipe across screen | — |
| **Pause / Resume Game** | Click HUD Pause button | Tap HUD Pause button | <kbd>Esc</kbd> or <kbd>P</kbd> |
| **Close Open Modal** | Click Close (×) button | Tap Close button | <kbd>Esc</kbd> |
| **Quick Audio Mute** | Click HUD Sound Icon | Tap HUD Sound Icon | — |
| **Menu Navigation** | Click button | Tap button | <kbd>Tab</kbd> + <kbd>Enter</kbd> |
| **Skip to Main Game** | — | — | <kbd>Tab</kbd> on load + <kbd>Enter</kbd> |
