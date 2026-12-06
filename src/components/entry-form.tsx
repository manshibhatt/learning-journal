"use client";
// A Client Component because useActionState is a hook
// (it holds the errors and the "saving..." state in the browser).

import { useActionState } from "react";
import type { FormState } from "@/app/entries/actions";
import type { Entry } from "@/lib/entries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { CardContent, CardFooter } from "@/components/ui/card";

// TypeScript: a FUNCTION type. Any action we pass in must take
// (state, formData) and return a Promise of FormState.
type EntryAction = (state: FormState, formData: FormData) => Promise<FormState>;

// TypeScript: Pick<Entry, ...> = a new type with only these fields of Entry.
type EntryFormProps = {
  action: EntryAction;
  defaultValues?: Pick<Entry, "question" | "answer" | "tags">;
  submitLabel?: string;
};

const initialState: FormState = {};

// Used for both "add" (empty) and "edit" (pre-filled with defaultValues).
export function EntryForm({
  action,
  defaultValues,
  submitLabel = "Save entry", // default value if the prop is not passed
}: EntryFormProps) {
  // state      = what the action last returned (our errors)
  // formAction = pass this to <form action={...}>
  // isPending  = true while the action is running
  const [state, formAction, isPending] = useActionState(action, initialState);

  return (
    <form action={formAction}>
      <CardContent className="space-y-5">
        <div className="space-y-2">
          <Label htmlFor="question">Question</Label>
          <Input
            id="question"
            name="question"
            defaultValue={defaultValues?.question}
            placeholder="e.g. What is the difference between let and const?"
            aria-invalid={Boolean(state.errors?.question)}
          />
          <FieldError message={state.errors?.question} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="answer">Answer</Label>
          <Textarea
            id="answer"
            name="answer"
            rows={6}
            defaultValue={defaultValues?.answer}
            placeholder="Explain it in your own words..."
            aria-invalid={Boolean(state.errors?.answer)}
          />
          <FieldError message={state.errors?.answer} />
        </div>

        <div className="space-y-2">
          <Label htmlFor="tags">Tags</Label>
          <Input
            id="tags"
            name="tags"
            defaultValue={defaultValues?.tags.join(", ")}
            placeholder="e.g. javascript, basics"
          />
          <p className="text-xs text-muted-foreground">
            Separate tags with commas.
          </p>
        </div>
      </CardContent>

      <CardFooter className="justify-end pt-6">
        <Button type="submit" disabled={isPending}>
          {isPending ? "Saving..." : submitLabel}
        </Button>
      </CardFooter>
    </form>
  );
}

// TypeScript: `message?: string` means the prop can be left out.
function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="text-sm text-destructive">{message}</p>;
}
