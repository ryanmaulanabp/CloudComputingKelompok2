# Anti-AI-Slop & Brutalist Audit Checklist

Verify every item below before considering any UI task complete:

- [ ] **No Generic Rounded SaaS Cards:** Zero `rounded-lg`, `rounded-xl`, `rounded-2xl`, `rounded-full` on containers, cards, buttons, inputs, or badges.
- [ ] **No Soft Blurred Shadows:** Zero `shadow-xs`, `shadow-sm`, `shadow-md`, `shadow-lg`, `shadow-xl`. Only zero-blur offset `#111111` ink shadows.
- [ ] **No Pastel Gradient / Generic Indigo-Slate Boilerplate:** Canvas is Warm Lab Paper (`#F4F1EA`) with functional High-Voltage Lab accents (`#FF5500`, `#FFE600`, `#B8FF65`, `#0047FF`, `#FF2E00`).
- [ ] **Distinctive Layout Architecture:** Command Masthead + Segmented Tab Strip + Asymmetric Exposed-Grid KPIs instead of the boilerplate SaaS left sidebar.
- [ ] **Hardware Spec-Sheet Representation:** Equipment items display serial tags, rack locations, condition stamps, and segmented discrete stock gauges.
- [ ] **Keyboard & Contrast Accessibility:** Every interactive control has a visible focus outline (`outline-2 outline-offset-2 outline-[#0047FF]` or `#111111`), and text contrast over `#FF5500`, `#FFE600`, `#B8FF65`, `#FFFFFF`, `#111111` is crisp and readable (`#111111` ink on bright accents; `#FFFFFF` on `#111111` / `#0047FF` / `#FF2E00` dark fills).
- [ ] **Responsive Integrity:** Tab strips, KPI strips, cards, modals, and data tables adapt cleanly on narrow (`390px`) viewports without broken layout or clipped buttons.
