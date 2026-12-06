import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

// Shown for unknown URLs, and whenever notFound() is called.
export default function NotFound() {
  return (
    <div className="flex flex-col items-center gap-4 py-20 text-center">
      <p className="text-5xl font-semibold">404</p>
      <p className="text-muted-foreground">
        This page or entry doesn&apos;t exist.
      </p>
      <Link href="/entries" className={buttonVariants({ variant: "outline" })}>
        Back to entries
      </Link>
    </div>
  );
}
