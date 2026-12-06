# Step 3: A Good-Looking UI (shadcn/ui, Dark Mode, Navbar)

> Note: dark mode was removed in Step 10. The app is light-mode only now.

## What we did

1. Installed **shadcn/ui** and added some components:
   ```bash
   npx shadcn@latest init -d --no-monorepo --pointer button card input textarea label badge
   ```
2. Installed **next-themes** for dark mode: `npm install next-themes`
3. Built real pages with **placeholder data** (`src/lib/sample-data.ts`):
   home page, entries list, entry detail, "add entry" form, revise page, 404 page.
4. Built a sticky navbar with an active-link highlight, an "Add" button and a dark-mode toggle.
5. The build **failed** because of `usePathname()`, and we fixed it with `<Suspense>` again (see below).

## New and changed files

```
components.json                 ← shadcn settings (where components go, style, icons)
src/
├── app/
│   ├── globals.css             ← shadcn added theme colours (light + .dark)
│   ├── layout.tsx              ← now wraps everything in <ThemeProvider>
│   ├── not-found.tsx           ← NEW: 404 page
│   ├── page.tsx                ← home: hero, features, recent entries
│   ├── entries/page.tsx        ← list of EntryCards
│   ├── entries/[id]/page.tsx   ← question + answer, skeleton fallback, notFound()
│   ├── entries/new/page.tsx    ← the form UI (saving comes in Step 5)
│   └── revise/page.tsx         ← placeholder
├── components/
│   ├── ui/                     ← shadcn components (button, card, input, ...)
│   ├── navbar.tsx              ← Server Component
│   ├── nav-links.tsx           ← Client Component (usePathname)
│   ├── theme-provider.tsx      ← Client Component (next-themes)
│   ├── theme-toggle.tsx        ← Client Component (onClick)
│   └── entry-card.tsx          ← one entry in a list
└── lib/
    ├── utils.ts                ← cn() helper for joining class names
    └── sample-data.ts          ← fake entries + Entry type (until Step 4)
```

## Key concepts

### 1. shadcn/ui is not a normal library
- Most UI libraries are installed into `node_modules` and you can't change their code.
- shadcn **copies the component source code into your project** (`src/components/ui/`).
  You own it and can edit it freely.
- Underneath, it uses **Base UI** (accessible, unstyled building blocks) plus Tailwind for the styling.
- Add more components any time: `npx shadcn@latest add dialog`

### 2. Theme colours are CSS variables
`globals.css` defines colours like `--background`, `--foreground`, `--muted` and `--primary`,
once for light (`:root`) and once for dark (`.dark`).
We then use classes like `bg-background` and `text-muted-foreground` instead of fixed colours like `text-zinc-500`.
**When the `dark` class goes on `<html>`, every colour switches automatically.**

### 3. Dark mode with next-themes
- `ThemeProvider` (in `layout.tsx`) puts `class="dark"` on `<html>` and remembers the choice in `localStorage`.
- `defaultTheme="system"` follows the user's operating system setting.
- `suppressHydrationWarning` on `<html>`: the theme is applied in the browser **before React loads**,
  so the server HTML and the browser HTML differ on purpose. This tells React it's expected (for `<html>` only).
- The toggle shows the sun or moon with **CSS** (`dark:hidden`), not JavaScript, so there's no flicker.

### 4. Keep Client Components small ("islands")
The Navbar is a **Server Component**. Only the parts that need the browser are Client Components:

| Component | Why it needs `"use client"` |
|-----------|-----------------------------|
| `NavLinks` | `usePathname()` hook |
| `ThemeToggle` | `onClick` + `useTheme()` hook |
| `ThemeProvider` | React context + `localStorage` |

A Server Component **can render** a Client Component (Navbar → NavLinks).
Less client code means less JavaScript sent to the browser.

### 5. Styling a Link like a Button
```tsx
<Link href="/entries/new" className={buttonVariants({ size: "sm" })}>Add</Link>
```
`buttonVariants()` returns the button's class names, so a link can **look** like a button
while still being a real link (good for accessibility and prefetching).

### 6. `notFound()` and `not-found.tsx`
In `entries/[id]/page.tsx`: `if (!entry) notFound();` stops rendering and shows `app/not-found.tsx`.
Note: because this happens **inside Suspense** (streamed), the HTTP status stays `200`.
The page still shows the 404 UI, and Next.js adds `<meta name="robots" content="noindex">` so search engines ignore it.

### 7. Loading skeletons
The Suspense fallback on the entry page is `<EntrySkeleton />`: grey pulsing blocks shaped like the real content.
That feels faster than plain "Loading..." text.

## The error we hit

```
Error: Route "/entries/[id]": Next.js encountered URL data `usePathname()`
in a Client Component outside of `<Suspense>`.
```

**The surprise:** `NavLinks` already had `"use client"`, yet it still broke the build.

**Why:** Client Components are **also rendered to HTML on the server** the first time
(so the page isn't blank before JavaScript loads). At build time there is no visitor,
so there is no URL, and `usePathname()` is **request data**, just like `params`.

| | Server Component | Client Component |
|---|---|---|
| Rendered to HTML on the server? | Yes | **Yes, the first time too** |
| Runs in the browser (state, clicks, hooks)? | No | Yes |

`"use client"` decides **where a component can be interactive**, not whether it's prerendered.

**Fix (`navbar.tsx`):**
```tsx
<Suspense fallback={<NavLinksFallback />}>
  <NavLinks />
</Suspense>
```
`NavLinksFallback` shows the **same links without a highlight**. The swap is invisible to the user.
In `nav-links.tsx`, both versions share one `LinkList` component and only `pathname` differs.

**The rule, again:** anything that needs request data
(`params`, `searchParams`, `usePathname()`, `useSearchParams()`, `cookies()`, uncached DB calls)
goes inside `<Suspense>`, wrapped as small as possible.

## Interview questions

**Q: Does `"use client"` mean the component only runs in the browser?**
A: No. Client Components are pre-rendered to HTML on the server too, then hydrated in the browser.
`"use client"` marks the boundary where JavaScript gets sent so the component can be interactive.

**Q: Can a Server Component render a Client Component? And the other way round?**
A: A Server Component can import and render a Client Component. A Client Component can't *import* a Server Component,
but it can receive one as `children` or as a prop.

**Q: How did you implement dark mode?**
A: With next-themes. It adds a `dark` class to `<html>`, and my Tailwind colours are CSS variables that change under `.dark`.
A small inline script sets the class before the page paints, so there's no flash of the wrong theme.

**Q: What is shadcn/ui and why did you use it?**
A: A set of accessible components whose source code is copied into my project, styled with Tailwind.
I get a professional look quickly and still fully control the code.

**Q: What is hydration?**
A: The browser receives server-rendered HTML, then React loads and attaches event handlers and state to that existing HTML.
A *hydration mismatch* happens when the browser's first render differs from the server HTML.

## Revise it yourself

1. Add a shadcn component: `npx shadcn@latest add separator`, then use `<Separator />` on the home page.
2. Change `--primary` in `globals.css` (in `:root`) to a colour such as `oklch(0.55 0.2 260)` and watch the buttons change.
3. Remove the `<Suspense>` around `<NavLinks />`, run `npm run build`, read the error, then put it back.
4. Visit `/entries/99`. Which file shows the page, and which line triggers it?
5. Explain why `ThemeToggle` is a Client Component but `Navbar` is not.
