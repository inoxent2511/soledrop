"use client"

import { useRouter } from "next/navigation"
import { useTransition } from "react"

import { ChevronDownIcon } from "@/components/icons"
import { DeferredControl } from "@/components/shared/deferred-control"
import { selectTriggerClasses } from "@/components/ui/select-classes"
import type { ListingSortProps } from "./listing-sort"
import {
  listingHref,
  type ListingState,
} from "@/features/catalog/lib/listing-url"
import { SORT_OPTIONS } from "@/features/catalog/lib/sort-options"
import { cn } from "@/lib/utils"

export type ListingView = "grid" | "list"

/** value → label, so the trigger shows the label before the list has ever opened. */
const sortLabels = Object.fromEntries(
  SORT_OPTIONS.map((option) => [option.value, option.label])
)
const loadSort = () => import("./listing-sort").then((module) => module.ListingSort)
const sortOpenKeys = ["ArrowDown", "ArrowUp", "Enter", " "]

/** Sort control above the product grid. */
export function ListingToolbar({
  pathname,
  state,
  className,
}: {
  pathname: string
  state: ListingState
  className?: string
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const requested = state.sort?.[0]
  const sort = SORT_OPTIONS.some((option) => option.value === requested)
    ? requested!
    : "featured"

  return (
    <div
      className={cn(
        "ms-auto flex items-start justify-end",
        className
      )}
      aria-busy={pending}
    >
      {/* The site's dropdown (D-063, D-064): white list, lime on hover, the lime offset shadow kept. */}
      <div className="ms-auto w-56 max-w-full min-w-0 rounded-lg shadow-offset-brand-sm sm:w-72 md:w-90">
        <DeferredControl<ListingSortProps>
          load={loadSort}
          openKeys={sortOpenKeys}
          props={{ value: sort, onValueChange: (value) => {
            if (!value || value === sort) return
            startTransition(() =>
              router.push(
                listingHref(pathname, state, {
                  sort: value === "featured" ? null : value,
                }),
                { scroll: false }
              )
            )
          } }}
          fallback={<button data-slot="select-trigger" type="button" role="combobox" aria-label="Sort by" aria-controls={undefined} aria-expanded="false" aria-haspopup="listbox" className={cn(selectTriggerClasses, "h-11 ps-3 pe-3 text-14 sm:h-14 sm:ps-4 sm:pe-4 md:h-18 md:ps-5 md:pe-5")}>
            <span className="flex min-w-0 items-center gap-3">
              <span data-slot="select-label" className="sr-only shrink-0 text-14 font-bold tracking-wide-2 text-subtle-foreground uppercase sm:not-sr-only md:text-16">
                Sort by
              </span>
              <span data-slot="select-value" className="min-w-0 truncate text-14 sm:text-18 md:text-20">{sortLabels[sort]}</span>
            </span>
            <span data-slot="select-icon" className="flex shrink-0"><ChevronDownIcon aria-hidden="true" className="h-auto w-4 transition-transform duration-200 group-data-[popup-open]:rotate-180 md:w-4.5" /></span>
          </button>}
        />
      </div>
    </div>
  )
}
