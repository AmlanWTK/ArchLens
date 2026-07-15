import Link from "next/link";
import { ScanSearch, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EmptyState({
  title = "No reviews yet",
  description = "Upload your first architecture diagram and get a full engineering review in under a minute.",
  showCta = true,
}: {
  title?: string;
  description?: string;
  showCta?: boolean;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-16 text-center">
      <span className="mb-4 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary">
        <ScanSearch className="size-6" />
      </span>
      <h3 className="font-medium">{title}</h3>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">
        {description}
      </p>
      {showCta && (
        <Button className="mt-6" asChild>
          <Link href="/dashboard/new">
            <Plus className="size-4" /> New review
          </Link>
        </Button>
      )}
    </div>
  );
}
