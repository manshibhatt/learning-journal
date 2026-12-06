"use client";
// Client Component: it needs onClick and the browser's confirm() popup.

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { deleteEntry } from "@/app/entries/actions";
import { Button } from "@/components/ui/button";

export function DeleteEntryButton({ id }: { id: string }) {
  // useTransition gives us isPending while the Server Action runs
  const [isPending, startTransition] = useTransition();

  function handleClick() {
    if (!confirm("Delete this entry? This can't be undone.")) return;
    // A Server Action can also be called like a normal function
    startTransition(() => deleteEntry(id));
  }

  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={handleClick}
      disabled={isPending}
    >
      <Trash2 />
      {isPending ? "Deleting..." : "Delete"}
    </Button>
  );
}
