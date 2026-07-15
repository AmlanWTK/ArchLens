import { notFound } from "next/navigation";
import { auth } from "@clerk/nextjs/server";

import { DeleteReviewButton } from "@/components/dashboard/delete-review-button";
import { PageHeader } from "@/components/dashboard/page-header";
import { StatusBadge } from "@/components/dashboard/review-card";
import { AnalysisRunner } from "@/components/review/analysis-runner";
import { DownloadPdfButton } from "@/components/review/download-pdf-button";
import { ReviewReport } from "@/components/review/report";
import { Card, CardContent } from "@/components/ui/card";
import { getReviewById } from "@/lib/data/reviews";
import { formatDate } from "@/lib/utils";
import { reviewResultSchema } from "@/types/review";

export const metadata = { title: "Review" };

export default async function ReviewDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { userId } = await auth();
  if (!userId) return null;

  const review = await getReviewById(userId, id);
  if (!review) notFound();

  // Validate the stored JSON before trusting it in the UI
  const parsed =
    review.status === "COMPLETED"
      ? reviewResultSchema.safeParse(review.result)
      : null;

  return (
    <div className="mx-auto max-w-5xl animate-in fade-in slide-in-from-bottom-2 duration-500">
      <PageHeader
        title={review.title}
        description={`${review.sourceType} · ${formatDate(review.createdAt)}`}
      >
        <div className="flex items-center gap-2">
          <StatusBadge status={review.status} />
          {review.status === "COMPLETED" && parsed?.success && (
            <DownloadPdfButton
              id={review.id}
              title={review.title}
              originalMermaid={parsed.data.originalMermaid}
              improvedMermaid={parsed.data.improvedMermaid}
            />
          )}
          <DeleteReviewButton
            id={review.id}
            title={review.title}
            redirectTo="/dashboard/reviews"
          />
        </div>
      </PageHeader>

      {review.status === "COMPLETED" ? (
        parsed?.success ? (
          <ReviewReport result={parsed.data} />
        ) : (
          <Card className="border-destructive/40">
            <CardContent className="p-6 text-sm text-muted-foreground">
              This review&apos;s stored result is in an unexpected format and
              can&apos;t be displayed. Please create a new review.
            </CardContent>
          </Card>
        )
      ) : (
        <AnalysisRunner
          id={review.id}
          status={review.status}
          error={review.error}
        />
      )}

      {/* Original input, collapsed out of the way */}
      <details className="group mt-6">
        <summary className="cursor-pointer text-sm text-muted-foreground transition-colors hover:text-foreground">
          View uploaded input
        </summary>
        <Card className="mt-3">
          <CardContent className="p-6">
            {review.sourceType === "MERMAID" ? (
              <pre className="max-h-96 overflow-auto rounded-lg bg-secondary p-4 font-mono text-xs leading-relaxed">
                {review.mermaidSource}
              </pre>
            ) : review.sourceType === "PDF" ? (
              <a
                href={review.fileUrl ?? "#"}
                target="_blank"
                rel="noreferrer"
                className="text-sm text-primary underline underline-offset-4"
              >
                {review.fileName ?? "View uploaded PDF"}
              </a>
            ) : (
              review.fileUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={review.fileUrl}
                  alt={`Architecture diagram: ${review.title}`}
                  className="max-h-[480px] w-auto rounded-lg border"
                />
              )
            )}
          </CardContent>
        </Card>
      </details>
    </div>
  );
}
