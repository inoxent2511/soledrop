"use client"

import Link from "next/link"

import { buttonVariants } from "@/components/ui/button-variants"
import { FiltersPanel } from "@/features/catalog/components/filters-panel"
import { InfiniteProductList } from "@/features/catalog/components/infinite-product-list"
import { hasFilters, listingHref, type ListingState } from "@/features/catalog/lib/listing-url"
import type { CardProduct } from "@/features/catalog/types/card"
import type { FilterOptions } from "@/features/catalog/types/filters"
import type { ProductPage } from "@/server/catalog/types"
import { cn } from "@/lib/utils"

export type KindTabId = "new" | "preloved"

export type KindTab = {
  id: KindTabId
  label: string
  total: number
  seeAllHref: string
  emptyText: string
}

export type KindTabsPage = {
  pathname: string
  label: string
  emptyTitle: string
}

/** New Arrivals and Sale share the catalogue filters within each product-kind tab. */
export function KindTabs({ page, tabs, active, state, results, filters, cards }: {
  page: KindTabsPage
  tabs: KindTab[]
  active: KindTabId
  state: ListingState
  results: ProductPage
  filters: FilterOptions
  cards: CardProduct[]
}) {
  const selected = tabs.find((tab) => tab.id === active)!
  const params = new URLSearchParams(listingHref(page.pathname, state, { kind: active, page: null }).split("?")[1] ?? "")
  params.delete("view")
  params.set("sort", state.sort?.[0] ?? "newest")
  params.set("pageSize", "12")
  if (page.pathname === "/sale" || active === "new") {
    params.set("collection", page.pathname === "/sale" ? "sale" : "new-arrivals")
  }
  const endpoint = `/api/storefront/products?${params}`
  const filtered = hasFilters(state)

  return <div className="flex flex-col gap-5 md:gap-8">
    <nav aria-label={`${page.label} product type`} className="flex rounded-full border border-border bg-background p-1 md:self-start">
      {tabs.map((tab) => {
        const current = tab.id === active
        return <Link
          key={tab.id}
          href={listingHref(page.pathname, state, {
            kind: tab.id === "new" ? "new" : null,
            style: tab.id === "new" ? null : state.style ?? null,
            condition: tab.id === "new" ? null : state.condition ?? null,
          })}
          scroll={false}
          aria-current={current ? "page" : undefined}
          className={cn(
            "flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-14 font-bold whitespace-nowrap transition-colors sm:px-3 sm:text-16 md:min-w-50 md:flex-none md:gap-3 md:px-6 md:text-18",
            current ? "bg-foreground text-background" : "text-subtle-foreground hover:text-foreground",
          )}
        >
          {tab.label}
          <span className={cn(
            "flex h-7 min-w-9 items-center justify-center rounded-full px-2 text-14 font-bold tabular-nums",
            current ? "bg-brand text-brand-foreground" : "bg-well text-subtle-foreground",
          )}>
            {tab.total}<span className="sr-only"> pairs</span>
          </span>
        </Link>
      })}
    </nav>

    <div className="sd-catalog-listing grid items-start gap-6 lg:grid-cols-listing lg:gap-8 3xl:gap-11">
      <FiltersPanel pathname={page.pathname} state={state} options={filters} />
      {cards.length === 0 ? <div className="flex flex-col items-start gap-6 rounded-xl border-2 border-border bg-background p-8 md:p-12">
        <p role="status" className="text-28 font-extrabold uppercase md:text-40">{filtered ? "No pairs found" : page.emptyTitle}</p>
        <p className="max-w-130 text-18 text-subtle-foreground">{filtered ? "Nothing matches every filter you picked. Remove one or clear them all to see more pairs." : selected.emptyText}</p>
        <Link href={filtered ? listingHref(page.pathname, state, { style: null, gender: null, size: null, brand: null, min: null, max: null, condition: null }) : selected.seeAllHref} className={cn(buttonVariants({ tone: "ink-light", size: "md" }), "rounded-md")}>
          {filtered ? "Clear filters" : `Browse ${selected.label}`}
        </Link>
      </div> : <InfiniteProductList
        key={endpoint}
        initialItems={cards}
        initialPage={results.page}
        initialPageCount={results.pageCount}
        initialTotal={results.total}
        endpoint={endpoint}
        className="catalog-card-grid grid w-full grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5 xl:grid-cols-3 2xl:grid-cols-4"
      />}
    </div>
  </div>
}
