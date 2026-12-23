/** Pre-loved storefront style. Existing pairs without the reserved tag remain Sports Shoes. */
export const SNEAKERS_STYLE_TAG = "footwear-style:sneakers"

export const FOOTWEAR_STYLES = ["sports", "sneakers"] as const
export type FootwearStyle = (typeof FOOTWEAR_STYLES)[number]

export function footwearStyle(tags: string[]): FootwearStyle {
  return tags.includes(SNEAKERS_STYLE_TAG) ? "sneakers" : "sports"
}
