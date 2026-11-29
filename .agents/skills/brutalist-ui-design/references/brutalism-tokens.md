# Brutalism Design Tokens Reference (LabGear Hardware Edition)

## Color System

| Role | Token / Hex | Usage |
| :--- | :--- | :--- |
| Canvas Paper | `#F4F1EA` | Global workspace background with subtle 24px technical drafting grid |
| Surface Card | `#FFFFFF` / `#FFFDF7` | Cards, table cells, modal bodies, form inputs |
| Ink Primary | `#0B0B0C` | All primary text, 2px/3px borders, hard offset shadows, dark header bars |
| Ink Muted | `#3F3F46` | Secondary metadata (never weak washed-out grey) |
| Signal Yellow | `#FFE500` | Active nav items, primary CTAs, highlight badges, row hover (`#FFF3A1`) |
| Acid Lime | `#B8FF00` | Available stock, `RETURNED` status, online system indicator |
| Safety Orange | `#FF5C00` | `BORROWED` status, low-stock warning, Asisten Lab role tag |
| Electric Cyan | `#38BDF8` / `#00D1FF` | `Mahasiswa` role tag, hardware spec tags |
| Alert Crimson | `#FF2E63` | Out-of-stock (`0`), destructive actions, validation errors |

## Brutalist CSS Utilities

```css
.brutal-card {
  border: 2px solid #0b0b0c;
  background-color: #ffffff;
  box-shadow: 4px 4px 0px #0b0b0c;
}

.brutal-btn {
  border: 2px solid #0b0b0c;
  box-shadow: 3px 3px 0px #0b0b0c;
  transition: transform 80ms linear, box-shadow 80ms linear, background-color 80ms linear;
}

.brutal-btn:hover:not(:disabled) {
  transform: translate(1px, 1px);
  box-shadow: 2px 2px 0px #0b0b0c;
}

.brutal-btn:active:not(:disabled) {
  transform: translate(3px, 3px);
  box-shadow: 0px 0px 0px #0b0b0c;
}
```
