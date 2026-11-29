---
name: neo-brutalist-ui-craft
description: >-
  Craft sharp, high-contrast Neo-Brutalist Industrial Lab web interfaces in React and Tailwind CSS while eliminating generic AI-slop UI patterns. Use when designing, refactoring, or auditing dashboard layouts, hardware catalogs, CRUD tables, modals, or design tokens for LabGear and similar technical web apps.
---

# Neo-Brutalist Industrial Lab UI Craft

Use this skill whenever building or refactoring frontend screens so the resulting interface feels intentionally engineered—like a real hardware lab manifest, calibration bench, and industrial specification sheet—rather than a generic AI-generated SaaS template.

## Core Design Principles

1. **Structural Honesty (Exposed Grid & Sharp Geometry)**
   - Use `0px` corner radii across cards, inputs, tables, badges, and modals.
   - Expose structure explicitly with `2px` (`border-2`) and `3px` (`border-[3px]`) solid `#111111` borders.
   - Replace blurred SaaS shadows with crisp zero-blur offset ink shadows (`4px 4px 0 #111111` for interactive controls/cards, `8px 8px 0 #111111` for dialogs).

2. **Tactile Mechanical Interaction**
   - Every clickable Brutalist button must behave like a physical switch:
     - Rest: `shadow-[4px_4px_0_#111111]`
     - Hover: `translate-x-[2px] translate-y-[2px] shadow-[2px_2px_0_#111111]`
     - Active: `translate-x-[4px] translate-y-[4px] shadow-none`
   - Wrap motion rules cleanly and respect `@media (prefers-reduced-motion: reduce)`.

3. **Typography Hierarchy & Tabular Precision**
   - **Display / Headers:** `Space Grotesk` (`700`–`800`), crisp tracking, uppercase stamp labels (`11px`–`12px`, `tracking-[0.12em]`).
   - **Technical Data:** `JetBrains Mono` with `font-variant-numeric: tabular-nums` for inventory codes, NIM/NIP, stock fractions (`8 / 10`), and status timestamps.

4. **High-Voltage Lab Palette**
   - **Canvas:** `#F4F1EA` (Warm Lab Paper) with subtle optional architectural dot/grid line texture (`1px` at low opacity, never noisy).
   - **Surface:** `#FFFFFF` or `#ECE8DE` (Concrete Panel).
   - **Ink:** `#111111` (borders, primary text, hard shadows).
   - **Accents (functional, not decorative):**
     - `#FF5500` Signal Orange — primary actions (`PINJAM ALAT`, `SIMPAN`).
     - `#FFE600` Volt Yellow — active navigation tab, low-stock warnings, highlight stamps.
     - `#B8FF65` Acid Mint — `TERSEDIA` / `RETURNED` confirmations.
     - `#FF2E00` Signal Red — `HABIS`, destructive actions, validation alerts.
     - `#0047FF` Industrial Cobalt — hardware codes, metadata tags, `ASISTEN LAB` role accents.

5. **Data Visualization Without Generic Bars**
   - Avoid thin `rounded-full` SaaS progress bars. Render stock availability as **discrete segmented unit blocks** (capped cleanly, e.g., up to 12–15 blocks, or proportional solid blocks with `2px` ink dividers) alongside bold `tabular-nums` ratios.

## Workflow Steps

1. **Audit Against Anti-Slop Checklist:** Read [references/anti-slop-checklist.md](./references/anti-slop-checklist.md) before editing components.
2. **Establish Global Tokens First:** Define CSS variables, utility classes (`.brutal-card`, `.brutal-btn`, `.brutal-input`, `.brutal-shadow`), fonts, and focus-visible rings in `index.css` before refactoring views.
3. **Refactor Navigation Shell Before Pages:** Replace generic left sidebars with the Command Masthead + Segmented Tab Strip so every view inherits the industrial frame.
4. **Upgrade Information Architecture Per View:**
   - Catalog cards → Hardware Spec-Sheet Cards (serial header strip, location stamp, discrete stock gauge, tactile CTA).
   - Tables → Exposed Matrix Ledgers with high-contrast header strips (`bg-[#111111] text-[#F4F1EA]`) and unmistakable status stamps.
   - Modals → Hard-framed Command Dialogs (`border-[3px] border-[#111111] shadow-[8px_8px_0_#111111]`) with accessible keyboard/backdrop dismissal.
5. **Verify Visually & Functionally:**
   - Run production build (`npm run build`).
   - Start dev/backend servers and inspect computed contrast, responsive breakpoints (`1280px` desktop and `390px` mobile), horizontal overflow, and full interactive flows in a real browser if available.
