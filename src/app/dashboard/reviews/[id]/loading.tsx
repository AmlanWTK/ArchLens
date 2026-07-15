import { Skeleton } from "@/components/ui/skeleton";

export default function ReviewDetailLoading() {
  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-6 flex items-end justify-between">
        <div>
          <Skeleton className="h-8 w-64" />
          <Skeleton className="mt-2 h-4 w-40" />
        </div>
        <Skeleton className="h-6 w-24 rounded-full" />
      </div>
      <Skeleton className="h-80 rounded-xl" />
    </div>
  );
}
