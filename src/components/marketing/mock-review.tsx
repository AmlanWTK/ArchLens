import { Star, TriangleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";

function Stars({ filled }: { filled: number }) {
  return (
    <span className="flex gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={
            i < filled
              ? "size-3.5 fill-amber-400 text-amber-400"
              : "size-3.5 text-muted-foreground/40"
          }
        />
      ))}
    </span>
  );
}

/** Stylized example of a review — the product "screenshot". */
export function MockReview() {
  return (
    <div className="glass mx-auto w-full max-w-3xl rounded-2xl p-6 shadow-2xl shadow-indigo-500/10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Overall score</p>
          <p className="text-4xl font-semibold tracking-tight">
            9.1<span className="text-lg text-muted-foreground"> / 10</span>
          </p>
        </div>
        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm sm:grid-cols-3">
          {(
            [
              ["Scalability", 5],
              ["Reliability", 4],
              ["Security", 5],
              ["Performance", 4],
              ["Maintainability", 4],
              ["Cost", 3],
            ] as const
          ).map(([label, stars]) => (
            <div key={label} className="flex items-center justify-between gap-3">
              <span className="text-muted-foreground">{label}</span>
              <Stars filled={stars} />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-5 border-t pt-4">
        <p className="mb-2 flex items-center gap-1.5 text-sm font-medium">
          <TriangleAlert className="size-4 text-warning" /> Detected issues
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            "Database is a single point of failure",
            "API has no caching layer",
            "Missing message queue",
            "No retry mechanism",
          ].map((issue) => (
            <Badge key={issue} variant="secondary" className="font-normal">
              {issue}
            </Badge>
          ))}
        </div>
      </div>
    </div>
  );
}
