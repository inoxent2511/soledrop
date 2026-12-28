"use client"

import Link from "next/link"
import { useId, useState } from "react"

import type { CardProduct } from "@/features/catalog/types/card"
import { formatPrice } from "@/lib/format"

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
  const selectId = useId()
  const availableSizes = product.sizes.filter((size) => size.available)
  const [selectedSize, setSelectedSize] = useState(availableSizes[0]?.variantId ?? "")
  const previewSize = product.sizes[0]?.eu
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
            <div className="sd-featured-size">
              <label htmlFor={selectId}>Available sizes (EU)</label>
              <select
                id={selectId}
                value={selectedSize}
                onChange={(event) => setSelectedSize(event.target.value)}
              >
                {availableSizes.map((size) => (
                  <option key={size.variantId} value={size.variantId}>
                    EU {size.eu}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <p className="sd-featured-stock">Sold out</p>
          )
        ) : previewSize ? (
          <div className="sd-featured-size">
            <span className="sd-featured-size-label">Preview size (EU)</span>
            <span className="sd-featured-size-chip">{previewSize}</span>
          </div>
        ) : null}
      </div>

      <Link className="sd-featured-link" href={`/products/${product.slug}`}>
        <span>Shop featured drop</span>
        <span aria-hidden="true">→</span>
        <span className="sr-only">: {product.title}</span>
      </Link>
    </div>
  )
}
