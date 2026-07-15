import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import { ArrowRight, Plus } from "lucide-react";

import { EmptyState } from "@/components/dashboard/empty-state";
import { PageHeader } from "@/components/dashboard/page-header";
import { ReviewCard } from "@/components/dashboard/review-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getDashboardStats, getRecentReviews } from "@/lib/data/reviews";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) return null; // middleware guarantees auth; belt & suspenders

  const [stats, recent] = await Promise.all([
    getDashboardStats(userId),
    getRecentReviews(userId),
  ]);

  const statCards = [
    { label: "Total reviews", value: String(stats.total) },
    { label: "Completed", value: String(stats.completed) },
    {
      label: "Average score",
      value: stats.avgScore != null ? stats.avgScore.toFixed(1) : "—",
    },
    { label: "This month", value: String(stats.thisMonth) },
  ];

  return (
    <div className="mx-auto max-w-4xl animate-in fade-in slide-in-from-bottom-2 duration-500">
      <PageHeader
        title="Overview"
        description="Your architecture reviews at a glance."
      >
        <Button asChild>
          <Link href="/dashboard/new">
            <Plus className="size-4" /> New review
          </Link>
        </Button>
      </PageHeader>

      <div className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.label}>
            <CardContent className="p-5">
              <p className="text-sm text-muted-foreground">{s.label}</p>
              <p className="mt-1 text-3xl font-semibold tracking-tight tabular-nums">
                {s.value}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-medium">Recent reviews</h2>
        {recent.length > 0 && (
          <Button variant="ghost" size="sm" asChild>
            <Link href="/dashboard/reviews">
              View all <ArrowRight className="size-3.5" />
            </Link>
          </Button>
        )}
      </div>

      {recent.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="flex flex-col gap-3">
          {recent.map((r) => (
            <ReviewCard key={r.id} review={r} />
          ))}
        </div>
      )}
    </div>
  );
}
