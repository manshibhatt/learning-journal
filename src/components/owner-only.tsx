import { Suspense } from "react";
import { redirect } from "next/navigation";
import { isOwner } from "@/lib/owner";

// Shows its children only to the owner. Visitors see nothing.
//   <OwnerOnly><EditButton /></OwnerOnly>
// isOwner() reads cookies (request data), so it's wrapped in Suspense here,
// and pages using <OwnerOnly> don't need to think about it.
export function OwnerOnly({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={null}>
      <OwnerCheck>{children}</OwnerCheck>
    </Suspense>
  );
}

async function OwnerCheck({ children }: { children: React.ReactNode }) {
  return (await isOwner()) ? children : null;
}

// For whole pages (add/edit): visitors are sent to /login instead.
// Unlike OwnerOnly, this one is placed inside a <Suspense> by the page.
export async function RequireOwner({ children }: { children: React.ReactNode }) {
  if (!(await isOwner())) redirect("/login");
  return children;
}
