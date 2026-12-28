import type { ReactNode } from "react"

import { cn } from "@/lib/utils"

/** Shared heading for storefront sections. */
export function SectionTitle({ id, children, display = false }: { id: string; children: ReactNode; display?: boolean }) {
  return (
    <h2 id={id} className={cn("sd-display text-[clamp(37px,4vw,66px)] leading-[1.05] font-extrabold uppercase", display && "font-display")}>
      {children}
    </h2>
  )
}
