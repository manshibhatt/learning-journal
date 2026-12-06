import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { isOwner } from "@/lib/owner";
import { EntryForm } from "@/components/entry-form";
import { updateEntry } from "@/app/entries/actions";
import { getEntryById } from "@/lib/entries";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

// URL: /entries/<id>/edit (owner only; visitors are sent to /login)
// Same pattern as the entry page: params + database → inside Suspense.
export default function EditEntryPage({ params }: PageProps<"/entries/[id]/edit">) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Edit entry</CardTitle>
        <CardDescription>Improve your answer as you learn more.</CardDescription>
      </CardHeader>
      <Suspense fallback={<div className="mx-4 h-64 animate-pulse rounded-lg bg-muted" />}>
        <EditForm params={params} />
      </Suspense>
    </Card>
  );
}

async function EditForm({ params }: { params: Promise<{ id: string }> }) {
  if (!(await isOwner())) redirect("/login"); // owner only
  const { id } = await params;
  const entry = await getEntryById(id);
  if (!entry) notFound();

  // .bind(null, entry.id) makes a new function with `id` already filled in.
  // The form then calls it with just (state, formData), like createEntry.
  const updateThisEntry = updateEntry.bind(null, entry.id);

  return (
    <EntryForm
      action={updateThisEntry}
      defaultValues={entry}
      submitLabel="Save changes"
    />
  );
}
