import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, Brain, Plus, Search } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { EntryCard, EntryListSkeleton } from "@/components/entry-card";
import { OwnerOnly } from "@/components/owner-only";
import { getRecentEntries } from "@/lib/entries";
import { cn } from "@/lib/utils";

const features = [
  {
    icon: Plus,
    title: "Capture",
    text: "One question and answer for each thing you learn.",
    color: "bg-pastel-pink",
  },
  {
    icon: Search,
    title: "Find",
    text: "Search and filter by tag when you need it again.",
    color: "bg-pastel-blue",
  },
  {
    icon: Brain,
    title: "Revise",
    text: "Flashcards bring old entries back before you forget.",
    color: "bg-pastel-mint",
  },
];

// URL: /
export default function HomePage() {
  return (
    <div className="space-y-12">
      <section className="space-y-5 pt-6">
        <h1 className="text-5xl leading-tight font-bold md:text-6xl">
          Learn it once.
          <br />
          <span className="text-gradient-hero">Remember it for good.</span>
        </h1>
        <p className="max-w-xl text-lg text-muted-foreground">
          A daily journal for the small things you learn at work, saved as
          questions and answers you can revise.
        </p>
        <div className="flex flex-wrap gap-3">
          <OwnerOnly>
            <Link
              href="/entries/new"
              className={cn(buttonVariants({ size: "lg" }), "shadow-soft")}
            >
              <Plus />
              Add today&apos;s entry
            </Link>
          </OwnerOnly>
          <Link
            href="/revise"
            className={buttonVariants({ size: "lg", variant: "secondary" })}
          >
            <Brain />
            Start revising
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {features.map((feature) => (
          <div
            key={feature.title}
            className={cn(
              "rounded-3xl p-6 transition-transform hover:-translate-y-1",
              feature.color
            )}
          >
            <span className="mb-4 flex size-10 items-center justify-center rounded-2xl bg-card/80">
              <feature.icon className="size-5 text-primary" />
            </span>
            <h2 className="text-xl font-semibold">{feature.title}</h2>
            <p className="text-sm text-foreground/70">{feature.text}</p>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">Recent entries</h2>
          <Link
            href="/entries"
            className={buttonVariants({ variant: "ghost", size: "sm" })}
          >
            View all
            <ArrowRight />
          </Link>
        </div>
        {/* Only this part waits for the database */}
        <Suspense fallback={<EntryListSkeleton />}>
          <RecentEntries />
        </Suspense>
      </section>
    </div>
  );
}

async function RecentEntries() {
  const recent = await getRecentEntries(3);

  return (
    <div className="space-y-3">
      {recent.map((entry) => (
        <EntryCard key={entry.id} entry={entry} />
      ))}
    </div>
  );
}
