import { describe, expect, it } from "vitest"

import { homeInput } from "@/features/admin/content/home-schema"
import { emptyHome } from "@/server/content/home-types"

const pick = (n: number) => ({ id: "00000000-0000-4000-8000-" + String(n).padStart(12, "0"), title: "Shoe " + n })

describe("homepage Pre-Loved picks", () => {
  it("keeps existing homepages on automatic selection", () => {
    expect(homeInput.parse(emptyHome).newArrivalPreloved).toEqual([])
  })

  it("accepts up to five different ordered pairs", () => {
    const chosen = [pick(3), pick(1), pick(2), pick(4), pick(5)]
    expect(homeInput.parse({ ...emptyHome, newArrivalPreloved: chosen }).newArrivalPreloved).toEqual(chosen)
    expect(homeInput.safeParse({ ...emptyHome, newArrivalPreloved: [...chosen, pick(6)] }).success).toBe(false)
    expect(homeInput.safeParse({ ...emptyHome, newArrivalPreloved: [pick(1), pick(1)] }).success).toBe(false)
  })
})
