import type { ConditionGrade } from "@/server/catalog/types"

/** Matching grade colors for product cards and product detail badges. */
export const CONDITION_BADGE_TONES: Record<ConditionGrade, string> = {
  premium: "border-emerald-200 bg-emerald-50 text-emerald-700",
  excellent: "border-blue-200 bg-blue-50 text-blue-700",
  "very-good": "border-amber-200 bg-amber-50 text-amber-700",
  "minor-issue": "border-red-200 bg-red-50 text-red-600",
}

/**
 * What each pre-loved grade means, in the owner's words (D-069, the revised Condition Guide). Best
 * first; the tone is the grade's colour in the guide, the explorer, the dialog and the card popover.
 */
export const CONDITION_GUIDE: {
  grade: ConditionGrade
  text: string
  tone: string
}[] = [
  {
    grade: "premium",
    text: "Beautifully maintained with minimal signs of previous use. Only slight cosmetic wear may be visible upon closer inspection.",
    tone: "bg-guide-premium",
  },
  {
    grade: "excellent",
    text: "A well-kept pair with light signs of regular use. Clean overall, with minor creasing or surface marks.",
    tone: "bg-guide-excellent",
  },
  {
    grade: "very-good",
    text: "Previously worn with noticeable signs of everyday use. Some visible wear, but still in reliable, wearable condition.",
    tone: "bg-guide-very-good",
  },
  {
    grade: "minor-issue",
    text: "May have a small defect, visible flaw, or previous repair. Any issues are clearly shown in the photos and reflected in the price.",
    tone: "bg-guide-minor-issue",
  },
]

/** The Condition Guide's heading and closing line, in the owner's words (D-069). */
export const CONDITION_GUIDE_TITLE = "Our Shoe Condition Guide"
export const CONDITION_GUIDE_NOTE =
  "Every pre-loved pair is carefully inspected and graded according to its actual condition. Product photos show the pair you will receive."
