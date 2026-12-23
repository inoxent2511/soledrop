import { describe, expect, it } from "vitest"

import { hasFilters, listingHref, toListingState } from "@/features/catalog/lib/listing-url"
import { parseProductQuery } from "@/features/catalog/schemas/query"

describe("pre-loved style filter", () => {
  it("round-trips Sneakers in the listing URL and marks it as a filter", () => {
    const href = listingHref("/pre-loved", {}, { style: "sneakers" })
    const params = new URL(href, "https://soledrop.store").searchParams
    expect(parseProductQuery(params).style).toBe("sneakers")
    expect(hasFilters(toListingState({ style: params.get("style") ?? undefined }))).toBe(true)
  })

  it("ignores unknown style values", () => {
    expect(parseProductQuery(new URLSearchParams("style=other")).style).toBeUndefined()
    expect(toListingState({ style: "other" }).style).toBeUndefined()
  })
})
