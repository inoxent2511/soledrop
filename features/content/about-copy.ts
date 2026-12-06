import type { ContentBlock } from "@/server/content/types"

export const aboutDefaults = {
  story:
    "We are a Pakistan-based online footwear store bringing brand-new and pre-loved pairs together in one place. Whether you are looking for an everyday sneaker or a pair built for your next run, we want the choice to feel simple and the details to feel clear.",
  mission:
    "Good footwear should be easier to discover at a price that makes sense. By giving pre-loved pairs a second life alongside new finds, we help more people find a pair that fits their style, their plans and their budget.",
} as const

export type AboutCopyKey = keyof typeof aboutDefaults

const blockTitle = (key: AboutCopyKey) => `about:${key}`

/** Keep About copy in the existing editable page record without adding a new database table. */
export function aboutCopy(blocks: ContentBlock[], key: AboutCopyKey): string {
  const block = blocks.find((entry) => entry.type === "callout" && entry.title === blockTitle(key))
  return block?.type === "callout" && block.text.trim() ? block.text : aboutDefaults[key]
}

export function aboutInputCopy(blocks: ContentBlock[], key: AboutCopyKey): string {
  const block = blocks.find((entry) => entry.type === "callout" && entry.title === blockTitle(key))
  return block?.type === "callout" ? block.text : aboutDefaults[key]
}

export function updateAboutCopy(blocks: ContentBlock[], key: AboutCopyKey, text: string): ContentBlock[] {
  const title = blockTitle(key)
  const updated: ContentBlock = { type: "callout", title, text }
  return blocks.some((entry) => entry.type === "callout" && entry.title === title)
    ? blocks.map((entry) => (entry.type === "callout" && entry.title === title ? updated : entry))
    : [...blocks, updated]
}
