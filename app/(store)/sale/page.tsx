import type { Metadata } from "next"

import { Container } from "@/components/shared/container"
import { CollectionBanner } from "@/features/catalog/components/collection-banner"
import { KindTabs, type KindTab, type KindTabsPage } from "@/features/catalog/components/kind-tabs"
import { toCardProduct } from "@/features/catalog/types/card"
import type { ProductPage } from "@/server/catalog/types"
import { saleData } from "@/server/storefront"

const PATHNAME = "/sale"

type Props = { searchParams: Promise<{ tab?: string | string[] }> }

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value)

const TABS_PAGE: KindTabsPage = {
  pathname: PATHNAME,
  idPrefix: "sale",
  label: "Sale",
  emptyTitle: "No markdowns right now",
}

const emptyText = (noun: string) => `Discounted ${noun} pairs show up here the moment they're marked down. Until then, browse everything in stock.`

export const metadata: Metadata = {
  title: "Sale",
  description: "Marked-down brand-new and pre-loved pairs at Soledrop, while sizes last.",
  alternates: { canonical: PATHNAME },
}

/**
 * Sale (D-053): its own page, like New Arrivals, rather than a nav dropdown. Every pair priced below
 * its compare-at price, new or pre-loved, under Brand New and Pre-Loved tabs; no filters.
 */
export default async function SalePage({ searchParams }: Props) {
  const params = await searchParams
  const initialTab = first(params.tab) === "preloved" ? "preloved" : "new"
  const { collection, brandNew, preloved } = await saleData()
  const cards = (page: ProductPage) => page.items.map(toCardProduct)

  const tabs: KindTab[] = [
    { id: "new", label: "Brand New", total: brandNew.total, cards: cards(brandNew), pageCount: brandNew.pageCount, endpoint: "/api/storefront/products?collection=sale&kind=new&sort=newest&pageSize=12", seeAllHref: "/collections/brand-new", emptyText: emptyText("brand-new") },
    { id: "preloved", label: "Pre-Loved", total: preloved.total, cards: cards(preloved), pageCount: preloved.pageCount, endpoint: "/api/storefront/products?collection=sale&kind=preloved&sort=newest&pageSize=12", seeAllHref: "/pre-loved", emptyText: emptyText("pre-loved") },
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
        <KindTabs page={TABS_PAGE} tabs={tabs} initialTab={initialTab} />
      </Container>
    </div>
  )
}
