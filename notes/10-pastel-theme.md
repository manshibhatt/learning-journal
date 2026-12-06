# Step 10: Pastel Light Theme (from pastel-style-guide.md)

## What we did
- Applied `pastel-style-guide.md`: **light mode only**, pastel colours, rounded shapes, new fonts.
- **Removed dark mode**: deleted `theme-provider.tsx` and `theme-toggle.tsx`, uninstalled `next-themes`.
  (This also got rid of the "script tag" console warning from Step 3.)
- No logic changed. Only CSS variables, fonts and class names.

## Where things changed

| File | Change |
|------|--------|
| `src/app/globals.css` | New colour values in `:root`, pastel colours, page gradient, `.text-gradient-hero`, `.shadow-soft`. The `.dark` block was removed |
| `src/app/layout.tsx` | Fonts: **Fredoka** (headings) and **Nunito** (text); no ThemeProvider |
| `src/components/ui/*` | Buttons are pills (`rounded-full`), cards `rounded-3xl` with a soft shadow, inputs `rounded-2xl` |
| `src/components/tag-badge.tsx` | NEW: each tag gets a pastel colour based on its name |
| Pages | Hero gradient text, coloured feature cards, lilac/mint flashcards |

## Key concepts

### 1. The theme lives in CSS variables
All colours are set once in `globals.css`:
```css
:root {
  --primary: oklch(0.62 0.15 350);   /* berry pink */
  --pastel-mint: oklch(0.93 0.07 160);
}
```
Components only use names like `bg-primary` or `bg-pastel-mint`. **Change the variable and the whole app changes.**

### 2. Adding your own Tailwind colours (Tailwind v4)
```css
@theme inline {
  --color-pastel-mint: var(--pastel-mint);
}
```
Anything named `--color-xyz` becomes usable as `bg-xyz`, `text-xyz`, `border-xyz`.

### 3. Fonts with `next/font`
```ts
const display = Fredoka({ variable: "--font-display", subsets: ["latin"], weight: ["500", "600", "700"] });
<html className={display.variable}>
```
- Fonts are downloaded at **build time** and served from our own site (fast, no layout jump).
- `variable` creates a CSS variable, and `globals.css` uses it for `h1, h2, h3`.

### 4. `oklch()` colours
`oklch(lightness chroma hue)`. Easy to make matching pastels: keep the lightness high (0.92–0.95),
keep the chroma low (0.06), and change only the hue.

## TypeScript in this step

### 1. `as const`
```ts
const TAG_COLORS = ["bg-pastel-lilac", "bg-pastel-lemon", ...] as const;
```
Without `as const`, the type is `string[]`. With it, it's a fixed read-only list of those **exact** strings.

### 2. `(typeof TAG_COLORS)[number]`
```ts
function tagColor(tag: string): (typeof TAG_COLORS)[number]
```
- `typeof TAG_COLORS` = the type of that array.
- `[number]` = "the type of any item in it", so `"bg-pastel-lilac" | "bg-pastel-lemon" | ...`.
The function can only return one of those 5 strings.

### 3. `for...of` over a string
```ts
for (const char of tag) sum += char.charCodeAt(0);
```

## Interview questions

**Q: How is theming done in your app?**
A: Design tokens as CSS variables in `:root`, mapped into Tailwind with `@theme`. Components use the token names, so changing the theme is a CSS-only change.

**Q: Why `next/font` instead of a Google Fonts `<link>`?**
A: It downloads fonts at build time and self-hosts them, so there's no request to Google at runtime and no layout shift when the font loads.

## Revise it yourself
1. Change `--primary` in `globals.css` to `oklch(0.6 0.15 250)` (blue). What changes?
2. Add a sixth tag colour (`bg-pastel-pink`) to `TAG_COLORS`. Do the tag colours shuffle? Why?
3. Make the hero title use `text-primary` instead of `.text-gradient-hero`.
