import Link from "next/link";
import { TagBadge } from "@/components/tag-badge";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { Entry } from "@/lib/entries";

// One entry in the list. The whole card is a link to /entries/[id].
export function EntryCard({ entry }: { entry: Entry }) {
  return (
    <Link href={`/entries/${entry.id}`} className="group block">
      <Card className="transition-transform group-hover:-translate-y-0.5">
        <CardHeader>
          <CardTitle className="font-display text-lg font-semibold">{entry.question}</CardTitle>
          <CardDescription className="line-clamp-2">
            {entry.answer}
          </CardDescription>
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {entry.tags.map((tag) => (
              <TagBadge key={tag} tag={tag} />
            ))}
            <span className="ml-auto text-xs text-muted-foreground">
              {formatDate(entry.createdAt)}
            </span>
          </div>
        </CardHeader>
      </Card>
    </Link>
  );
}

// Grey placeholder cards, shown while entries load from the database
export function EntryListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="h-28 animate-pulse rounded-3xl bg-muted" />
      ))}
    </div>
  );
}

export function formatDate(date: Date) {
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
