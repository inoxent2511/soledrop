"use client"

import Link from "next/link"
import { useRef, useState, type KeyboardEvent, type MouseEvent } from "react"

import { buttonVariants } from "@/components/ui/button-variants"
import { InfiniteProductList } from "@/features/catalog/components/infinite-product-list"
import type { CardProduct } from "@/features/catalog/types/card"
import { cn } from "@/lib/utils"

export type KindTabId = "new" | "preloved"

export type KindTab = {
  id: KindTabId
  label: string
  total: number
  cards: CardProduct[]
  pageCount: number
  endpoint: string
  seeAllHref: string
  emptyText: string
}

export type KindTabsPage = {
  pathname: string
  idPrefix: string
  label: string
  emptyTitle: string
}

const tabHref = (pathname: string, id: KindTabId) =>
  id === "new" ? pathname : `${pathname}?tab=preloved`

const isPlainClick = (event: MouseEvent) =>
  event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey

/** Brand New / Pre-Loved tabs keep their URL selection while each list grows on scroll. */
export function KindTabs({ page, tabs, initialTab }: {
  page: KindTabsPage
  tabs: KindTab[]
  initialTab: KindTabId
}) {
  const [active, setActive] = useState(initialTab)
  const tabRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const tabId = (id: KindTabId) => `${page.idPrefix}-tab-${id}`
  const panelId = (id: KindTabId) => `${page.idPrefix}-panel-${id}`

  const select = (id: KindTabId) => {
    setActive(id)
    window.history.replaceState(window.history.state, "", tabHref(page.pathname, id))
  }

  const onTabKeyDown = (event: KeyboardEvent<HTMLAnchorElement>, index: number) => {
    const last = tabs.length - 1
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl"
    const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[
      event.key as "ArrowRight" | "ArrowLeft"
    ]
    const next = event.key === "Home" ? 0 : event.key === "End" ? last
      : step === undefined ? null : (index + step + tabs.length) % tabs.length
    if (next === null) return
    event.preventDefault()
    const tab = tabs[next]
    if (!tab) return
    tabRefs.current[next]?.focus()
    select(tab.id)
  }

  return <div className="flex flex-col gap-5 md:gap-8">
    <div role="tablist" aria-label={page.label} className="flex rounded-full border border-border bg-background p-1 md:self-start">
      {tabs.map((tab, index) => {
        const selected = tab.id === active
        return <a
          key={tab.id}
          ref={(node) => { tabRefs.current[index] = node }}
          id={tabId(tab.id)}
          href={tabHref(page.pathname, tab.id)}
          role="tab"
          aria-selected={selected}
          aria-controls={panelId(tab.id)}
          tabIndex={selected ? 0 : -1}
          onClick={(event) => {
            if (!isPlainClick(event)) return
            event.preventDefault()
            select(tab.id)
          }}
          onKeyDown={(event) => onTabKeyDown(event, index)}
          className={cn(
            "flex min-h-11 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-full px-2 text-14 font-bold whitespace-nowrap transition-colors sm:px-3 sm:text-16 md:min-w-50 md:flex-none md:gap-3 md:px-6 md:text-18",
            selected ? "bg-foreground text-background" : "text-subtle-foreground hover:text-foreground",
          )}
        >
          {`${tab.label} `}
          <span className={cn(
            "flex h-7 min-w-9 items-center justify-center rounded-full px-2 text-14 font-bold tabular-nums",
            selected ? "bg-brand text-brand-foreground" : "bg-well text-subtle-foreground",
          )}>
            {tab.total}<span className="sr-only"> pairs</span>
          </span>
        </a>
      })}
    </div>

    {tabs.map((tab) => <div
      key={tab.id}
      id={panelId(tab.id)}
      role="tabpanel"
      aria-labelledby={tabId(tab.id)}
      hidden={tab.id !== active}
      className="flex flex-col gap-5 md:gap-8"
    >
      {tab.cards.length === 0 ? <div className="flex flex-col items-start gap-6 rounded-xl border-2 border-border bg-background p-8 md:p-12">
        <p className="text-28 font-extrabold uppercase md:text-40">{page.emptyTitle}</p>
        <p className="max-w-130 text-18 text-subtle-foreground">{tab.emptyText}</p>
        <Link href={tab.seeAllHref} className={cn(buttonVariants({ tone: "ink-light", size: "md" }), "rounded-md")}>
          Browse {tab.label}
        </Link>
      </div> : <InfiniteProductList
        initialItems={tab.cards}
        initialPage={1}
        initialPageCount={tab.pageCount}
        initialTotal={tab.total}
        endpoint={tab.endpoint}
        active={tab.id === active}
        className="catalog-card-grid catalog-feature-grid grid w-full grid-cols-1 gap-3 sm:grid-cols-2 md:gap-5 lg:grid-cols-3 xl:grid-cols-4"
      />}
    </div>)}
  </div>
}
