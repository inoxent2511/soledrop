"use client"

import { useInfiniteItems } from "@/components/shared/use-infinite-items"
import { ProductCard } from "@/features/catalog/components/product-card"
import type { CardProduct } from "@/features/catalog/types/card"
import { cn } from "@/lib/utils"

export function InfiniteProductList({
  initialItems, initialPage, initialPageCount, initialTotal, endpoint, className,
  layout = "grid", active = true,
}: {
  initialItems: CardProduct[]
  initialPage: number
  initialPageCount: number
  initialTotal: number
  endpoint: string
  className: string
  layout?: "grid" | "row"
  active?: boolean
}) {
  const { items, total, loading, error, loadNext, marker, hasMore } = useInfiniteItems({
    initialItems, initialPage, initialPageCount, initialTotal, endpoint, active,
  })

  return <>
    <p role="status" className="sr-only">Showing {items.length} of {total} pairs</p>
    <ul className={className}>
      {items.map((product, index) => <li key={product.id}>
        <ProductCard product={product} priority={index < 3} layout={layout} compact={layout === "grid"} headingLevel="h2" />
      </li>)}
    </ul>
    {hasMore ? <div ref={marker} aria-hidden="true" className="h-px" /> : null}
    {loading ? <p role="status" className="text-center text-sm text-subtle-foreground">Loading more pairs…</p> : null}
    {error ? <div className="text-center"><button type="button" onClick={() => void loadNext()} className={cn("min-h-11 rounded-lg border border-border bg-background px-5 font-bold hover:border-foreground")}>
      Couldn&apos;t load more. Try again
    </button></div> : null}
  </>
}
