import { ProductCard } from "@/features/catalog/components/product-card"
import type { CardProduct } from "@/features/catalog/types/card"

/** Home products: two visible phone cards with a swipeable rail, then desktop columns. */
export function ProductRow({ products, priority = false }: { products: CardProduct[]; priority?: boolean }) {
  return (
    <div>
      <ul className="sd-product-row home-product-row relative grid grid-cols-2 gap-2.5 overflow-x-auto p-0.5 pb-2 sm:flex sm:snap-x sm:snap-mandatory sm:gap-4" tabIndex={products.length > 2 ? 0 : undefined} aria-label="Products. Swipe horizontally to see more pairs">
        {products.map((product, index) => (
          <li key={product.id} className="min-w-0 snap-start sm:shrink-0 sm:basis-2/5 lg:basis-3/10">
            <ProductCard product={product} priority={priority && index < 2} compact />
          </li>
        ))}
      </ul>
      {products.length > 2 ? <p className="mt-1 text-right text-xs font-medium text-subtle-foreground sm:hidden">Swipe to see more <span aria-hidden="true">→</span></p> : null}
    </div>
  )
}
