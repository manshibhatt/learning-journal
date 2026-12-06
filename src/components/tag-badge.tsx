import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

// The 5 tag colours from the style guide.
// `as const` makes TypeScript treat this as a fixed, read-only list.
const TAG_COLORS = [
  "bg-pastel-lilac",
  "bg-pastel-lemon",
  "bg-pastel-peach",
  "bg-pastel-mint",
  "bg-pastel-blue",
] as const;

// Same tag name → same colour, every time: add up the character codes
// and use the remainder to pick a colour.
export function tagColor(tag: string): (typeof TAG_COLORS)[number] {
  let sum = 0;
  for (const char of tag) sum += char.charCodeAt(0);
  return TAG_COLORS[sum % TAG_COLORS.length];
}

export function TagBadge({
  tag,
  className,
}: {
  tag: string;
  className?: string;
}) {
  return (
    <Badge className={cn("text-foreground", tagColor(tag), className)}>
      {tag}
    </Badge>
  );
}
