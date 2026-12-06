# Step 6: Edit and Delete Entries

## What we did

| File | Change |
|------|--------|
| `src/app/entries/actions.ts` | Added `updateEntry` and `deleteEntry`. Moved form checking into a shared `parseEntryForm` |
| `src/components/entry-form.tsx` | Now reusable: takes `action`, `defaultValues`, `submitLabel` props |
| `src/app/entries/[id]/edit/page.tsx` | NEW route: `/entries/<id>/edit` |
| `src/components/delete-entry-button.tsx` | NEW: Delete button with a confirm popup |
| `src/app/entries/[id]/page.tsx` | Added Edit + Delete buttons; tags are now links |

## Key Next.js / React concepts

### 1. One form for add AND edit
```tsx
<EntryForm action={createEntry} />                                   // add
<EntryForm action={updateThisEntry} defaultValues={entry} submitLabel="Save changes" />  // edit
```
`defaultValue` (not `value`) pre-fills an input but still lets the user type.

### 2. Passing the id to a Server Action with `.bind`
The form always calls an action with `(state, formData)`. But `updateEntry` also needs the **id**:
```ts
async function updateEntry(id: string, prevState: FormState, formData: FormData) { ... }

const updateThisEntry = updateEntry.bind(null, entry.id);  // id is now filled in
<EntryForm action={updateThisEntry} />                     // form calls it with (state, formData)
```
`.bind(null, x)` = "make a copy of this function with the first argument already set".
(Safer than a hidden `<input name="id">`, which the user could change in DevTools.)

### 3. Calling a Server Action from a button (not a form)
```tsx
const [isPending, startTransition] = useTransition();
startTransition(() => deleteEntry(id));
```
A Server Action can be called like a normal function. `useTransition` gives us `isPending`
so the button can say "Deleting...".

### 4. Nested dynamic route
`app/entries/[id]/edit/page.tsx` → `/entries/abc123/edit`. It gets the same `params.id` as its parent.

## The error we hit

```
error TS2344: Type '"/entries/[id]/edit"' does not satisfy the constraint 'AppRoutes'.
```
**Why:** `PageProps<"/entries/[id]/edit">` uses a list of routes that Next.js **generates**.
The new route wasn't in the list yet, because the list only updates when `npm run dev`/`build` runs.

**Fix:** `npx next typegen` (or just keep `npm run dev` running; it regenerates automatically).

## TypeScript in this step

### 1. Function types
```ts
type EntryAction = (state: FormState, formData: FormData) => Promise<FormState>;
```
Describes a function: which arguments it takes and what it returns.
Any action passed to `EntryForm` must match it.

### 2. `Pick<Type, keys>`: a utility type
```ts
defaultValues?: Pick<Entry, "question" | "answer" | "tags">;
```
"Take only these 3 fields from `Entry`." `"question" | "answer"` is a union of string literals.

### 3. Default prop values
```tsx
function EntryForm({ submitLabel = "Save entry" }: EntryFormProps)
```

### 4. Discriminated union
```ts
type ParseResult =
  | { ok: true;  data: {...} }
  | { ok: false; errors: {...} };

if (!result.ok) return { errors: result.errors }; // TS knows: errors exists here
result.data                                        // TS knows: data exists here
```
After checking `ok`, TypeScript **narrows** the type, so you can't use `data` by mistake when it failed.

### 5. `NonNullable<T>`
`FormState["errors"]` is `{...} | undefined` (because of `?`). `NonNullable<...>` removes the `undefined`.

### 6. `PageProps<"/route">`
A global helper from Next.js that types a page's `params` and `searchParams` based on the route.

## Interview questions

**Q: How do you pass extra arguments, like an id, to a Server Action?**
A: With `.bind(null, id)`. It creates a new function with the id pre-filled, and the form supplies the rest.

**Q: Can you call a Server Action without a form?**
A: Yes. Call it like a normal async function, usually inside `startTransition` so you get a pending state.

**Q: What is a discriminated union?**
A: A union of object types that share a field (like `ok: true | false`). Checking that field tells TypeScript which type you have.

## Revise it yourself

1. Edit an entry and change its tags. Does the detail page show the new tags?
2. Delete an entry. Where does it take you, and which line decides that?
3. In `actions.ts`, write `result.data` inside the `if (!result.ok)` block. What does TypeScript say?
4. Change "Delete this entry?" to your own text.
