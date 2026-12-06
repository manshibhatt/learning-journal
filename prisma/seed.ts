// Adds a few starter entries to the database.
// Run with: npx prisma db seed
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../src/generated/prisma/client";

const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

async function main() {
  // Only seed an empty table, so running it twice doesn't duplicate entries
  if ((await db.entry.count()) > 0) {
    console.log("Entries already exist, skipping seed.");
    return;
  }

  await db.entry.createMany({
    data: [
      {
        question: "What does `npx` do?",
        answer:
          "It runs a package's command without installing it globally. For example, `npx create-next-app` downloads and runs the latest generator once.",
        tags: ["node", "tooling"],
      },
      {
        question: "Server Component vs Client Component?",
        answer:
          'Server Components render on the server, can read data directly, and send no component JS. Client Components ("use client") run in the browser and can use state, effects and event handlers.',
        tags: ["nextjs", "react"],
      },
      {
        question: "Why does `await params` at the top of a page break the build?",
        answer:
          "With Cache Components on, Next.js wants every page to show something instantly. Waiting for request data blocks the whole page, so move it into a child component inside <Suspense>.",
        tags: ["nextjs", "suspense"],
      },
    ],
  });
  console.log("Seeded 3 entries.");
}

main().finally(() => db.$disconnect());
