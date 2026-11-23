"use client"

import { useInfiniteItems } from "@/components/shared/use-infinite-items"
import { ReviewCard } from "@/features/reviews/components/review-card"
import type { Review } from "@/server/reviews"

export function InfiniteReviews({ items: initialItems, page, pages, total }: { items: Review[]; page: number; pages: number; total: number }) {
  const { items, loading, error, loadNext, marker, hasMore } = useInfiniteItems({
    initialItems, initialPage: page, initialPageCount: pages, initialTotal: total,
    endpoint: "/api/reviews",
  })

  if (!items.length) return <p className="mt-7 rounded-xl bg-background p-8 text-17">There are no reviews yet.</p>

  return <div className="mt-7 flex flex-col gap-5">
    <p role="status" className="sr-only">Showing {items.length} of {total} reviews</p>
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {items.map((review) => <ReviewCard key={review.id} review={review} />)}
    </div>
    {hasMore ? <div ref={marker} aria-hidden="true" className="h-px" /> : null}
    {loading ? <p role="status" className="text-center text-sm text-subtle-foreground">Loading more reviews…</p> : null}
    {error ? <div className="text-center"><button type="button" onClick={() => void loadNext()} className="min-h-11 rounded-lg border border-border bg-background px-5 font-bold hover:border-foreground">
      Couldn&apos;t load more. Try again
    </button></div> : null}
  </div>
}
