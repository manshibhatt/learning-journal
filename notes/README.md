# Build Notes: Learning Journal (Next.js)

These notes record every step of building this project, from the very start.
Read them in order to revise how the app was built.

**The app:** a daily learning journal. Each entry is one question and its answer,
for the small things I learn at work and would otherwise forget.
It also has search, tags and a flashcard-style revision mode.

## Steps

| # | Step | Notes file |
|---|------|------------|
| 1 | Create the Next.js project | [01-project-setup.md](01-project-setup.md) |
| 2 | Folder structure and App Router basics (+ Suspense fix) | [02-routes-and-app-router.md](02-routes-and-app-router.md) |
| 3 | UI with shadcn/ui, dark mode, navbar (+ usePathname fix) | [03-ui-shadcn-dark-mode.md](03-ui-shadcn-dark-mode.md) |
| 4 | Database: Postgres on Neon + Prisma (+ Suspense for DB calls) | [04-database.md](04-database.md) |
| 5 | "Add entry" form with a Server Action (+ TypeScript basics) | [05-server-action-add-entry.md](05-server-action-add-entry.md) |
| 6 | Edit and delete entries | [06-edit-delete.md](06-edit-delete.md) |
| 7 | Search and tags | [07-search-and-tags.md](07-search-and-tags.md) |
| 8 | Revision mode (flashcards) | [08-revision-flashcards.md](08-revision-flashcards.md) |
| 9 | Owner mode: visitors read, only I edit (cookies) | [09-owner-mode.md](09-owner-mode.md) |
| 10 | Pastel light theme (dark mode removed) | [10-pastel-theme.md](10-pastel-theme.md) |
| 11 | Deploy to Vercel | _coming next_ |

## How to use these notes

- Every file has the same parts: **what we did**, **why**, **key concepts**,
  **interview questions**, and **revise it yourself** exercises.
- When you revise, try to answer the interview questions *before* reading the answers.
