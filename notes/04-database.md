# Step 4: Database (Postgres on Neon + Prisma)

Short version, since the database isn't our focus.

## The pieces

| Piece | What it is | Java comparison |
|-------|-----------|-----------------|
| **Postgres** | The database | Same Postgres as in the Java project |
| **Neon** | Runs Postgres online (free) | Like a hosted DB server |
| **Prisma** | How TypeScript code talks to Postgres | JPA / Hibernate |

Why Neon and not Postgres on the laptop: once the app is online (Vercel),
it runs on Vercel's computers, which can't reach a database on our laptop.

## What we did

1. Installed Prisma **7** (stable). Note: `npm install prisma` gave Prisma 8, a test version,
   so we pinned version 7:
   ```bash
   npm install -D prisma@7.10.1 tsx
   npm install @prisma/client@7.10.1 @prisma/adapter-pg@7.10.1 dotenv
   npx prisma init --datasource-provider postgresql
   ```
2. Created a database on Neon and put its URL in `.env` as `DATABASE_URL`.
   `.env` is in `.gitignore`, so the password never goes to GitHub.
3. Wrote the table in `prisma/schema.prisma`:
   ```prisma
   model Entry {
     id        String   @id @default(cuid())
     question  String
     answer    String
     tags      String[]
     createdAt DateTime @default(now())
     updatedAt DateTime @updatedAt
   }
   ```
4. Created the table in Neon: `npx prisma migrate dev --name create_entry`
5. Added 3 starter entries: `npx prisma db seed` (runs `prisma/seed.ts`)
6. Replaced the fake data with real queries.

## Files

```
prisma/schema.prisma        ← the table design
prisma/migrations/          ← SQL history of table changes (commit these)
prisma/seed.ts              ← starter data
prisma.config.ts            ← tells Prisma where the schema and DATABASE_URL are
src/lib/db.ts               ← creates ONE Prisma client for the app
src/lib/entries.ts          ← all entry queries (getEntries, getEntryById, ...)
src/generated/prisma/       ← code made by `prisma generate` (don't edit, not committed)
```

`package.json` has `"postinstall": "prisma generate"`, so the generated code is rebuilt
after every `npm install` (Vercel needs this in Step 9).

## The Next.js part (the important bit)

### 1. Server Components can read the database directly
```tsx
async function EntryList() {
  const entries = await getEntries();   // no API route, no fetch()
  return <>{entries.map(...)}</>;
}
```
This code runs only on the server, so the database password never reaches the browser.

### 2. The error we hit
```
Route "/entries": ... accessed outside of <Suspense> prevents the route from being prerendered
```
The page awaited the database at the top, so the whole page waited for it.

**Fix: the same Suspense rule as before.**
```tsx
export default function EntriesPage() {
  return (
    <>
      <h1>All entries</h1>                         {/* shows instantly */}
      <Suspense fallback={<EntryListSkeleton />}>   {/* grey cards meanwhile */}
        <EntryList />                               {/* waits for the DB */}
      </Suspense>
    </>
  );
}
```
We did the same on the home page (`RecentEntries`).

**The other option was `"use cache"`:** save the database result and reuse it.
We picked Suspense so the list always shows the latest entries. We may meet `"use cache"` later.

## Things that need Suspense (so far)

| Thing | Where we met it |
|-------|-----------------|
| `params` | Step 2, entry page |
| `usePathname()` | Step 3, navbar |
| Database calls | Step 4, entries + home |

## Interview questions

**Q: How does your Next.js app get data from the database?**
A: Server Components call Prisma directly. There's no API layer for reads, and the
queries never run in the browser.

**Q: What does Prisma do?**
A: It's an ORM, like JPA. I define tables in `schema.prisma`, run migrations to create them,
and get type-safe queries like `db.entry.findMany()`.

**Q: Why is there a global Prisma client in `db.ts`?**
A: In development, Next.js reloads files on every save. Reusing one client stops each reload
from opening new database connections.

## Revise it yourself

1. Run `npx prisma studio`. It opens a web page showing your table. Edit an answer, then refresh `/entries`.
2. In `entries/page.tsx`, move `await getEntries()` up into `EntriesPage`, run `npm run build`, read the error, then undo.
3. Find where the database URL comes from. Which 2 files are involved?
