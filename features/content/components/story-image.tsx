"use client"

import Image from "next/image"
import { useState } from "react"

import type { ProductImage } from "@/server/catalog/types"

export function StoryImage({ image, sizes, className = "", preload = false, fallbackSide }: {
  image: ProductImage | null
  sizes: string
  className?: string
  preload?: boolean
  fallbackSide: "left" | "right"
}) {
  const [failed, setFailed] = useState(false)
  const fallback = !image || failed

  return (
    <Image
      src={fallback ? "/images/site/category-style-2.png" : image.url}
      alt={fallback ? "Sole Drop footwear" : image.alt || "A pair of shoes from the Sole Drop collection"}
      fill
      sizes={sizes}
      preload={preload}
      unoptimized={fallback || !image.url.startsWith("/media/")}
      onError={() => setFailed(true)}
      className={fallback ? `scale-[1.3] object-cover ${fallbackSide === "left" ? "origin-left object-left" : "origin-right object-right"}` : `object-contain ${className}`}
    />
  )
}
