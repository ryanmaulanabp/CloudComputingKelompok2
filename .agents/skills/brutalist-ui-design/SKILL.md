---
name: brutalist-ui-design
description: >-
  Guides the creation and auditing of intentional Neo-Brutalist and Swiss-Industrial
  web interfaces in React and Tailwind CSS, eliminating generic "AI slop" SaaS patterns.
  Use when designing, refactoring, or reviewing UI components, layouts, typography,
  or CSS tokens in a Brutalism visual style.
---

# Brutalist UI Design & Anti-AI-Slop Skill

Use this skill whenever building or refactoring frontend interfaces in an authentic
**Industrial / Neo-Brutalist** style so layouts feel raw, structural, tactile, and
deliberately engineered rather than generic rounded-card SaaS templates.

## Core Visual Laws

1. **Zero Softness (`0px` Border Radius):**
   - Never use `rounded-md`, `rounded-lg`, `rounded-xl`, `rounded-2xl`, or `rounded-full`
     on layout containers, buttons, cards, badges, inputs, modals, or progress tracks.
   - Everything uses sharp `0px` corners (`rounded-none` or unrounded CSS defaults).
2. **Exposed Structural Borders & Hard Offset Shadows:**
   - Replace faint hairline borders (`border-slate-200`) and blurred drop shadows
     (`shadow-xs`, `shadow-sm`, `shadow-lg`, `shadow-xl`, `backdrop-blur`) with solid
     high-contrast ink borders (`border-2 border-[#0B0B0C]`, `border-[3px]`) and hard
     unblurred offset shadows (`box-shadow: 4px 4px 0px #0B0B0C`).
   - Interactive controls must feel mechanical: on hover/active, shift `translate(2px, 2px)`
     with shadow reduced to `2px 2px 0px`, and press flush on `:active` (`translate(4px, 4px)` + `box-shadow: none`).
3. **Typography with Heavy Contrast:**
   - Pair an assertive geometric/grotesque display font (`Space Grotesk` 700/800) for
     headings and primary CTAs with a crisp monospace font (`JetBrains Mono` / `IBM Plex Mono`)
     for index tags (`[01]`), hardware codes, stock counts, table headers, and metadata.
   - Use uppercase + tight tracking for structural headers and explicit section indices
     (`01 // KATALOG`, `02 // TRANSAKSI`).
4. **Raw Drafting Surface & Signal Ink Palette:**
   - Avoid sterile `bg-slate-50` + white card + pastel indigo/emerald SaaS slop.
   - Use raw warm drafting paper (`#F4F1EA`) with subtle exposed grid lines, pure carbon ink
     (`#0B0B0C`), and high-contrast workshop signal colors (`#FFE500` Signal Yellow,
     `#B8FF00` Acid Lime, `#FF4D00` Safety Orange, `#00D1FF` Blueprint Cyan, `#FF2E63` Alert Red).
   - Keep text contrast strictly readable: always pair `#0B0B0C` ink on bright signal fills,
     never light grey on yellow or white on acid lime.
5. **Modern Web Platform Polish (from `modern-web-guidance`):**
   - Use `text-wrap: balance` on display headings, custom `scrollbar-color` matching the
     ink/paper palette, `:user-invalid` styling on form controls so errors appear only
     after user interaction, and native focus-visible outlines (`outline: 3px solid #FF4D00`).

## Anti-AI-Slop Audit Checklist

Before declaring any Brutalist UI complete, read [brutalism-tokens.md](./references/brutalism-tokens.md)
and run these checks on `frontend/src/`:

1. Search for forbidden AI-slop classes:
   - `rounded-(sm|md|lg|xl|2xl|full)` -> must be `0` matches (except intentional 0px/square overrides).
   - `shadow-(xs|sm|md|lg|xl)` or `backdrop-blur` -> must be `0` matches.
   - `bg-slate-50`, `border-slate-200`, `text-slate-500` -> replace with explicit Brutalist ink/paper tokens.
2. Verify production build (`npm run build`) completes with zero errors.
3. Verify keyboard focus visibility, form validation contrast, and mobile drawer responsiveness.
