import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Pencil } from "lucide-react";
import { DeleteEntryButton } from "@/components/delete-entry-button";
import { OwnerOnly } from "@/components/owner-only";
import { TagBadge } from "@/components/tag-badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { formatDate } from "@/components/entry-card";
import { getEntryById } from "@/lib/entries";

// URL: /entries/1, /entries/2, ... ([id] is a dynamic segment)
//
// The page does NOT await params itself (that would block the whole page; see
// notes/02). It passes the promise to a child inside <Suspense>.
export default function EntryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <div className="space-y-6">
      <Link
        href="/entries"
        className={buttonVariants({ variant: "ghost", size: "sm" })}
      >
        <ArrowLeft />
        All entries
      </Link>

      <Suspense fallback={<EntrySkeleton />}>
        <EntryDetails params={params} />
      </Suspense>
    </div>
  );
}

async function EntryDetails({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const entry = await getEntryById(id);

  // notFound() stops rendering and shows the 404 page
  if (!entry) notFound();

  return (
    <article className="space-y-6">
      <div className="space-y-3">
        <p className="text-sm text-muted-foreground">
          {formatDate(entry.createdAt)}
        </p>
        <h1 className="text-3xl font-semibold tracking-tight">
          {entry.question}
        </h1>
        <div className="flex flex-wrap gap-2">
          {entry.tags.map((tag) => (
            // Clicking a tag shows all entries with that tag (Step 7)
            <Link key={tag} href={`/entries?tag=${encodeURIComponent(tag)}`}>
              <TagBadge tag={tag} />
            </Link>
          ))}
        </div>
      </div>

      <Card>
        <CardContent className="text-base leading-7 whitespace-pre-wrap">
          {entry.answer}
        </CardContent>
      </Card>

      <OwnerOnly>
        <div className="flex justify-end gap-2">
        <Link
          href={`/entries/${entry.id}/edit`}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          <Pencil />
          Edit
        </Link>
        <DeleteEntryButton id={entry.id} />
        </div>
      </OwnerOnly>
    </article>
  );
}

// Grey placeholder blocks shown while EntryDetails loads
function EntrySkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-4 w-24 rounded bg-muted" />
      <div className="h-8 w-3/4 rounded bg-muted" />
      <div className="h-32 rounded-3xl bg-muted" />
    </div>
  );
}
