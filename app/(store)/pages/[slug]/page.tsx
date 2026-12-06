import type { Metadata } from "next"
import { notFound, permanentRedirect } from "next/navigation"

import { Container } from "@/components/shared/container"
import { PageBand } from "@/components/shared/page-band"
import { Blocks } from "@/features/content/components/block-registry"
import { AboutSoleDrop } from "@/features/content/components/about-sole-drop"
import { OurStory } from "@/features/content/components/our-story"
import { formatDate } from "@/lib/format"
import { cardImage } from "@/server/catalog/types"
import { catalog } from "@/server/catalog"
import { currentStoreId } from "@/server/db/driver"
import { getContentPage, retailContext } from "@/server/storefront"

type Props = { params: Promise<{ slug: string }> }

/** Old content-page slugs → the designed pages that replaced them. */
const MOVED_PAGES: Record<string, string> = { terms: "/terms", "privacy-policy": "/privacy", shipping: "/shipping", returns: "/returns" }

/** Rendered on first visit and cached for five minutes (docs/app/caching.md). */
export const revalidate = 300

export function generateStaticParams(): { slug: string }[] {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = await getContentPage((await params).slug)
  if (!page) return {}
  if (page.slug === "about") return {
    title: page.seo.title ?? "About Sole Drop | New & Pre-Loved Shoes in Pakistan",
    description: page.seo.description ?? "Discover Sole Drop, a place for brand-new and pre-loved footwear in Pakistan. Explore the pairs, condition guide and brands in our catalogue.",
    alternates: { canonical: "/pages/about" },
    robots: page.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: "About Sole Drop | Find Your Next Pair",
      description: "Learn about Sole Drop, our new and pre-loved collections and how we describe each pre-loved pair.",
    },
  }
  if (page.slug === "our-story") return {
    title: page.seo.title ?? "Our Story | The Journey Behind Sole Drop",
    description: page.seo.description ?? (page.description && page.description !== "Why we started Sole Drop." ? page.description : "Discover the idea behind Sole Drop, why pre-loved shoes matter to us, and the journey ahead for new and pre-loved footwear in Pakistan."),
    alternates: { canonical: "/pages/our-story" },
    robots: page.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      title: "Our Story | Every Step Has a Story | Sole Drop",
      description: "A love of footwear, a simple idea and more life for good shoes. Read the story behind Sole Drop.",
    },
  }
  return {
    title: page.seo.title ?? page.title,
    description: page.seo.description ?? page.description,
    alternates: { canonical: `/pages/${page.slug}` },
    robots: page.seo.noindex ? { index: false, follow: true } : undefined,
  }
}

/**
 * Content pages (derived: About, Our Story). The inside-page
 * band, then the page's blocks rendered by the block registry in a readable column.
 */
export default async function ContentPage({ params }: Props) {
  const { slug } = await params
  // The owner's legal pages left the block system for designed pages of their own (D-054 to D-057).
  const moved = MOVED_PAGES[slug]
  if (moved) permanentRedirect(moved)
  const page = await getContentPage(slug)
  if (!page) notFound()

  if (slug === "about") {
    const service = catalog()
    const context = retailContext()
    const [brandNew, preLoved, brands] = await Promise.all([
      service.queryProducts({ kind: "new", pageSize: 5 }, context),
      service.queryProducts({ kind: "preloved", pageSize: 5 }, context),
      service.brands(currentStoreId()),
    ])
    const firstImage = (items: typeof brandNew.items) => items.map((product) => cardImage(product.images)).find((image) => image !== null) ?? null
    return <AboutSoleDrop page={page} brandNewImage={firstImage(brandNew.items)} preLovedImage={firstImage(preLoved.items)} brands={brands} />
  }

  if (slug === "our-story") {
    const service = catalog()
    const context = retailContext()
    const [preLoved, brandNew] = await Promise.all([
      service.queryProducts({ kind: "preloved", pageSize: 5 }, context),
      service.queryProducts({ kind: "new", pageSize: 5 }, context),
    ])
    const images = [...preLoved.items, ...brandNew.items].map((product) => cardImage(product.images)).filter((image) => image !== null)
    return <OurStory page={page} firstImage={images[1] ?? images[0] ?? null} secondImage={images[2] ?? images[0] ?? null} />
  }

  return (
    <>
      <PageBand display description={page.description}>
        {page.title}
      </PageBand>
      <Container className="flex justify-center pt-10 pb-20 md:pt-16 md:pb-28">
        <article className="flex w-full max-w-200 flex-col gap-8">
          <Blocks blocks={page.blocks} />
          <p className="border-t border-border pt-6 text-16 text-subtle-foreground">Last updated {formatDate(page.updatedAt)}</p>
        </article>
      </Container>
    </>
  )
}
