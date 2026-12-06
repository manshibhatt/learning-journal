import { Suspense } from "react";
import Form from "next/form";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { EntryCard, EntryListSkeleton } from "@/components/entry-card";
import { TagBadge } from "@/components/tag-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getAllTags, getEntries } from "@/lib/entries";
import { cn } from "@/lib/utils";

// URL: /entries, /entries?q=react, /entries?tag=nextjs, /entries?q=x&tag=y
//
// The search text and tag live in the URL (search params), so a search
// can be bookmarked or shared, and the back button works.
// searchParams is request data (like params), so it's read inside Suspense.
export default function EntriesPage({ searchParams }: PageProps<"/entries">) {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold tracking-tight">All entries</h1>

      <Suspense fallback={<EntryListSkeleton />}>
        <FilteredEntries searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

// TypeScript: a search param can be a string, an array (?tag=a&tag=b) or
// missing. This helper narrows it to `string | undefined`.
function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

async function FilteredEntries({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const q = first(params.q)?.trim() || undefined;
  const tag = first(params.tag) || undefined;

  // Run both queries at the same time instead of one after the other
  const [entries, tags] = await Promise.all([
    getEntries({ q, tag }),
    getAllTags(),
  ]);

  return (
    <div className="space-y-5">
      {/* next/form: a normal GET form, but it navigates without a full
          page reload. Submitting goes to /entries?q=...&tag=... */}
      <Form action="/entries" className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            defaultValue={q}
            placeholder="Search questions and answers..."
            className="pl-8"
          />
        </div>
        {/* Keep the selected tag when searching */}
        {tag && <input type="hidden" name="tag" value={tag} />}
        <Button type="submit" variant="outline">
          Search
        </Button>
      </Form>

      {tags.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {tags.map((t) => {
            const isActive = t === tag;
            return (
              <Link
                key={t}
                // Clicking the active tag again removes the filter
                href={filterUrl({ q, tag: isActive ? undefined : t })}
              >
                <TagBadge
                  tag={t}
                  className={cn(
                    "cursor-pointer transition-transform hover:-translate-y-0.5",
                    isActive && "bg-primary text-primary-foreground"
                  )}
                />
              </Link>
            );
          })}
        </div>
      )}

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <p>
          {entries.length} {entries.length === 1 ? "entry" : "entries"}
          {q && <> matching &ldquo;{q}&rdquo;</>}
          {tag && <> tagged <strong>{tag}</strong></>}
        </p>
        {(q || tag) && (
          <Link
            href="/entries"
            className={cn(buttonVariants({ variant: "ghost", size: "sm" }))}
          >
            <X />
            Clear
          </Link>
        )}
      </div>

      {entries.length === 0 ? (
        <p className="rounded-3xl border border-dashed py-12 text-center text-muted-foreground">
          Nothing found. Try another word or tag.
        </p>
      ) : (
        <div className="space-y-3">
          {entries.map((entry) => (
            <EntryCard key={entry.id} entry={entry} />
          ))}
        </div>
      )}
    </div>
  );
}

// Builds "/entries?q=...&tag=..." and leaves out empty values
function filterUrl({ q, tag }: { q?: string; tag?: string }) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (tag) params.set("tag", tag);
  const query = params.toString();
  return query ? `/entries?${query}` : "/entries";
}
