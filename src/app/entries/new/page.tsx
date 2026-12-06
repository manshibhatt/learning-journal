import { Suspense } from "react";
import { EntryForm } from "@/components/entry-form";
import { RequireOwner } from "@/components/owner-only";
import { createEntry } from "@/app/entries/actions";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// URL: /entries/new (owner only; visitors are sent to /login)
// The page stays a Server Component. Only the form (EntryForm) is a
// Client Component, because it needs a hook.
export default function NewEntryPage() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">What did you learn today?</CardTitle>
        <CardDescription>
          Write it as a question you could be asked, then answer it.
        </CardDescription>
      </CardHeader>
      {/* Checking the owner reads cookies (request data) → Suspense */}
      <Suspense
        fallback={<div className="mx-4 h-64 animate-pulse rounded-lg bg-muted" />}
      >
        <RequireOwner>
          <EntryForm action={createEntry} />
        </RequireOwner>
      </Suspense>
    </Card>
  );
}
