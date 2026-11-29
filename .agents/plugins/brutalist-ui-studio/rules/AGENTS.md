# Neo-Brutalism Industrial Lab UI Rules

When creating or modifying files inside `frontend/`:

1. **Zero AI-Slop Aesthetics:**
   - NEVER use `rounded-xl`, `rounded-2xl`, `rounded-full` on containers, cards, inputs, or primary buttons (use `0px` sharp corners; reserve `rounded-full` strictly for tiny 8px live status indicator dots if needed).
   - NEVER use blurred drop shadows (`shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`). Use hard zero-blur offset ink shadows (`shadow-[4px_4px_0_#111111]`, `shadow-[6px_6px_0_#111111]`, `shadow-[8px_8px_0_#111111]`) and `2px–3px` solid `#111111` borders.
   - NEVER revert to the generic left-sidebar + white KPI card + `bg-blue-600` SaaS template. Preserve the **Brutalist Command Masthead + Segmented Tab Strip + Asymmetric Exposed-Grid** layout.

2. **High-Voltage Lab Color Discipline:**
   - Canvas: `#F4F1EA` (Warm Lab Paper); Card Surface: `#FFFFFF` or `#FAF8F3`; Ink Border & Primary Text: `#111111`.
   - Primary CTA: Signal Orange `#FF5500` (ink `#111111` or high-contrast `#FFFFFF` only where contrast passes WCAG AA, preferring `#111111` on `#FFE600`, `#B8FF65`, and `#FF5500` bold badges/CTAs).
   - Highlights & Active Tabs: Volt Yellow `#FFE600`.
   - Available / Returned Status: Acid Mint `#B8FF65`.
   - Out-of-Stock / Danger / Delete: Signal Red `#FF2E00`.
   - Technical IDs / Telemetry: Industrial Cobalt `#0047FF`.

3. **Typography & Data Precision:**
   - Display & Headings: `Space Grotesk` (bold uppercase / tight tracking) paired with `IBM Plex Sans` / `Space Grotesk` body and `JetBrains Mono` for serial codes (`EQ-ESP32`), loan codes (`LN-2026-001`), NIM/NIP, timestamps, and `tabular-nums` stock ratios.

4. **Tactile Mechanical Feedback:**
   - Interactive Brutalist buttons & cards should physically depress on hover/active (`hover:translate-x-[2px] hover:translate-y-[2px]` reducing shadow offset, `active:translate-x-[4px] active:translate-y-[4px]` flattening shadow to `0`), respecting `prefers-reduced-motion`.
