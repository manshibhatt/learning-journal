# Step 7: Search and Tag Filters

## What we did

| File | Change |
|------|--------|
| `src/lib/entries.ts` | `getEntries({ q, tag })` now filters; new `getAllTags()` |
| `src/app/entries/page.tsx` | Search box, tag chips, result count, "Clear" button, "Nothing found" message |

## How it works

The filters live **in the URL**:

| URL | Shows |
|-----|-------|
| `/entries` | everything |
| `/entries?q=react` | entries with "react" in the question or answer (case doesn't matter) |
| `/entries?tag=nextjs` | entries tagged `nextjs` |
| `/entries?q=npx&tag=node` | both |

**Why the URL and not `useState`?**
- You can bookmark or share a search.
- The back button works.
- The **server** reads the URL and queries the database, so no client-side JavaScript filtering is needed.

## Key Next.js concepts

### 1. `searchParams`
```tsx
export default function EntriesPage({ searchParams }: PageProps<"/entries">) {
```
- Like `params`, it's a **Promise** and it's **request data**, so we read it inside `<Suspense>`.
- (Things that need Suspense so far: `params`, `searchParams`, `usePathname()`, database calls.)

### 2. `<Form>` from `next/form`
```tsx
import Form from "next/form";
<Form action="/entries">
  <Input name="q" />
</Form>
```
- A normal HTML GET form: submitting goes to `/entries?q=what-you-typed`.
- `next/form` makes it navigate **without a full page reload**, like `<Link>`.
- It works even before JavaScript loads.
- A hidden input keeps the selected tag when you search.

### 3. Tag chips are just `<Link>`s
Each tag links to `/entries?tag=...`. Clicking the active tag links back without it, which removes the filter.

### 4. `Promise.all`: run queries at the same time
```ts
const [entries, tags] = await Promise.all([getEntries({ q, tag }), getAllTags()]);
```
Both database queries run **in parallel** instead of one after the other, so the page is faster.

## TypeScript in this step

### 1. Optional object parameter with a default
```ts
export function getEntries({ q, tag }: EntryFilters = {}) { ... }
```
`getEntries()` and `getEntries({ q: "react" })` both work.

### 2. Narrowing with `Array.isArray`
```ts
function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}
```
A search param can be one string, several (`?tag=a&tag=b` → array) or missing.
After `Array.isArray(value)`, TypeScript knows which one it is.

### 3. `Record<K, V>`
```ts
Promise<Record<string, string | string[] | undefined>>
```
`Record<string, X>` = "an object whose keys are strings and whose values are X".

### 4. Generated library types
```ts
const where: Prisma.EntryWhereInput = {};
where.tags = { has: tag };
```
Prisma made this type from our schema. A wrong field name is a **compile error**, not a runtime bug.

### 5. Destructuring an array
```ts
const [entries, tags] = await Promise.all([...]);
```
TypeScript knows `entries` is `Entry[]` and `tags` is `string[]`.

## Interview questions

**Q: Where do you keep search and filter state, and why?**
A: In the URL search params. It's shareable, works with the back button, and the server can read it to fetch only matching data.

**Q: What does `next/form` add over a normal `<form>`?**
A: Client-side navigation for GET forms (no full reload), plus prefetching. It still works without JavaScript.

**Q: Why `Promise.all`?**
A: The two queries don't depend on each other, so running them in parallel cuts the waiting time.

## Revise it yourself

1. Search "SERVER" in capitals. Why does it still find entries? (Hint: `mode: "insensitive"`.)
2. Click a tag, then search. Check the URL: is the tag still there? Which line keeps it?
3. Add an entry with a brand-new tag. Does a new chip appear on `/entries`?
4. Rewrite the `Promise.all` line as two separate `await`s. Does it still work? Why is the original faster?
