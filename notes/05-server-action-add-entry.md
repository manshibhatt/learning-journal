# Step 5: Saving Entries with a Server Action

## What we did

| File | What it does |
|------|--------------|
| `src/app/entries/actions.ts` | NEW: the Server Action `createEntry` (checks the input, saves, redirects) |
| `src/components/entry-form.tsx` | NEW: the form (Client Component) using `useActionState` |
| `src/app/entries/new/page.tsx` | Now just shows the card + `<EntryForm />` |

## What happens when you click "Save entry"

1. The browser sends the form data to `createEntry` **on the server**. We wrote no API route and no `fetch`.
2. `createEntry` checks the question and answer.
   - If something is wrong, it **returns errors**, and the form shows them under the inputs.
3. If everything is fine, it saves to the database.
4. `revalidatePath("/entries")` tells Next.js that the list changed.
5. `redirect("/entries/<new id>")` takes you to the new entry.

While it runs, the button shows **"Saving..."** and is disabled (`isPending`).

## Key Next.js / React concepts

### 1. Server Action = `"use server"`
```ts
"use server";
export async function createEntry(prevState: FormState, formData: FormData) { ... }
```
- `"use server"` at the top of the file makes every exported function a Server Action.
- The code **only runs on the server**, so it can use the database safely.
- A form can call it directly: `<form action={...}>`.

(Java comparison: like a `@PostMapping` controller method, but you call it like a normal function.)

### 2. `useActionState`: errors + loading state
```tsx
const [state, formAction, isPending] = useActionState(createEntry, initialState);
<form action={formAction}>
```
| Value | Meaning |
|-------|---------|
| `state` | what the action last returned (our `errors`) |
| `formAction` | give this to `<form action>` |
| `isPending` | `true` while saving |

It's a hook, so `entry-form.tsx` needs `"use client"`. The **page** stays a Server Component.

### 3. Always validate on the server
Anyone can call a Server Action, even without our form. The checks in `createEntry` protect the database.

### 4. `revalidatePath` then `redirect`
- `revalidatePath("/entries")` makes Next.js show fresh data on `/entries`.
- `redirect()` **stops the function**, so code after it never runs. That's why `revalidatePath` comes first.

## TypeScript in this step

### 1. `type`: describe the shape of an object
```ts
export type FormState = {
  errors?: {
    question?: string;
    answer?: string;
  };
};
```
`?` = **optional**: the field may be missing.

### 2. Optional chaining `?.`
```ts
state.errors?.question
```
"If `errors` exists, give me `question`; otherwise give `undefined`." No crash if `errors` is missing.

### 3. Nullish coalescing `??`
```ts
formData.get("question") ?? ""
```
"If the left side is `null` or `undefined`, use `""` instead."

### 4. `FormDataEntryValue | null`: union types
`formData.get()` can return a `string`, a `File` or `null`. The `|` means **"one of these"**.
We use `String(...)` to make sure we have a string.

### 5. Typing an async function's return
```ts
async function createEntry(...): Promise<FormState>
```
An `async` function always returns a **Promise**. `Promise<FormState>` says what's inside it.
`Promise<...>` is a **generic**: a type that takes another type in `< >`.

### 6. Indexed access type
```ts
const errors: FormState["errors"] = {};
```
`FormState["errors"]` = "the type of the `errors` field in `FormState`". It reuses a type instead of writing it again.

### 7. Typing component props
```tsx
function FieldError({ message }: { message?: string }) { ... }
```
The part after `:` is the props type. `message` is optional.

### 8. `import { type FormState }`
The `type` keyword says "this import is only a type". It's removed when the code runs.

## Interview questions

**Q: What is a Server Action?**
A: An async function marked with `"use server"` that runs on the server and can be called straight from a form or a component.
It replaces writing an API route plus a `fetch` call for mutations.

**Q: How do you show validation errors and a loading state with Server Actions?**
A: With `useActionState`. The action returns an error object, which becomes `state`, and `isPending` is true while it runs.

**Q: Why validate inside the Server Action if the form already has checks?**
A: Server Actions are public endpoints. Anyone can call them directly, so the server must not trust the input.

**Q: What's the difference between `?.` and `??`?**
A: `?.` safely reads a property that might not exist. `??` gives a default value when something is `null` or `undefined`.

## Revise it yourself

1. Click "Save entry" with an empty form and read the errors. Find the line in `actions.ts` that made each one.
2. Add an entry with tags `React, NEXTJS ,,`. Which tags got saved, and which code cleaned them?
3. Change the minimum length from 5 to 10 and try again.
4. Remove `revalidatePath(...)`, add an entry, then open `/entries`. Is the new entry there? Put it back.
5. TypeScript: hover over `state` in `entry-form.tsx` in VS Code. What type does it show?
