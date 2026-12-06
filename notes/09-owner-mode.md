# Step 9: Owner Mode (Visitors Read, Only I Edit)

## The problem
Once the app is online, anyone with the link could add, edit or delete entries.

## The solution
- **Visitors** can read everything: entries, search, revise.
- **Only the owner** (me) can add, edit and delete, after entering one password.
- This is **not** a user/login system. There is one password, stored in `.env` as `ADMIN_PASSWORD`.

## How it works

1. I open **`/login`** (it isn't linked anywhere, so I type the URL) and enter the password.
2. The `login` Server Action checks it and saves a **cookie** in my browser.
3. On every request, the server checks that cookie:
   - **Buttons:** `<OwnerOnly>` shows Add / Edit / Delete / Log out only to the owner.
   - **Pages:** `/entries/new` and `/entries/<id>/edit` redirect visitors to `/login`.
   - **Actions:** `createEntry`, `updateEntry` and `deleteEntry` start with `await requireOwner()`.
4. The **Log out** button (navbar icon) deletes the cookie.

**The action check is the real lock.** Hiding buttons only changes what people see.
Someone could still send a request straight to a Server Action, so the action itself must say no.

## Files

| File | What it does |
|------|--------------|
| `.env` | `ADMIN_PASSWORD="..."` (secret, not on GitHub) |
| `src/lib/owner.ts` | `isOwner()`, `requireOwner()`, password and cookie checks |
| `src/app/login/actions.ts` | `login` and `logout` Server Actions |
| `src/app/login/page.tsx` + `src/components/login-form.tsx` | the password form |
| `src/components/owner-only.tsx` | `<OwnerOnly>` (hide UI) and `<RequireOwner>` (redirect pages) |

## Key Next.js concepts

### 1. Reading and writing cookies
```ts
import { cookies } from "next/headers";

const cookieStore = await cookies();
cookieStore.get("owner")?.value;          // read  (any Server Component / Action)
cookieStore.set("owner", token, {...});   // write (only in Server Actions / route handlers)
cookieStore.delete("owner");              // delete
```
`cookies()` is **request data**, so like `params` it must be inside `<Suspense>`.
`<OwnerOnly>` has its own Suspense inside, so pages can just use it.

### 2. Cookie options (common interview topic)
| Option | Meaning |
|--------|---------|
| `httpOnly: true` | Browser JavaScript can't read it, which protects against XSS |
| `secure: true` | Only sent over HTTPS (we turn it on only in production) |
| `sameSite: "lax"` | Not sent with requests started by other websites, which protects against CSRF |
| `maxAge` | How long it lasts, in seconds (30 days) |

### 3. What's stored in the cookie
**Not the password.** It's an HMAC: a "signature" made from the password.
- Nobody can fake it without knowing the password.
- Changing `ADMIN_PASSWORD` makes old cookies invalid, which logs everyone out.

### 4. `import "server-only"`
At the top of `owner.ts`. If any Client Component imports this file by mistake,
the **build fails**, so the password logic can never be sent to the browser.

### 5. A form can call a Server Action with no JavaScript
```tsx
<form action={logout}>
  <button type="submit">Log out</button>
</form>
```

### 6. Why not middleware / `proxy.ts`?
Next.js can also check requests in `proxy.ts` (previously called `middleware.ts`) before a page runs.
That's useful for protecting many routes at once. We only have 2 pages and 3 actions,
and the docs recommend checking **close to the data** (in the action) anyway.

## TypeScript in this step

### 1. `Promise<boolean>` and `Promise<void>`
```ts
async function isOwner(): Promise<boolean>      // resolves to true/false
async function requireOwner(): Promise<void>    // resolves to nothing (or throws)
```

### 2. `React.ReactNode`
```tsx
function OwnerOnly({ children }: { children: React.ReactNode })
```
`ReactNode` = anything React can render: elements, text, numbers, `null`, arrays.

### 3. A function that may throw
`getPassword()` returns `string`. If the env var is missing it **throws**,
so TypeScript knows the value after that line is always a `string`, not `string | undefined`.

### 4. `process.env.X` is `string | undefined`
Environment variables might not exist, so TypeScript forces you to handle the `undefined` case.

## Interview questions

**Q: Hiding the Edit button is enough to protect the data, right?**
A: No. UI hiding is only for looks. Server Actions are public endpoints, so each one checks permission on the server.

**Q: What do `httpOnly`, `secure` and `sameSite` do?**
A: `httpOnly` blocks JavaScript from reading the cookie (XSS). `secure` sends it only over HTTPS. `sameSite` stops other sites from sending it (CSRF).

**Q: Why compare secrets with `timingSafeEqual`?**
A: A normal `===` can stop at the first wrong character, so the time it takes leaks information. Constant-time comparison doesn't.

**Q: Why did you skip full authentication?**
A: It's a single-owner app. My other projects already have full auth (Java), so here I kept it to one password plus a signed cookie.

## Revise it yourself

1. Open the app in a private/incognito window. Which buttons are missing?
2. Log in at `/login` (the password is in `.env`). Which buttons appear?
3. Remove `await requireOwner()` from `deleteEntry`. Is the app still safe? Why not? Put it back.
4. Change `ADMIN_PASSWORD` in `.env` and refresh. Are you still logged in? Why?
