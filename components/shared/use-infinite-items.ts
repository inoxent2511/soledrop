"use client"

import { useCallback, useEffect, useRef, useState } from "react"

type Page<T> = { items: T[]; page: number; pageCount: number; total: number }

/** Loads the next batch when its marker approaches the viewport. */
export function useInfiniteItems<T extends { id: string }>({
  initialItems,
  initialPage,
  initialPageCount,
  initialTotal,
  endpoint,
  active = true,
}: {
  initialItems: T[]
  initialPage: number
  initialPageCount: number
  initialTotal: number
  endpoint: string
  active?: boolean
}) {
  const [items, setItems] = useState(initialItems)
  const [page, setPage] = useState(initialPage)
  const [pageCount, setPageCount] = useState(initialPageCount)
  const [total, setTotal] = useState(initialTotal)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(false)
  const marker = useRef<HTMLDivElement>(null)
  const pending = useRef(false)
  const mounted = useRef(false)

  useEffect(() => {
    mounted.current = true
    return () => { mounted.current = false }
  }, [])

  const loadNext = useCallback(async () => {
    if (pending.current || page >= pageCount) return
    pending.current = true
    setLoading(true)
    setError(false)
    try {
      const url = new URL(endpoint, window.location.origin)
      url.searchParams.set("page", String(page + 1))
      const response = await fetch(url, { cache: "no-store" })
      if (!response.ok) throw new Error("Could not load more items")
      const batch = await response.json() as Page<T>
      if (!Array.isArray(batch.items) || !Number.isSafeInteger(batch.page) ||
        !Number.isSafeInteger(batch.pageCount) || !Number.isSafeInteger(batch.total)) {
        throw new Error("Invalid item page")
      }
      if (!mounted.current) return
      if (batch.pageCount < page + 1) {
        setPageCount(batch.pageCount)
        setTotal(batch.total)
        return
      }
      if (batch.page !== page + 1) throw new Error("Invalid item page")
      setItems((current) => {
        const seen = new Set(current.map((item) => item.id))
        return [...current, ...batch.items.filter((item) => !seen.has(item.id))]
      })
      setPage(batch.page)
      setPageCount(batch.pageCount)
      setTotal(batch.total)
    } catch {
      if (mounted.current) setError(true)
    } finally {
      pending.current = false
      if (mounted.current) setLoading(false)
    }
  }, [endpoint, page, pageCount])

  useEffect(() => {
    if (!active || error || page >= pageCount || !marker.current) return
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) void loadNext()
    }, { rootMargin: "500px 0px" })
    observer.observe(marker.current)
    return () => observer.disconnect()
  }, [active, error, loadNext, page, pageCount])

  return { items, total, loading, error, loadNext, marker, hasMore: page < pageCount }
}
