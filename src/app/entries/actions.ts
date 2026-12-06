"use server";
// "use server" at the top: every exported function here is a Server Action.
// It runs ONLY on the server, but a form in the browser can call it.

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { requireOwner } from "@/lib/owner";

// TypeScript: the shape of what an action sends back to the form.
// `?` means the field is optional (it may be missing).
export type FormState = {
  errors?: {
    question?: string;
    answer?: string;
  };
};

// TypeScript: a "discriminated union". It's EITHER a success with data,
// OR a failure with errors. Checking `result.ok` tells TS which one it is.
type ParseResult =
  | { ok: true; data: { question: string; answer: string; tags: string[] } }
  | { ok: false; errors: NonNullable<FormState["errors"]> };

// Shared by create and update: read the form and check it.
// Not exported, so it's a normal helper, not a Server Action.
function parseEntryForm(formData: FormData): ParseResult {
  // formData.get() returns `FormDataEntryValue | null` (string, File or null).
  // String(...) turns it into a plain string; ?? "" handles null.
  const question = String(formData.get("question") ?? "").trim();
  const answer = String(formData.get("answer") ?? "").trim();
  const tags = String(formData.get("tags") ?? "")
    .split(",") //            "react, nextjs " → ["react", " nextjs "]
    .map((tag) => tag.trim().toLowerCase())
    .filter((tag) => tag !== ""); // drop empty ones

  // Always validate on the server: anyone can send a request to an action,
  // even without our form.
  const errors: NonNullable<FormState["errors"]> = {};
  if (question.length < 5) errors.question = "Write a question (at least 5 characters).";
  if (answer.length < 5) errors.answer = "Write an answer (at least 5 characters).";

  if (Object.keys(errors).length > 0) return { ok: false, errors };
  return { ok: true, data: { question, answer, tags: [...new Set(tags)] } };
}

// CREATE. useActionState calls it with (previous state, form data).
export async function createEntry(
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  await requireOwner(); // visitors are blocked here, even without our UI
  const result = parseEntryForm(formData);
  if (!result.ok) return { errors: result.errors }; // shown under the inputs

  const entry = await db.entry.create({ data: result.data });

  // Tell Next.js the entries list changed, then go to the new entry.
  // redirect() stops the function, so revalidatePath must come first.
  revalidatePath("/entries");
  redirect(`/entries/${entry.id}`);
}

// UPDATE. The id comes first because the edit page does
// updateEntry.bind(null, id): it "pre-fills" the first argument.
export async function updateEntry(
  id: string,
  _prevState: FormState,
  formData: FormData
): Promise<FormState> {
  await requireOwner(); // visitors are blocked here, even without our UI
  const result = parseEntryForm(formData);
  if (!result.ok) return { errors: result.errors };

  await db.entry.update({ where: { id }, data: result.data });

  revalidatePath("/entries");
  revalidatePath(`/entries/${id}`);
  redirect(`/entries/${id}`);
}

// DELETE
export async function deleteEntry(id: string): Promise<void> {
  await requireOwner();
  // deleteMany doesn't throw if the entry is already gone
  await db.entry.deleteMany({ where: { id } });

  revalidatePath("/entries");
  redirect("/entries");
}
