import Link from "next/link";
import { FileImage, FileText, GitBranch, ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { ReviewListItem } from "@/lib/data/reviews";
import { formatDate } from "@/lib/utils";

const sourceIcon = {
  PNG: FileImage,
  JPG: FileImage,
  PDF: FileText,
  MERMAID: GitBranch,
} as const;

export function StatusBadge({ status }: { status: ReviewListItem["status"] }) {
  switch (status) {
    case "COMPLETED":
      return <Badge variant="success">Completed</Badge>;
    case "FAILED":
      return <Badge variant="destructive">Failed</Badge>;
    case "PROCESSING":
      return <Badge variant="warning">Processing</Badge>;
    default:
      return <Badge variant="secondary">Pending</Badge>;
  }
}

export function ReviewCard({
  review,
  action,
}: {
  review: ReviewListItem;
  /** Optional trailing element (e.g. a delete button), rendered outside the link. */
  action?: React.ReactNode;
}) {
  const Icon = sourceIcon[review.sourceType];

  return (
    <div className="group flex items-center gap-2 rounded-xl border bg-card p-4 pr-3 transition-all hover:border-primary/40 hover:shadow-md hover:shadow-indigo-500/5">
      <Link
        href={`/dashboard/reviews/${review.id}`}
        className="flex min-w-0 flex-1 items-center gap-4"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-medium">{review.title}</p>
          <p className="text-xs text-muted-foreground">
            {review.sourceType} · {formatDate(review.createdAt)}
          </p>
        </div>
        {review.overallScore != null && (
          <span className="shrink-0 text-lg font-semibold tabular-nums">
            {review.overallScore.toFixed(1)}
            <span className="text-xs font-normal text-muted-foreground">
              /10
            </span>
          </span>
        )}
        <StatusBadge status={review.status} />
        <ChevronRight className="size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5" />
      </Link>
      {action}
    </div>
  );
}
