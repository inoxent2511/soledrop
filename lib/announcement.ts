export const defaultAnnouncementMessages = [
  "🔥 NEW DROP • LIMITED PAIRS",
  "BRAND NEW & PRE-LOVED",
  "FIND YOUR PERFECT PAIR",
] as const

const legacyAnnouncement = "🔥 NEW DROP IS LIVE — LIMITED PAIRS"

export function announcementMessages(value: string): string[] {
  const source = value === legacyAnnouncement ? defaultAnnouncementMessages.join("\n") : value
  return source.split("\n").map((message) => message.trim()).filter(Boolean).slice(0, 3)
}
