import Link from "next/link";
import { Suspense } from "react";
import { auth } from "@clerk/nextjs/server";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { DeleteReviewButton } from "@/components/dashboard/delete-review-button";
import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { ReviewCard } from "@/components/dashboard/review-card";
import { SearchInput } from "@/components/dashboard/search-input";
import { Button } from "@/components/ui/button";
import { searchReviews } from "@/lib/data/reviews";

export const metadata = { title: "History" };

const PAGE_SIZE = 10;

function pageHref(q: string, page: number) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return `/dashboard/reviews${qs ? `?${qs}` : ""}`;
}

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const { q = "", page: pageParam } = await searchParams;
  const requestedPage = Math.max(1, Number.parseInt(pageParam ?? "1", 10) || 1);

  const { userId } = await auth();
  if (!userId) return null;

  const { items, total, pageCount } = await searchReviews(
    userId,
    q,
    requestedPage,
    PAGE_SIZE
  );
  const page = Math.min(requestedPage, pageCount);

  return (
    <div className="mx-auto max-w-4xl animate-in fade-in slide-in-from-bottom-2 duration-500">
      <PageHeader title="History" description={`${total} review${total === 1 ? "" : "s"} total.`}>
        <Suspense>
          <SearchInput />
        </Suspense>
      </PageHeader>

      {items.length === 0 ? (
        q ? (
          <EmptyState
            title="No matches"
            description={`No reviews found for "${q}". Try a different search.`}
            showCta={false}
          />
        ) : (
          <EmptyState />
        )
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {items.map((r) => (
              <ReviewCard
                key={r.id}
                review={r}
                action={<DeleteReviewButton id={r.id} title={r.title} />}
              />
            ))}
          </div>

          {pageCount > 1 && (
            <div className="mt-6 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Page {page} of {pageCount}
              </p>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" disabled={page <= 1} asChild={page > 1}>
                  {page > 1 ? (
                    <Link href={pageHref(q, page - 1)}>
                      <ChevronLeft className="size-4" /> Previous
                    </Link>
                  ) : (
                    <span className="flex items-center gap-1">
                      <ChevronLeft className="size-4" /> Previous
                    </span>
                  )}
                </Button>
                <Button variant="outline" size="sm" disabled={page >= pageCount} asChild={page < pageCount}>
                  {page < pageCount ? (
                    <Link href={pageHref(q, page + 1)}>
                      Next <ChevronRight className="size-4" />
                    </Link>
                  ) : (
                    <span className="flex items-center gap-1">
                      Next <ChevronRight className="size-4" />
                    </span>
                  )}
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
