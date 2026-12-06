# Step 2: Routes, Layout and App Router Basics

## What we did

1. Replaced the starter page and deleted the unused starter images in `public/`.
2. Created one folder per URL our app needs:

```
src/
├── app/
│   ├── layout.tsx            → wraps every page (now includes the Navbar)
│   ├── page.tsx              → /
│   ├── entries/
│   │   ├── page.tsx          → /entries          (list of all entries)
│   │   ├── new/
│   │   │   └── page.tsx      → /entries/new      (add form, Step 5)
│   │   └── [id]/
│   │       └── page.tsx      → /entries/1, /entries/2 ...  (one entry)
│   └── revise/
│       └── page.tsx          → /revise           (flashcards, Step 8)
└── components/
    └── navbar.tsx            → shared navbar (not a route)
```

3. Added a **Navbar** to the root layout, so it shows on every page.
4. Ran `npm run build`. It **failed** on `/entries/[id]`, and we fixed it with `<Suspense>` (details below).

## Key concepts

### 1. Folders = URLs
- A folder becomes a URL segment **only if it has a `page.tsx`**.
- `src/components/` is outside `app/`, so it never becomes a route. Put shared UI there.

### 2. Dynamic segments: `[id]`
A folder name in square brackets captures part of the URL:

| URL | `params` |
|-----|----------|
| `/entries/1` | `{ id: "1" }` |
| `/entries/abc` | `{ id: "abc" }` |

- Values are always **strings**.
- In this Next.js version, **`params` is a Promise**. You must `await` it in a Server Component,
  or use React's `use(params)` in a Client Component.

### 3. Static beats dynamic
`/entries/new` matches `entries/new/page.tsx`, **not** `entries/[id]` with `id = "new"`.
Next.js always tries the exact (static) folder name first.

### 4. Layouts persist
The Navbar lives in `layout.tsx`. When you move from `/entries` to `/revise`,
only the `page` part changes. The layout is **not** re-rendered or re-mounted.

### 5. `<Link>` instead of `<a>`
```tsx
import Link from "next/link";
<Link href="/entries">Entries</Link>
```
- It does **client-side navigation**: no full page reload.
- It **prefetches** linked pages in the background, so clicks feel instant.
- Use a plain `<a>` only for external sites.

### 6. Server Component by default
`navbar.tsx` has no `"use client"`, so it runs on the server and sends no component JavaScript to the browser.
`<Link>` still works in it. Link itself handles the interactive part.

## The error we hit (important!)

Running `npm run build` failed:

```
Error: Route "/entries/[id]": Next.js encountered uncached or runtime data during prerendering.
`params` ... accessed outside of <Suspense> prevents the route from being prerendered
```

**Code that caused it:**
```tsx
export default async function EntryPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;   // waits for the id → blocks the WHOLE page
  return <h1>Entry #{id}</h1>;
}
```

**Why:**
- At build time, Next.js **prerenders** pages (makes their HTML ahead of time).
- Our project has **Cache Components** on (`cacheComponents: true` in `next.config.ts`).
  In that mode, every page must be able to show something **instantly**.
- The `id` is only known when a user visits. Awaiting it at the top of the page means
  nothing can show until then, so Next.js treats it as an error.

**Fix: Suspense (stream the dynamic part)**
```tsx
import { Suspense } from "react";

export default function EntryPage({ params }: { params: Promise<{ id: string }> }) {
  // Not async, doesn't await. It just passes the promise down.
  return (
    <Suspense fallback={<p>Loading entry...</p>}>
      <EntryDetails params={params} />
    </Suspense>
  );
}

async function EntryDetails({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;   // only THIS part waits
  return <h1>Entry #{id}</h1>;
}
```

**How it works:**
1. Next.js prerenders the page outline and the **fallback** ("Loading entry...").
2. When a user visits, that HTML is sent immediately.
3. `EntryDetails` runs on the server and its HTML is **streamed** in, replacing the fallback.

The build output now shows the route as `◐ Partial Prerender`:
the outline is static, and the content is streamed.

**The other options Next.js offered (and why we didn't pick them):**
| Option | What it does | Why not |
|--------|--------------|---------|
| `"use cache"` | Caches data (DB, fetch) | Meant for data, not URL params |
| `export const instant = false` | Lets the page block until ready | Works, but slower; the user sees nothing while waiting |

**Rule to remember:** with Cache Components, *anything that waits for request data*
(`params`, `searchParams`, `cookies()`, uncached DB calls) goes **inside `<Suspense>`**,
as deep and small as possible.

## Build output symbols

```
○  (Static)            fully prerendered at build time
◐  (Partial Prerender) static outline + dynamic part streamed at request time
```

## Interview questions

**Q: How do you make a dynamic route in the App Router?**
A: Put the folder name in square brackets, like `app/entries/[id]/page.tsx`. The value arrives in `params`,
which is a Promise in recent versions, so you `await` it.

**Q: What is Suspense used for in Next.js?**
A: It shows a fallback UI while part of the page waits for data, then streams in the real content.
The rest of the page can render immediately instead of waiting for the slowest part.

**Q: What is Partial Prerendering?**
A: A page is split into a static shell (prerendered at build time, served instantly)
and dynamic holes (wrapped in Suspense, streamed in at request time).

**Q: Why use `<Link>` instead of `<a>`?**
A: Client-side navigation without a full reload, and automatic prefetching.

**Q: If both `entries/new` and `entries/[id]` exist, which handles `/entries/new`?**
A: `entries/new`. Static segments take priority over dynamic ones.

## Revise it yourself

1. Add a route `/about` with a short page. Which folder and file do you need?
2. Add a link to it in `src/components/navbar.tsx`.
3. In `entries/[id]/page.tsx`, move `await params` back into the page component and run `npm run build`.
   Read the error yourself, then undo the change.
4. Change the Suspense fallback text, run `npm run dev`, and open `/entries/1`. (It may flash by quickly.)
5. Explain in one sentence why `/entries/new` doesn't show "Entry #new".
