import type { ContentBlock } from "@/server/content/types"

export const storyDefaults = {
  beginning:
    "Sole Drop grew from a simple idea: finding a good pair should feel exciting, not difficult or out of reach. We wanted one place where people could explore footwear that suits their day, their style and their budget.",
  secondJourney:
    "Some pairs still have plenty of life ahead of them. Bringing pre-loved footwear alongside brand-new finds gives people more ways to find the right fit and gives a good pair another chance to be worn.",
  ahead:
    "We are still building the Sole Drop story. As the collection grows, we want to keep making it easier to see the details, choose with confidence and find footwear that feels right for your next step.",
} as const

export type StoryCopyKey = keyof typeof storyDefaults

const blockTitle = (key: StoryCopyKey) => `our-story:${key}`

/** Store the three editable story passages in the page's existing content record. */
export function storyCopy(blocks: ContentBlock[], key: StoryCopyKey): string {
  const block = blocks.find((entry) => entry.type === "callout" && entry.title === blockTitle(key))
  return block?.type === "callout" && block.text.trim() ? block.text : storyDefaults[key]
}

export function storyInputCopy(blocks: ContentBlock[], key: StoryCopyKey): string {
  const block = blocks.find((entry) => entry.type === "callout" && entry.title === blockTitle(key))
  return block?.type === "callout" ? block.text : storyDefaults[key]
}

export function updateStoryCopy(blocks: ContentBlock[], key: StoryCopyKey, text: string): ContentBlock[] {
  const title = blockTitle(key)
  const updated: ContentBlock = { type: "callout", title, text }
  return blocks.some((entry) => entry.type === "callout" && entry.title === title)
    ? blocks.map((entry) => (entry.type === "callout" && entry.title === title ? updated : entry))
    : [...blocks, updated]
}
