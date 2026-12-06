"use client";
// Client Component: flipping cards and moving between them is
// browser state (useState) and clicks (onClick).

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Shuffle } from "lucide-react";
import type { Entry } from "@/lib/entries";
import { TagBadge } from "@/components/tag-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

// TypeScript: only the fields we need. The server sends exactly these.
export type Flashcard = Pick<Entry, "id" | "question" | "answer" | "tags">;

export function Flashcards({ cards }: { cards: Flashcard[] }) {
  // Start with the order the server sent. We only shuffle when the user
  // clicks "Shuffle": a random order during render would differ between
  // the server HTML and the browser (a hydration mismatch).
  const [deck, setDeck] = useState<Flashcard[]>(cards);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const card = deck[index];
  const isFirst = index === 0;
  const isLast = index === deck.length - 1;

  function goTo(newIndex: number) {
    setIndex(newIndex);
    setShowAnswer(false); // always start a card with the answer hidden
  }

  function shuffle() {
    // Copy first: never change state arrays directly in React
    const copy = [...deck];
    // Fisher–Yates shuffle: swap each item with a random earlier one
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setDeck(copy);
    goTo(0);
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <span>
          Card {index + 1} of {deck.length}
        </span>
        <Button variant="ghost" size="sm" onClick={shuffle}>
          <Shuffle />
          Shuffle
        </Button>
      </div>

      {/* Progress bar: width grows as you go through the deck */}
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full bg-primary transition-all"
          style={{ width: `${((index + 1) / deck.length) * 100}%` }}
        />
      </div>

      <Card
        className={cn(
          "min-h-72 border-0 transition-colors duration-300",
          showAnswer ? "bg-pastel-mint" : "bg-pastel-lilac"
        )}
      >
        <CardContent className="flex flex-col gap-6 py-4">
          <div className="flex flex-wrap gap-2">
            {card.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} className="bg-card/80" />
            ))}
          </div>

          <h2 className="text-2xl font-semibold tracking-tight">
            {card.question}
          </h2>

          {showAnswer ? (
            <p className="animate-in fade-in slide-in-from-bottom-2 border-t border-foreground/10 pt-6 text-base leading-7 whitespace-pre-wrap">
              {card.answer}
            </p>
          ) : (
            <p className="border-t border-foreground/10 pt-6 text-muted-foreground">
              Try to answer it in your head first.
            </p>
          )}
        </CardContent>
      </Card>

      <div className="flex items-center justify-between gap-2">
        <Button
          variant="outline"
          onClick={() => goTo(index - 1)}
          disabled={isFirst}
        >
          <ArrowLeft />
          Previous
        </Button>

        <Button onClick={() => setShowAnswer(!showAnswer)}>
          {showAnswer ? <EyeOff /> : <Eye />}
          {showAnswer ? "Hide answer" : "Show answer"}
        </Button>

        {isLast ? (
          <Button variant="outline" onClick={() => goTo(0)}>
            Start again
          </Button>
        ) : (
          <Button variant="outline" onClick={() => goTo(index + 1)}>
            Next
            <ArrowRight />
          </Button>
        )}
      </div>

      <p className="text-center text-sm">
        <Link
          href={`/entries/${card.id}`}
          className="text-muted-foreground hover:underline"
        >
          Open this entry
        </Link>
      </p>
    </div>
  );
}
