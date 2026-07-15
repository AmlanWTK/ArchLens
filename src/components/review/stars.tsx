import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

export function Stars({
  filled,
  className,
}: {
  filled: number;
  className?: string;
}) {
  return (
    <span
      className={cn("flex gap-0.5", className)}
      role="img"
      aria-label={`${filled} out of 5 stars`}
    >
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={
            i < filled
              ? "size-4 fill-amber-400 text-amber-400"
              : "size-4 text-muted-foreground/30"
          }
        />
      ))}
    </span>
  );
}
