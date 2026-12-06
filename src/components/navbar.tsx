import { Suspense } from "react";
import Link from "next/link";
import { BookOpen, LogOut, Plus } from "lucide-react";
import { logout } from "@/app/login/actions";
import { OwnerOnly } from "@/components/owner-only";
import { Button, buttonVariants } from "@/components/ui/button";
import { NavLinks, NavLinksFallback } from "@/components/nav-links";
import { cn } from "@/lib/utils";

// A Server Component. Only NavLinks (inside) is a Client Component.
export function Navbar() {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background/70 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-3xl items-center justify-between gap-4 px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-xl bg-pastel-pink text-primary">
            <BookOpen className="size-5" />
          </span>
          <span className="hidden font-display text-xl font-semibold sm:inline">
            Learning Journal
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {/* usePathname() inside NavLinks needs the URL, which only exists
              at request time, so it goes inside Suspense (like params). */}
          <Suspense fallback={<NavLinksFallback />}>
            <NavLinks />
          </Suspense>

          {/* Only the owner sees Add and Log out */}
          <OwnerOnly>
            {/* buttonVariants() gives a Link the same look as a Button */}
            <Link
              href="/entries/new"
              className={cn(buttonVariants({ size: "sm" }), "shadow-soft")}
            >
              <Plus />
              Add
            </Link>
            {/* A form can call a Server Action directly, no JS needed */}
            <form action={logout}>
              <Button type="submit" variant="ghost" size="icon" aria-label="Log out">
                <LogOut />
              </Button>
            </form>
          </OwnerOnly>
        </div>
      </nav>
    </header>
  );
}
