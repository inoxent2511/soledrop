import Link from "next/link"

import { buttonVariants } from "@/components/ui/button-variants"
import { InfiniteProductList } from "@/features/catalog/components/infinite-product-list"
import type { ListingView } from "@/features/catalog/components/listing-toolbar"
import { listingHref, type ListingState } from "@/features/catalog/lib/listing-url"
import type { CardProduct } from "@/features/catalog/types/card"
import { cn } from "@/lib/utils"

type ProductResultsProps = {
  pathname: string
  state: ListingState
  view: ListingView
  products: CardProduct[]
  total: number
  page: number
  pageCount: number
  filtered: boolean
}

/** The listing's product grid (3 × 400 px columns at 1920), its list view, empty state and pages. */
export function ProductResults({ pathname, state, view, products, total, page, pageCount, filtered }: ProductResultsProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-start gap-6 rounded-xl border-2 border-border bg-background p-8 md:p-12">
        <p role="status" className="text-28 font-extrabold uppercase md:text-40">
          No pairs found
        </p>
        <p className="max-w-130 text-18 text-subtle-foreground">
          {filtered ? "Nothing matches every filter you picked. Remove one or clear them all to see more pairs." : "This collection is empty right now — new drops land every week."}
        </p>
        <Link
          href={filtered ? listingHref(pathname, state, { style: null, gender: null, size: null, brand: null, min: null, max: null, condition: null }) : "/new-arrivals"}
          className={cn(buttonVariants({ tone: "ink-light", size: "md" }), "rounded-md")}
        >
          {filtered ? "Clear filters" : "See new arrivals"}
        </Link>
      </div>
    )
  }

  const params = new URLSearchParams(listingHref(pathname, state, { page: null }).split("?")[1] ?? "")
  params.delete("view")
  if (pathname.startsWith("/collections/")) params.set("collection", pathname.slice("/collections/".length))
  if (pathname === "/pre-loved") params.set("collection", "pre-loved")
  const endpoint = `/api/storefront/products?${params}`

  return <div className="flex flex-col gap-5">
    <InfiniteProductList
      key={`${endpoint}:${page}:${view}`}
      initialItems={products}
      initialPage={page}
      initialPageCount={pageCount}
      initialTotal={total}
      endpoint={endpoint}
      className={cn("sd-results-grid grid gap-3 md:gap-5", view === "grid" ? "catalog-card-grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" : "grid-cols-1")}
      layout={view === "list" ? "row" : "grid"}
    />
  </div>
}
