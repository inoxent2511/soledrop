"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { useId, useState } from "react"

import { ApiError } from "@/api/http"
import { buttonVariants } from "@/components/ui/button-variants"
import { ConditionDialog } from "@/features/catalog/components/condition-dialog"
import { CONDITION_GUIDE } from "@/features/catalog/lib/condition-grades"
import { QuantityStepper } from "@/features/catalog/components/quantity-stepper"
import { SizePicker } from "@/features/catalog/components/size-picker"
import { useAddToCart } from "@/hooks/api/cart/useCartMutations"
import type { ConditionGrade } from "@/server/catalog/types"
import { cn } from "@/lib/utils"

const MAX_PER_ORDER = 10

export type BuyBoxSize = { variantId: string; eu: string; uk: string; us: string; stock: number }

type ProductBuyBoxProps = {
  title: string
  kind: "new" | "preloved"
  sizes: BuyBoxSize[]
  condition: ConditionGrade | null
}

/**
 * The product page's purchase controls. New pairs: EU size chips, quantity (bounded by stock) and
 * SIZE GUIDE. Pre-loved pairs are one of a kind, so the tag size and condition grade are shown as
 * facts instead of choices. ADD TO CART stays on the page; BUY NOW adds and goes to checkout.
 */
export function ProductBuyBox({ title, kind, sizes, condition }: ProductBuyBoxProps) {
  const id = useId()
  const router = useRouter()
  const preloved = kind === "preloved"
  const [variantId, setVariantId] = useState<string | null>(preloved || sizes.length === 1 ? (sizes[0]?.variantId ?? null) : null)
  const [quantity, setQuantity] = useState(1)
  const [status, setStatus] = useState<{ tone: "error" | "ok"; text: string } | null>(null)
  const add = useAddToCart()
  const selected = sizes.find((size) => size.variantId === variantId) ?? null
  const inStock = sizes.some((size) => size.stock > 0)
  const max = Math.max(1, Math.min(MAX_PER_ORDER, selected ? selected.stock : MAX_PER_ORDER))

  function submit(then: "stay" | "checkout") {
    if (!variantId) {
      setStatus({ tone: "error", text: "Choose your size first." })
      return
    }
    add.mutate(
      { variantId, quantity, openDrawer: then === "stay" },
      {
        onSuccess: () => {
          if (then === "checkout") router.push("/checkout")
          else setStatus({ tone: "ok", text: `Added ${quantity} × ${title} to your bag.` })
        },
        onError: (error) => setStatus({ tone: "error", text: error instanceof ApiError ? error.message : "Couldn't add this pair. Try again." }),
      },
    )
  }

  return (
    <div className={cn("flex flex-col", preloved ? "sd-preloved-buybox" : "sd-new-buybox")}>
      {preloved ? (
        <div className="sd-preloved-buy-controls">
          {selected ? (
            <div className="sd-preloved-size-control">
              <div className="sd-preloved-control-heading"><span>Tag size</span><Link href="/size-guide">Size guide ↗</Link></div>
              <dl className="sd-preloved-size-grid">
                <div><dt>EUR</dt><dd>{selected.eu}</dd></div>
                <div><dt>UK</dt><dd>{selected.uk}</dd></div>
                <div><dt>US</dt><dd>{selected.us}</dd></div>
              </dl>
            </div>
          ) : null}
          {condition ? (
            <section className="sd-preloved-condition-control" aria-labelledby={`${id}-condition-title`}>
              <div className="sd-preloved-control-heading">
                <h2 id={`${id}-condition-title`}>Condition</h2>
                <Link href="/condition-guide">Condition guide ↗</Link>
              </div>
              <div className="sd-preloved-condition-card">
                <ConditionDialog grade={condition} />
                <div>
                  <p>{CONDITION_GUIDE.find((entry) => entry.grade === condition)?.text}</p>
                </div>
              </div>
            </section>
          ) : null}
        </div>
      ) : (
        <div className="sd-new-buy-controls">
          <div className="sd-new-size-control">
            <div className="sd-new-size-heading">
              <span>Select size (EU)</span>
            </div>
            <SizePicker
              legend="Select size (EU)"
              legendClassName="sr-only"
              variant="pdp"
              options={sizes.map((size) => ({ variantId: size.variantId, label: size.eu, available: size.stock > 0 }))}
              value={variantId}
              onChange={(next) => {
                setVariantId(next)
                setQuantity(1)
                setStatus(null)
              }}
              invalid={status?.tone === "error" && !variantId}
              describedBy={`${id}-status`}
            />
          </div>
          <div className="sd-new-quantity-control">
            <p>Quantity</p>
            <QuantityStepper value={quantity} max={max} onChange={setQuantity} disabled={!inStock} />
          </div>
        </div>
      )}

      <div className="sd-new-actions">
        <button
          type="button"
          onClick={() => submit("stay")}
          disabled={!inStock || add.isPending}
          className={cn(buttonVariants({ tone: "brand", size: "xl" }), "w-full", inStock && !add.isPending && "product-cart-shimmer")}
        >
          <span className="relative z-10">
            {!inStock ? "Sold out" : add.isPending ? "Adding…" : "Add to cart"}
          </span>
        </button>
        <div>
          <button
            type="button"
            onClick={() => submit("checkout")}
            disabled={!inStock || add.isPending}
            className={cn(buttonVariants({ tone: "ink-light", size: "xl" }), "w-full 3xl:w-200")}
          >
            Buy now
          </button>
        </div>
        <p id={`${id}-status`} role="status" aria-live="polite" className={cn("text-16 font-semibold empty:hidden md:text-18", status?.tone === "ok" ? "text-success" : "text-destructive")}>
          {status ? (
            <>
              {status.text}{" "}
              {status.tone === "ok" ? (
                <Link href="/cart" className="underline underline-offset-4">
                  View bag
                </Link>
              ) : null}
            </>
          ) : null}
        </p>
      </div>
    </div>
  )
}
