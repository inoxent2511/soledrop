"use client"

import { useEffect, useState } from "react"
import { ArrowUp } from "lucide-react"

export function BackToTop() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const update = () => setVisible(window.scrollY > 600)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [])

  if (!visible) return null

  return <button
    type="button"
    aria-label="Back to top"
    onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" })}
    className="group fixed end-3 bottom-3 z-40 flex min-h-16 flex-col items-center justify-center gap-1 text-foreground focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-brand md:end-8 md:bottom-8"
  >
    <span className="grid size-11 place-items-center rounded-full bg-brand shadow-lg transition-colors group-hover:bg-foreground group-hover:text-brand md:size-12">
      <ArrowUp aria-hidden="true" className="size-5" />
    </span>
    <span className="text-xs leading-tight font-normal">Back to Top</span>
  </button>
}
