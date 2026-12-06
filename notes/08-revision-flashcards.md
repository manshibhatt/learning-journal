# Step 8: Revision Mode (Flashcards)

## What we did

| File | Change |
|------|--------|
| `src/lib/entries.ts` | New `getFlashcards()`: only id, question, answer and tags, oldest first |
| `src/app/revise/page.tsx` | Server Component: loads the cards inside Suspense, shows an empty state if there are none |
| `src/components/flashcards.tsx` | NEW Client Component: show/hide answer, previous/next, shuffle, progress bar |

## How it works

1. The **page** (server) reads the cards from the database.
2. It passes them as a prop to **`<Flashcards cards={cards} />`** (client).
3. Everything after that (flipping, next, shuffle) happens **in the browser** with `useState`. No more server calls.

The oldest entries come first, because those are the easiest to forget.

## Key Next.js / React concepts

### 1. Server loads the data, Client handles the clicks
This is the most common App Router pattern:
```tsx
// Server Component
async function RevisionDeck() {
  const cards = await getFlashcards();   // database
  return <Flashcards cards={cards} />;   // pass to the client
}
```
```tsx
// Client Component
"use client";
export function Flashcards({ cards }) {
  const [index, setIndex] = useState(0); // browser state
}
```

### 2. Props from server to client must be serializable
Data crossing from a Server to a Client Component is turned into text and sent to the browser.
Plain objects, arrays, strings, numbers and dates are fine. **Functions and class instances are not**
(except Server Actions, which are special).
We also only `select` the fields we need, so less data is sent.

### 3. `useState` for UI state
| State | What it holds |
|-------|---------------|
| `deck` | the cards, in their current order |
| `index` | which card we're on |
| `showAnswer` | is the answer visible? |

Changing state re-renders the component with the new values.

### 4. Why we don't shuffle on page load
Client Components are rendered **twice**: once on the server (HTML) and again in the browser (hydration).
`Math.random()` would give a **different order** each time, so the HTML wouldn't match.
That's a **hydration mismatch** error. So we shuffle only when the user **clicks "Shuffle"**,
which happens in the browser only.

### 5. Never change state directly
```ts
const copy = [...deck];   // copy the array
// ...shuffle the copy...
setDeck(copy);            // give React a NEW array
```
If you changed `deck` itself, React might not notice and wouldn't re-render.

## TypeScript in this step

### 1. Reusing types with `Pick`
```ts
export type Flashcard = Pick<Entry, "id" | "question" | "answer" | "tags">;
```
If a field name changes in the database schema, this breaks at compile time. Good: you find out early.

### 2. Generic `useState<T>`
```ts
const [deck, setDeck] = useState<Flashcard[]>(cards);
```
`<Flashcard[]>` tells TypeScript what the state holds.
For simple values it guesses on its own: `useState(0)` → `number`, `useState(false)` → `boolean`.

### 3. Array types
`Flashcard[]` = "an array of Flashcard". (Same as `Array<Flashcard>`.)

### 4. Swapping with array destructuring
```ts
[copy[i], copy[j]] = [copy[j], copy[i]];
```

## Interview questions

**Q: How do you combine server data with client interactivity?**
A: Fetch in a Server Component and pass the data as props to a small Client Component that holds the state and handles events.

**Q: What causes a hydration mismatch, and how do you avoid it?**
A: When the browser's first render differs from the server HTML, for example because of `Math.random()`, `Date.now()` or `window`.
Avoid it by doing those things in event handlers or effects, not during render.

**Q: Why copy an array before changing it in React state?**
A: React compares the old and new values. If you change the same array, React can't tell it changed.

## Revise it yourself

1. Change the order to newest first (`"desc"`). Which file?
2. Add a "Skip to last card" button. What would `goTo(...)` get?
3. Move the shuffle into `useState(() => shuffled(cards))` and refresh the page. Do you see a hydration error in the console? Undo it.
4. TypeScript: remove `<Flashcard[]>` from `useState`. Does it still work? Why?
