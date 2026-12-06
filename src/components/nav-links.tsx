"use client";

// Needs "use client" because usePathname() is a hook that reads the URL.
//
// NOTE: Client Components are still rendered to HTML on the server first.
// At build time there is no URL, so usePathname() counts as request data:
// <NavLinks /> must be inside <Suspense> (see navbar.tsx and notes/03).
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

// Each link has its own pastel colour (on hover, and when it's the current page)
const links = [
  { href: "/entries", label: "Entries", color: "hover:bg-pastel-blue", active: "bg-pastel-blue" },
  { href: "/revise", label: "Revise", color: "hover:bg-pastel-mint", active: "bg-pastel-mint" },
];

// The real version: highlights the link for the current page
export function NavLinks() {
  const pathname = usePathname();
  return <LinkList pathname={pathname} />;
}

// The Suspense fallback: same links, nothing highlighted yet.
// It looks the same, so the user won't notice the swap.
export function NavLinksFallback() {
  return <LinkList pathname={null} />;
}

function LinkList({ pathname }: { pathname: string | null }) {
  return (
    <ul className="flex items-center gap-1 text-sm">
      {links.map((link) => {
        // "/entries/2" should still highlight "Entries", but "/entries/new" shouldn't
        const isActive = 
          pathname !== null &&
          (pathname === link.href ||
            (pathname.startsWith(link.href + "/") &&
              pathname !== "/entries/new"));

        return (
          <li key={link.href}>
            <Link
              href={link.href}
              className={cn(
                "rounded-full px-4 py-1.5 font-semibold text-muted-foreground transition-colors hover:text-foreground",
                link.color,
                isActive && [link.active, "text-foreground"]
              )}
            >
              {link.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
