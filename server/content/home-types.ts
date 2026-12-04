/** Category artwork uses mode "full". Homepage hero slides always display beside the saved text. */
export type HomeImage = { src: string; alt: string; width?: number; height?: number; mode?: "full"; href?: string }
export type HomePrelovedPick = { id: string; title: string }

export type HomeContent = {
  /** Optional on older saved homepages; an empty list keeps the automatic newest pairs. */
  newArrivalPreloved?: HomePrelovedPick[]
  announcement: string
  /** Optional on older saved homepages; the delivery message is shown by default. */
  deliveryAnnouncement?: string
  heading: [string, string, string, string]
  description: string
  buttons: { label: string; href: string }[]
  slides: HomeImage[]
  categories: { title: [string, string]; href: string; image: HomeImage }[]
  instagram: { href: string; handle: string; images: HomeImage[] }
}
export type HomeRecord = { content: HomeContent; updatedAt: string }

export const emptyHome: HomeContent = {
  newArrivalPreloved: [], announcement: "", heading: ["", "", "", ""], description: "", buttons: [], slides: [], categories: [],
  instagram: { href: "https://www.instagram.com/", handle: "", images: [] },
}
