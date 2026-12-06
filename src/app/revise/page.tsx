import { Suspense } from "react";
import Link from "next/link";
import { Brain, Plus } from "lucide-react";
import { Flashcards } from "@/components/flashcards";
import { buttonVariants } from "@/components/ui/button";
import { getFlashcards } from "@/lib/entries";

// URL: /revise
// The page (Server Component) loads the cards from the database.
// The Flashcards component (Client Component) handles the clicking.
export default function RevisePage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Revise</h1>
        <p className="text-muted-foreground">
          Read the question, answer it in your head, then check.
        </p>
      </div>

      <Suspense
        fallback={<div className="h-96 animate-pulse rounded-3xl bg-muted" />}
      >
        <RevisionDeck />
      </Suspense>
    </div>
  );
}

async function RevisionDeck() {
  const cards = await getFlashcards();

  if (cards.length === 0) {
    return (
      <div className="flex flex-col items-center gap-4 rounded-3xl border border-dashed py-16 text-center">
        <Brain className="size-8 text-muted-foreground" />
        <p className="text-muted-foreground">
          No entries yet. Add something you learned first.
        </p>
        <Link href="/entries/new" className={buttonVariants()}>
          <Plus />
          Add entry
        </Link>
      </div>
    );
  }

  // Server → Client: the data is passed as a prop.
  // It must be serializable (plain objects, strings, arrays, dates...).
  return <Flashcards cards={cards} />;
}
