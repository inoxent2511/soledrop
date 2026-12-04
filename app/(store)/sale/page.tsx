import type { Metadata } from "next"

import { Container } from "@/components/shared/container"
import { CollectionBanner } from "@/features/catalog/components/collection-banner"
import { KindTabs, type KindTab, type KindTabsPage } from "@/features/catalog/components/kind-tabs"
import { hasFilters, toListingState, type RawParams } from "@/features/catalog/lib/listing-url"
import { parseProductQuery } from "@/features/catalog/schemas/query"
import { toCardProduct } from "@/features/catalog/types/card"
import { saleData } from "@/server/storefront"

const PATHNAME = "/sale"

type Props = { searchParams: Promise<RawParams> }

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const TABS_PAGE: KindTabsPage = {
  pathname: PATHNAME,
  label: "Sale",
  emptyTitle: "No markdowns right now",
}

const emptyText = (noun: string) => `Discounted ${noun} pairs show up here the moment they're marked down. Until then, browse everything in stock.`

const baseMetadata: Metadata = {
  title: "Sale",
  description: "Marked-down brand-new and pre-loved pairs at Soledrop, while sizes last.",
  alternates: { canonical: PATHNAME },
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { ...baseMetadata, robots: hasFilters(toListingState(await searchParams)) ? { index: false, follow: true } : undefined }
}

/**
 * Sale (D-053): its own page, like New Arrivals, rather than a nav dropdown. Every pair priced below
 * its compare-at price, new or pre-loved, under Brand New and Pre-Loved tabs with shared filters.
 */
export default async function SalePage({ searchParams }: Props) {
  const params = await searchParams
  const state = toListingState(params)
  const active = state.kind?.[0] === "new" || (!state.kind && first(params.tab) === "new") ? "new" : "preloved"
  if (active === "new") state.kind = ["new"]
  const { collection, results, filters, brandNewTotal, prelovedTotal } = await saleData(active, parseProductQuery(params))

  const tabs: KindTab[] = [
    { id: "new", label: "Brand New", total: brandNewTotal, seeAllHref: "/collections/brand-new", emptyText: emptyText("brand-new") },
    { id: "preloved", label: "Pre-Loved", total: prelovedTotal, seeAllHref: "/pre-loved", emptyText: emptyText("pre-loved") },
  ]

  return (
    <div className="bg-surface">
      <Container className="flex flex-col gap-6 pt-5 pb-12 md:gap-10 md:pt-10 md:pb-16 3xl:gap-16 3xl:pt-16 3xl:pb-20">
        <CollectionBanner
          title="Sale"
          headline={["On", "Sale"]}
          description={collection?.description ?? "Marked-down pairs while sizes last."}
          image={collection?.image ?? null}
        />
        <KindTabs page={TABS_PAGE} tabs={tabs} active={active} state={state} results={results} filters={filters} cards={results.items.map(toCardProduct)} />
      </Container>
    </div>
  )
}
