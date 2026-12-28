"use client"

import Link from "next/link"
import { useId, useState } from "react"

import { CONDITION_BADGE_TONES } from "@/features/catalog/lib/condition-grades"
import type { CardProduct } from "@/features/catalog/types/card"
import { conditionLabel, formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

export const KIND_BADGE = {
  new: { label: "Brand New", className: "bg-brand text-brand-foreground" },
  preloved: { label: "Pre-Loved", className: "bg-background text-foreground" },
} as const

/** Product facts for each Featured Drop; the carousel and admin-selected picks supply the products. */
export function FeaturedBuyBox({
  product,
  description,
}: {
  product: CardProduct
  description: string
}) {
  const sizeGroupName = useId()
  const availableSizes = product.sizes.filter((size) => size.available)
  const [selectedSize, setSelectedSize] = useState<string | null>(null)
  const tagSize = availableSizes[0] ?? product.sizes[0]
  const discount = product.price.discountPercent
  const trimmedDescription = description.trim()
  const rawDetail = trimmedDescription.toLowerCase().startsWith(product.title.toLowerCase())
    ? trimmedDescription.slice(product.title.length).replace(/^[\s—–:.-]+/, "")
    : trimmedDescription
  const detail = rawDetail.charAt(0).toUpperCase() + rawDetail.slice(1)

  return (
    <div className="sd-featured-buy-box flex w-full min-w-0 flex-col">
      <div className="sd-featured-copy">
        <p className="sd-featured-eyebrow">
          {product.kind === "new" ? "Brand new pick" : "Pre-loved pick"}
        </p>
        <h2>{product.title}</h2>
        {detail ? <p className="sd-featured-description">{detail}</p> : null}
      </div>

      <div className="sd-featured-purchase">
        <div className="sd-featured-price" aria-label="Featured price">
          <strong>{formatPrice(product.price.amount, product.price.currency)}</strong>
          {product.price.compareAt ? (
            <s>
              <span className="sr-only">Was </span>
              {formatPrice(product.price.compareAt, product.price.currency)}
            </s>
          ) : null}
          {discount ? <span className="sd-featured-discount">{discount}% OFF</span> : null}
        </div>

        {product.kind === "new" ? (
          availableSizes.length ? (
            <fieldset className="sd-featured-size">
              <legend>Available sizes (EU)</legend>
              <div className="sd-featured-size-grid">
                {availableSizes.map((size) => (
                  <label key={size.variantId}>
                    <input
                      type="radio"
                      name={sizeGroupName}
                      value={size.variantId}
                      checked={selectedSize === size.variantId}
                      onChange={() => setSelectedSize(size.variantId)}
                      className="peer sr-only"
                    />
                    <span>{size.eu}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ) : (
            <p className="sd-featured-stock">Sold out</p>
          )
        ) : (
          <>
            {tagSize ? (
              <div className="sd-featured-tag-size">
                <p className="sd-featured-fact-label">Tag size</p>
                <dl className="sd-featured-tag-size-grid">
                  <div><dt>EUR</dt><dd>{tagSize.eu}</dd></div>
                  <div><dt>UK</dt><dd>{tagSize.uk}</dd></div>
                  <div><dt>US</dt><dd>{tagSize.us}</dd></div>
                </dl>
              </div>
            ) : null}
            {product.condition ? (
              <div className="sd-featured-condition">
                <p className="sd-featured-fact-label">Condition</p>
                <span className={cn("sd-featured-condition-grade inline-flex items-center border font-semibold", CONDITION_BADGE_TONES[product.condition], `sd-condition-${product.condition}`)}>
                  {conditionLabel(product.condition)}
                </span>
              </div>
            ) : null}
          </>
        )}
      </div>

      <Link className="sd-featured-link" href={`/products/${product.slug}`}>
        <span>Shop featured drop</span>
        <span aria-hidden="true">→</span>
        <span className="sr-only">: {product.title}</span>
      </Link>
    </div>
  )
}
