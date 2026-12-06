# Pastel Light Theme: Style Guide (paste this to Claude)

**Instructions for Claude:** Restyle my existing Learning Journal app (Next.js + Tailwind + shadcn-style CSS variables) in this colorful pastel light mode. **Do NOT rewrite logic, components, or structure.** Only change:
1. the CSS variables in my global CSS file,
2. font loading (next/font or a <link> tag),
3. Tailwind class names for colors, radius, fonts and sizes where needed.
Make light mode the default. Remove or ignore dark mode.

---

## 1. Fonts
- **Headings / logo:** `Fredoka` (weights 500, 600, 700)
- **Body / UI:** `Nunito` (weights 400, 600, 700)

Next.js:
```ts
import { Fredoka, Nunito } from "next/font/google";
const display = Fredoka({ subsets: ["latin"], weight: ["500","600","700"], variable: "--font-display" });
const sans = Nunito({ subsets: ["latin"], weight: ["400","600","700"], variable: "--font-sans" });
// <html className={`${display.variable} ${sans.variable}`}>
```
CSS: `body { font-family: var(--font-sans); }  h1,h2,h3 { font-family: var(--font-display); }`

## 2. Font sizes
| Element | Tailwind | Size / weight |
|---|---|---|
| Hero title | `text-5xl md:text-6xl font-bold leading-tight` | 48 to 60px, 700 |
| Hero subtitle | `text-lg text-muted-foreground` | 18px |
| Section title ("Recent entries") | `text-2xl font-semibold` | 24px, 600 |
| Feature card title | `text-xl font-semibold` | 20px |
| Entry question | `text-lg font-semibold` | 18px |
| Body / answers | `text-base` | 16px |
| Nav, buttons | `text-sm font-semibold` | 14px |
| Tags | `text-xs font-semibold` | 12px |
| Logo text | `text-xl font-semibold` (Fredoka) | 20px |

## 3. Color tokens (put these in :root of globals.css)
```css
:root {
  --radius: 1.25rem;
  --background: oklch(0.985 0.012 85);        /* #FDFAF3 warm cream */
  --foreground: oklch(0.28 0.04 280);         /* #2F2A44 soft ink */
  --card: oklch(1 0 0);                       /* #FFFFFF */
  --card-foreground: oklch(0.28 0.04 280);
  --popover: oklch(1 0 0);
  --popover-foreground: oklch(0.28 0.04 280);
  --primary: oklch(0.62 0.15 350);            /* #D45A92 berry pink */
  --primary-foreground: oklch(0.99 0.01 350); /* #FFF8FB */
  --secondary: oklch(0.93 0.05 200);          /* #CDEDF3 sky */
  --secondary-foreground: oklch(0.32 0.06 220);
  --muted: oklch(0.96 0.015 85);              /* #F5F1E8 */
  --muted-foreground: oklch(0.5 0.03 280);    /* #6B6680 */
  --accent: oklch(0.94 0.05 140);             /* #DDF2D8 */
  --accent-foreground: oklch(0.32 0.06 150);
  --destructive: oklch(0.62 0.2 25);
  --border: oklch(0.91 0.025 330);            /* #EEDCE6 pink-grey */
  --input: oklch(0.91 0.025 330);
  --ring: oklch(0.75 0.12 350);

  /* pastel accents for cards and tags */
  --pastel-pink:  oklch(0.92 0.06 350);  /* #F9D9E6 */
  --pastel-blue:  oklch(0.92 0.06 230);  /* #D3E6FA */
  --pastel-mint:  oklch(0.93 0.07 160);  /* #CFF2E0 */
  --pastel-lemon: oklch(0.95 0.08 95);   /* #F8F0BE */
  --pastel-lilac: oklch(0.92 0.06 300);  /* #E8DBF7 */
  --pastel-peach: oklch(0.92 0.07 50);   /* #FCDCC8 */

  --gradient-hero: linear-gradient(120deg, oklch(0.62 0.15 350), oklch(0.65 0.13 300), oklch(0.62 0.12 230));
  --gradient-page:
    radial-gradient(circle at 10% 0%, oklch(0.94 0.06 350 / .7), transparent 40%),
    radial-gradient(circle at 90% 10%, oklch(0.94 0.06 220 / .7), transparent 40%),
    radial-gradient(circle at 50% 100%, oklch(0.95 0.07 150 / .6), transparent 50%);
  --shadow-soft: 0 12px 30px -14px oklch(0.6 0.12 330 / .35);
}
body { background-color: var(--background); background-image: var(--gradient-page); background-attachment: fixed; }
.text-gradient-hero { background-image: var(--gradient-hero); -webkit-background-clip: text; background-clip: text; color: transparent; }
.shadow-soft { box-shadow: var(--shadow-soft); }
```
Tailwind v4: register `--color-pastel-pink: var(--pastel-pink);` (and the others) inside `@theme inline`.
Tailwind v3: add `pastel: { pink: "var(--pastel-pink)", ... }` under `theme.extend.colors`.

## 4. Where each color goes
- **Header:** sticky, `bg-background/70 backdrop-blur border-b border-border`. Logo icon sits in a `bg-pastel-pink text-primary rounded-xl` square.
- **Nav links:** `rounded-full`, muted text. On hover: "Entries" gets `bg-pastel-blue`, "Revise" gets `bg-pastel-mint`.
- **"Add" / primary buttons:** `bg-primary text-primary-foreground rounded-full shadow-soft`.
- **"Start revising" / secondary button:** `bg-secondary text-secondary-foreground rounded-full`.
- **Hero line 2 ("Remember it for good."):** `.text-gradient-hero`.
- **Feature cards (Capture / Find / Revise):** no border, `rounded-3xl p-6`, backgrounds `bg-pastel-pink`, `bg-pastel-blue`, `bg-pastel-mint`. Icon goes in a white `bg-card/80 rounded-2xl` square. Add hover lift with `hover:-translate-y-1 transition-transform`.
- **Entry cards:** `bg-card rounded-3xl border border-border shadow-soft p-6`.
- **Tags:** `rounded-full px-3 py-0.5`. Rotate through lilac, lemon, peach, mint and blue (pick one per tag name).
- **Inputs:** `rounded-2xl bg-muted border-input focus:ring-2 focus:ring-ring`.
- **Flashcard:** `bg-pastel-lilac` for the question, `bg-pastel-mint` once the answer is shown.

## 5. Shape and feel
- Big rounded corners everywhere: buttons are pills, cards use `rounded-3xl`.
- Soft pink-tinted shadows, no harsh black.
- Never use pure black or white text on color. Use `--foreground` (soft ink).
