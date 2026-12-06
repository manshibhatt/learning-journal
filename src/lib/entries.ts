// All database reads for entries live here, so pages stay simple.
import { db } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export type { Entry } from "@/generated/prisma/client";

// TypeScript: both fields optional, so getEntries() and
// getEntries({ q: "react" }) are both valid.
export type EntryFilters = {
  q?: string; // search text
  tag?: string; // one tag
};

export function getEntries({ q, tag }: EntryFilters = {}) {
  // Prisma.EntryWhereInput is the type Prisma generated for "where" filters.
  // We only add a condition if the user asked for it.
  const where: Prisma.EntryWhereInput = {};

  if (q) {
    where.OR = [
      { question: { contains: q, mode: "insensitive" } },
      { answer: { contains: q, mode: "insensitive" } },
    ];
  }
  if (tag) {
    where.tags = { has: tag };
  }

  return db.entry.findMany({ where, orderBy: { createdAt: "desc" } });
}

export function getRecentEntries(count = 3) {
  return db.entry.findMany({ orderBy: { createdAt: "desc" }, take: count });
}

export function getEntryById(id: string) {
  return db.entry.findUnique({ where: { id } });
}

// Every tag used by any entry, sorted A–Z, no duplicates
export async function getAllTags(): Promise<string[]> {
  const rows = await db.entry.findMany({ select: { tags: true } });
  const allTags = rows.flatMap((row) => row.tags); // [["a","b"],["b"]] → ["a","b","b"]
  return [...new Set(allTags)].sort(); // Set removes duplicates
}

// For revision mode: only the fields the flashcards need, oldest first
// (the things you learned longest ago are the easiest to forget).
export function getFlashcards() {
  return db.entry.findMany({
    select: { id: true, question: true, answer: true, tags: true },
    orderBy: { createdAt: "asc" },
  });
}
