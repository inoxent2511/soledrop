import { describe, expect, it } from "vitest"

import { listingHref, toListingState } from "@/features/catalog/lib/listing-url"
import { parseProductQuery } from "@/features/catalog/schemas/query"

describe("listing size filters", () => {
  it("keeps every stored EU size label through the listing URL", () => {
    const sizes = ["37.3", "44.6", "42", "42.5", "44 2/3"]
    const href = listingHref("/pre-loved", {}, { size: sizes })
    const params = new URL(href, "https://soledrop.store").searchParams

    expect(parseProductQuery(params).sizes).toEqual(sizes)
    expect(toListingState({ size: params.get("size") ?? undefined }).size).toEqual(sizes)
  })

  it("ignores values longer than the product editor permits", () => {
    expect(parseProductQuery(new URLSearchParams("size=37.3,123456789")).sizes).toEqual(["37.3"])
  })
})
