import Image from "next/image"
import Link from "next/link"

import { buttonVariants } from "@/components/ui/button-variants"
import { QuickAdd } from "@/features/catalog/components/quick-add"
import { CONDITION_BADGE_TONES } from "@/features/catalog/lib/condition-grades"
import type { CardProduct } from "@/features/catalog/types/card"
import { conditionLabel, formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

type ProductCardProps = {
  product: CardProduct
  priority?: boolean
  headingLevel?: "h2" | "h3"
  layout?: "grid" | "row"
  compact?: boolean
}

/**
 * Product card for Home, listings and "You may also like". New pairs offer size
 * chips and ADD TO CART; pre-loved pairs (one of a kind) show the tag size and condition and
 * link to the details page instead. `row` is the listing's list view: image beside the details.
 */
export function ProductCard({
  product,
  priority = false,
  headingLevel: Heading = "h3",
  layout = "grid",
  compact = false,
}: ProductCardProps) {
  const href = `/products/${product.slug}`
  const preloved = product.kind === "preloved"
  const tagSize = product.sizes[0]?.eu
  const row = layout === "row"

  return (
    <article
      className={cn(
        "sd-product-card flex h-full min-w-0 flex-col rounded-xl bg-background p-2.5 outline-1 outline-border md:p-3",
        compact && "max-sm:rounded-lg max-sm:p-2",
        row && "sm:flex-row sm:gap-8"
      )}
    >
      <Link
        href={href}
        tabIndex={-1}
        aria-hidden="true"
        className={cn(
          "sd-product-image relative block aspect-square overflow-hidden rounded-lg bg-well",
          row && "sm:w-60 sm:shrink-0 lg:w-91"
        )}
      >
        {product.image ? (
          <Image
            src={product.image.url}
            unoptimized={!product.image.url.startsWith("/media/")}
            alt=""
            fill
            priority={priority}
            sizes={compact ? "(min-width: 1920px) 364px, (min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 360px) 45vw, 80vw" : "(min-width: 1920px) 364px, (min-width: 1280px) 22vw, (min-width: 1024px) 30vw, (min-width: 640px) 45vw, 80vw"}
            className="object-contain transition-transform duration-300 hover:scale-105"
          />
        ) : null}
        {product.price.discountPercent ? (
          <span className={cn("absolute start-2 top-2 flex h-7 items-center justify-center rounded-full bg-lime-200 px-2 text-xs leading-none font-bold text-foreground md:start-3 md:top-3 md:text-14", compact && "max-sm:start-1.5 max-sm:top-1.5 max-sm:h-6 max-sm:px-1.5 max-sm:text-xs", !product.inStock && "max-sm:hidden")}>
            {product.price.discountPercent}% OFF
          </span>
        ) : null}
        {product.inStock ? null : (
          <span className={cn("absolute top-2 flex h-7 items-center justify-center rounded-full bg-red-700 px-2 text-xs leading-none font-bold uppercase text-white md:top-3 md:text-14", product.price.discountPercent ? "end-2 md:end-3 max-sm:start-1.5! max-sm:end-auto!" : "start-2 md:start-3", compact && "max-sm:top-1.5 max-sm:h-6 max-sm:px-1.5 max-sm:text-xs", compact && !product.price.discountPercent && "max-sm:start-1.5")}>
            Sold out
          </span>
        )}
      </Link>

      <div
        className={cn(
          "sd-product-details flex flex-1 flex-col gap-2.5 pt-3 md:gap-3 md:pt-3.5",
          compact && "max-sm:gap-1.5 max-sm:pt-2",
          row && "sm:max-w-120 sm:justify-center sm:pt-0"
        )}
      >
        <div className="flex min-h-10 items-start justify-between gap-2 max-sm:flex-col max-sm:gap-0">
          <Heading className="sd-product-name min-w-0 flex-1 text-16 leading-5 font-semibold tracking-tight-1 md:text-17 max-sm:h-8 max-sm:w-full max-sm:flex-none max-sm:text-14 max-sm:leading-4">
            <Link href={href} title={product.title} className="line-clamp-2 hover:underline">
              {product.title}
            </Link>
          </Heading>
          <p className="flex h-10 shrink-0 flex-col items-end justify-end text-end max-sm:h-5 max-sm:w-full max-sm:flex-row-reverse max-sm:items-baseline max-sm:justify-end max-sm:gap-1">
            {product.price.compareAt ? (
              <>
                <span className="sr-only">Was </span>
                <s className="text-xs font-medium text-faint-foreground">
                  {formatPrice(product.price.compareAt, product.price.currency)}
                </s>
              </>
            ) : null}
            <span className="sr-only">Price </span>
            <span className="text-18 leading-5 font-bold tracking-tight-1 max-sm:text-14">
              {formatPrice(product.price.amount, product.price.currency)}
            </span>
          </p>
        </div>

        {preloved ? (
          <>
            <div className={cn("flex min-h-7 flex-wrap items-center gap-1.5", compact && "max-sm:min-h-6 max-sm:flex-nowrap max-sm:gap-1")}>
              {tagSize ? (
                <span className={cn("flex h-7 shrink-0 items-center justify-center rounded border border-sky-200 bg-sky-100 px-2 text-14 font-semibold text-sky-950", compact && "max-sm:h-6 max-sm:px-1.5 max-sm:text-xs")}>
                  EU {tagSize}
                </span>
              ) : null}
              {product.condition ? (
                <span className={cn("flex h-7 min-w-0 items-center rounded border px-2 text-14 font-semibold", CONDITION_BADGE_TONES[product.condition], `sd-condition-${product.condition}`, compact && "max-sm:h-6 max-sm:truncate max-sm:px-1.5 max-sm:text-xs")}>
                  {conditionLabel(product.condition)}
                </span>
              ) : null}
            </div>
            <Link
              href={href}
              className={cn(
                buttonVariants({ tone: "brand", size: "card" }),
                "sd-card-cta mt-auto w-full",
                compact && "max-sm:h-10 max-sm:px-2 max-sm:text-xs"
              )}
            >
              View details<span className="sr-only">: {product.title}</span>
            </Link>
          </>
        ) : (
          <QuickAdd product={product} compact={compact} />
        )}
      </div>
    </article>
  )
}
