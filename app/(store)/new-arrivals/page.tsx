import type { Metadata } from "next"

import { Container } from "@/components/shared/container"
import { CollectionBanner } from "@/features/catalog/components/collection-banner"
import { KindTabs, type KindTab, type KindTabsPage } from "@/features/catalog/components/kind-tabs"
import { hasFilters, toListingState, type RawParams } from "@/features/catalog/lib/listing-url"
import { parseProductQuery } from "@/features/catalog/schemas/query"
import { toCardProduct } from "@/features/catalog/types/card"
import { newArrivalsData } from "@/server/storefront"

const PATHNAME = "/new-arrivals"
const DESCRIPTION = "Fresh releases and verified pre-loved pairs, every week."

type Props = { searchParams: Promise<RawParams> }

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const TABS_PAGE: KindTabsPage = {
  pathname: PATHNAME,
  label: "New arrivals",
  emptyTitle: "Nothing new just yet",
}

const emptyText = (noun: string) => `New ${noun} pairs land every week. Check back soon, or browse everything in stock.`

const baseMetadata: Metadata = {
  title: "New Arrivals",
  description: "The newest brand-new releases and verified pre-loved pairs at Soledrop, every week.",
  alternates: { canonical: PATHNAME },
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  return { ...baseMetadata, robots: hasFilters(toListingState(await searchParams)) ? { index: false, follow: true } : undefined }
}

/**
 * New Arrivals (D-052): its own page rather than a nav dropdown. The banner, then Brand New and
 * Pre-Loved tabs each show the shared catalogue filters and the newest pairs in their scope.
 */
export default async function NewArrivalsPage({ searchParams }: Props) {
  const params = await searchParams
  const state = toListingState(params)
  const active = state.kind?.[0] === "new" || (!state.kind && first(params.tab) === "new") ? "new" : "preloved"
  if (active === "new") state.kind = ["new"]
  const { collection, results, filters, brandNewTotal, prelovedTotal } = await newArrivalsData(active, parseProductQuery(params))

  const tabs: KindTab[] = [
    { id: "new", label: "Brand New", total: brandNewTotal, seeAllHref: "/collections/new-arrivals?kind=new", emptyText: emptyText("brand-new") },
    { id: "preloved", label: "Pre-Loved", total: prelovedTotal, seeAllHref: "/pre-loved?sort=newest", emptyText: emptyText("pre-loved") },
  ]

  return (
    <div className="bg-surface">
      <Container className="flex flex-col gap-6 pt-5 pb-12 md:gap-10 md:pt-10 md:pb-16 3xl:gap-16 3xl:pt-16 3xl:pb-20">
        <CollectionBanner
          title="New Arrivals"
          headline={["New", "Arrivals"]}
          description={DESCRIPTION}
          image={collection?.image ?? null}
        />
        <KindTabs page={TABS_PAGE} tabs={tabs} active={active} state={state} results={results} filters={filters} cards={results.items.map(toCardProduct)} />
      </Container>
    </div>
  )
}
