# DESIGN.md — Car Lab 潔淨工房 (Industrial Automotive Precision)

> Visual language adapted from `VoltAgent/awesome-design-md` industrial automotive systems (Polestar / Porsche studio minimalism) fused with Car Lab 潔淨工房's real Wong Tai Sin yellow wash bay architecture. 100% original client branding and verified real workshop imagery.

## 1. Color Tokens
| Token | Hex | Role |
| :--- | :--- | :--- |
| `--bg-void` | `#0B0C0E` | Primary dark bay canvas (hero, interactive simulator, cinema showcase) |
| `--bg-surface` | `#14161A` | Elevated technical surfaces & dark panels |
| `--bg-paper` | `#F4F4F0` | Architectural light contrast band (service menu, quote builder, pricing) |
| `--ink-light` | `#F5F5F2` | Primary text on dark surfaces |
| `--ink-muted-dark` | `#9CA3AF` | Secondary technical copy on dark surfaces |
| `--ink-dark` | `#101214` | Primary text on light paper & yellow buttons (>11:1 contrast) |
| `--ink-muted-light` | `#525866` | Secondary copy on light paper |
| `--carlab-yellow` | `#F5C400` | Signature Car Lab wash-bay yellow — active highlights & primary CTA |
| `--border-dark` | `rgba(255, 255, 255, 0.11)` | Crisp 1px hairlines on dark bay |
| `--border-light` | `rgba(16, 18, 20, 0.12)` | Crisp 1px hairlines on light paper |

## 2. Typography
- **Display & Numerals:** `Space Grotesk` (weights 500, 600, 700) — tight tracking (`-0.03em`) for prices, specs (`10 MIN`, `360°`, `1.9M`), and English headers.
- **Traditional Chinese (HK):** `Noto Sans TC` (weights 400, 500, 700, 900) — clean, modern Hong Kong readability.
- **Rules:** Sentence-case UI labels, no generic all-caps eyebrow pills above every heading, no decorative `01/02/03` numbering outside the actual 5-step wash sequence.

## 3. Layout & Rhythm
- **Dark → Dark Interactive → Light Utility → Dark Gallery → Light Location** alternating contrast cadence.
- Max container width `1240px`, generous section breathing room (`clamp(4.5rem, 8vw, 7.5rem)`), sharp architectural radii (`2px`–`6px`, never bubbly SaaS pills on cards).
- Full mobile responsiveness (`375px` to `1440px+`) with touch-native canvas interaction.

## 4. Signature Interactive Moments
1. **Live HK Status Indicator:** Computes real-time Hong Kong (`Asia/Hong_Kong`) open/closing status from Car Lab's actual schedule.
2. **Interactive 360° Touchless Spray & Hydrophobic Canvas:** Pointer/touch drag simulator over Car Lab's real Porsche Taycan photo, washing away road grime to reveal mirror gloss with live completion percentage and hydrophobic beading test.
3. **5-Step Touchless Sequence Explorer:** Synchronized stage switcher showcasing real Car Lab bay photography.
4. **Live Quote Builder → Pre-Filled WhatsApp:** Real pricing engine with vehicle type, add-ons, glass coating, deep clean, and Car Club discount calculating instant HK$ totals and generating a ready-to-send WhatsApp message to `+852 5293 3862`.

## 5. Accessibility & Motion
- `prefers-reduced-motion: reduce` disables parallax and ambient particle effects while keeping interactive tools fully usable.
- Visible keyboard focus rings (`2px solid #F5C400`), minimum 4.5:1 text contrast across all dark/light/yellow combinations.
