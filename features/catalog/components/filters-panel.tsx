"use client"

import { useRouter } from "next/navigation"
import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type CSSProperties,
  type ReactNode,
} from "react"

import { CheckIcon, SearchIcon } from "@/components/icons"
import {
  hasFilters,
  listingHref,
  toggleValue,
  type ListingKey,
  type ListingState,
} from "@/features/catalog/lib/listing-url"
import type { FilterOptions } from "@/features/catalog/types/filters"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

/** The Gender filter's choices; Kids was removed (D-067), and ?gender=kids is ignored. */
const GENDERS = [
  { value: "men", label: "Men" },
  { value: "women", label: "Women" },
]

/** Price slider steps in whole rupees. */
const PRICE_STEP = 500

type FiltersPanelProps = {
  pathname: string
  state: ListingState
  options: FilterOptions
}

/**
 * Shared listing filters for style, gender, condition, EU size, brand, and price range.
 * Every change is a navigation, so the URL stays the source of truth and the back button
 * undoes a filter. Below `lg` the panel folds behind a Filters button.
 */
export function FiltersPanel({ pathname, state, options }: FiltersPanelProps) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [open, setOpen] = useState(false)
  const panelId = useId()
  const active = hasFilters(state)
  const activeCount = (
    ["style", "gender", "condition", "size", "brand", "min", "max"] as const
  ).reduce((total, key) => total + (state[key]?.length ?? 0), 0)

  useEffect(() => {
    if (!open || !window.matchMedia("(max-width: 639px)").matches) return
    const previous = document.body.style.overflow
    document.body.style.overflow = "hidden"
    const onEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onEscape)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener("keydown", onEscape)
    }
  }, [open])

  function apply(
    changes: Partial<Record<ListingKey, string[] | string | null>>
  ) {
    startTransition(() =>
      router.push(listingHref(pathname, state, changes), { scroll: false })
    )
  }

  return (
    <div className="flex flex-col gap-4 max-sm:gap-0">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((value) => !value)}
        className="flex h-12 items-center justify-between rounded-2xl border-2 border-border bg-background px-4.5 text-18 font-semibold max-sm:h-11 max-sm:rounded-xl max-sm:px-4 max-sm:text-15 lg:hidden"
      >
        Filters{activeCount ? ` (${activeCount})` : ""}
        <span aria-hidden="true">{open ? "−" : "+"}</span>
      </button>

      {open ? <button type="button" aria-label="Close filters" onClick={() => setOpen(false)} className="fixed inset-0 z-80 bg-foreground/55 sm:hidden" /> : null}

      <section
        id={panelId}
        aria-labelledby={`${panelId}-title`}
        aria-busy={pending}
        className={cn(
          "flex-col rounded-2xl bg-background px-5 pt-5 pb-6 outline-2 outline-border max-sm:fixed max-sm:inset-x-0 max-sm:bottom-0 max-sm:z-81 max-sm:overflow-y-auto max-sm:overscroll-contain max-sm:rounded-b-none max-sm:px-4 max-sm:pt-0 max-sm:pb-0 lg:flex",
          "sd-catalog-filters",
          open ? "flex" : "hidden"
        )}
      >
        <div className="box-content flex h-6 items-center justify-between pb-8 max-sm:sticky max-sm:top-0 max-sm:z-10 max-sm:h-14 max-sm:shrink-0 max-sm:border-b max-sm:border-border max-sm:bg-background max-sm:pb-0">
          <h2 id={`${panelId}-title`} className="text-20 font-semibold max-sm:text-18">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="sd-filter-heading-icon"><path d="M3 6h18M3 12h18M3 18h18M8 3v6M16 9v6M8 15v6" /></svg>
            Filters
          </h2>
          <button
            type="button"
            disabled={!active}
            onClick={() =>
              apply({
                style: null,
                gender: null,
                size: null,
                brand: null,
                min: null,
                max: null,
                condition: null,
              })
            }
            className="text-20 font-medium text-destructive hover:underline disabled:cursor-default disabled:no-underline max-sm:ms-auto max-sm:me-4 max-sm:text-14"
          >
            Clear All
          </button>
          <button type="button" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full border border-border text-20 sm:hidden" aria-label="Close filters">×</button>
        </div>

        {options.styles?.length ? (
          <FilterGroup title="Style">
            <ul className="flex flex-col gap-3 sm:gap-5.5">
              {options.styles.map((style) => (
                <li key={style.value}>
                  <Checkbox
                    label={style.label}
                    count={style.count}
                    checked={state.style?.[0] === style.value}
                    onChange={() => apply({ style: state.style?.[0] === style.value ? null : style.value })}
                    className="gap-2.5 sm:gap-3.5"
                  />
                </li>
              ))}
            </ul>
          </FilterGroup>
        ) : null}

        <FilterGroup title="Gender">
          <ul className="flex flex-col gap-3 sm:gap-5.5">
            {GENDERS.map((gender) => (
              <li key={gender.value}>
                <Checkbox
                  label={gender.label}
                  checked={state.gender?.includes(gender.value) ?? false}
                  onChange={() =>
                    apply({ gender: toggleValue(state.gender, gender.value) })
                  }
                  className="gap-2.5 sm:gap-3.5"
                />
              </li>
            ))}
          </ul>
        </FilterGroup>

        {options.conditions?.length ? (
          <FilterGroup title="Condition">
            <ul className="flex flex-col gap-3 sm:gap-5.5">
              {options.conditions.map((condition) => (
                <li key={condition.value}>
                  <Checkbox
                    label={condition.label}
                    count={condition.count}
                    dot={condition.value}
                    checked={
                      state.condition?.includes(condition.value) ?? false
                    }
                    onChange={() =>
                      apply({
                        condition: toggleValue(
                          state.condition,
                          condition.value
                        ),
                      })
                    }
                    className="gap-2.5 sm:gap-3.5"
                  />
                </li>
              ))}
            </ul>
            <a href="/condition-guide" className="sd-filter-guide">Condition guide ↗</a>
          </FilterGroup>
        ) : null}

        {options.sizes.length ? (
          <FilterGroup title="Size (EU)">
            <ul className="sd-filter-sizes grid grid-cols-4 gap-2">
              {options.sizes.map((size) => {
                const checked = state.size?.includes(size) ?? false
                return (
                  <li key={size}>
                    <button
                      type="button"
                      aria-pressed={checked}
                      aria-label={`EU ${size}`}
                      onClick={() =>
                        apply({ size: toggleValue(state.size, size) })
                      }
                      className={cn(
                        "flex h-11 w-full items-center justify-center rounded-sm border text-20 font-medium transition-colors max-sm:h-10 max-sm:text-16",
                        checked
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-background hover:border-foreground"
                      )}
                    >
                      {size}
                    </button>
                  </li>
                )
              })}
            </ul>
          </FilterGroup>
        ) : null}

        {options.brands.length ? (
          <BrandFilter
            brands={options.brands}
            selected={state.brand ?? []}
            onToggle={(value) =>
              apply({ brand: toggleValue(state.brand, value) })
            }
          />
        ) : null}

        {options.price.max > options.price.min ? (
          <PriceFilter
            key={`${state.min?.[0] ?? "none"}-${state.max?.[0] ?? "none"}`}
            bounds={options.price}
            value={state.max?.[0] ? Number(state.max[0]) : null}
            valueMin={state.min?.[0] ? Number(state.min[0]) : null}
            onCommit={(min, max) => apply({ min: min === null ? null : String(min), max: max === null ? null : String(max) })}
          />
        ) : null}
        <div className="sticky bottom-0 -mx-4 mt-auto border-t border-border bg-background px-4 py-3 sm:hidden">
          <button type="button" onClick={() => setOpen(false)} className="flex min-h-11 w-full items-center justify-center rounded-lg bg-brand text-15 font-bold text-brand-foreground">Show results</button>
        </div>
      </section>
    </div>
  )
}

function FilterGroup({
  title,
  children,
  last = false,
  labelFor,
  compact = true,
}: {
  title: string
  children: ReactNode
  last?: boolean
  labelFor?: string
  compact?: boolean
}) {
  const id = useId()
  const [expanded, setExpanded] = useState(true)
  const Label = labelFor ? "label" : "h3"
  return (
    <div
      role={labelFor ? undefined : "group"}
      aria-labelledby={labelFor ? undefined : id}
      className={cn(
        "flex flex-col gap-5 border-t border-border pt-12 pb-11.75 max-sm:gap-3 max-sm:pt-4 max-sm:pb-5",
        compact && "sd-filter-group",
        last && "border-b"
      )}
    >
      {compact ? (
        <h3 id={id}>
          <button type="button" aria-expanded={expanded} aria-controls={`${id}-content`} onClick={() => setExpanded((value) => !value)} className="sd-filter-group-toggle">
            {title}<span aria-hidden="true">{expanded ? "−" : "+"}</span>
          </button>
        </h3>
      ) : (
        <Label id={id} htmlFor={labelFor} className="text-18 font-semibold text-subtle-foreground max-sm:text-15">
          {title}
        </Label>
      )}
      {compact ? <div id={`${id}-content`} hidden={!expanded} className="sd-filter-group-content">{children}</div> : children}
    </div>
  )
}

function Checkbox({
  label,
  checked,
  onChange,
  className,
  count,
  dot,
  compact = true,
}: {
  label: string
  checked: boolean
  onChange: () => void
  className?: string
  count?: number
  dot?: string
  compact?: boolean
}) {
  return (
    <label
      className={cn(
        "flex w-fit cursor-pointer items-center text-20 font-medium tracking-tight-1 max-sm:text-15",
        compact && "sd-filter-check",
        className
      )}
    >
      <span className="relative flex size-7.5 shrink-0 max-sm:size-6">
        <input
          type="checkbox"
          checked={checked}
          onChange={onChange}
          className="peer size-7.5 cursor-pointer appearance-none rounded-xs border-2 border-control-border bg-background transition-colors checked:border checked:border-foreground checked:bg-foreground hover:border-foreground max-sm:size-6"
        />
        <CheckIcon className="pointer-events-none absolute start-1.25 top-2 hidden text-background peer-checked:block" />
      </span>
      {dot ? <span aria-hidden="true" className={cn("sd-filter-dot", `sd-filter-dot-${dot}`)} /> : null}
      <span className="sd-filter-check-label">{label}</span>
      {count !== undefined ? <span className="sd-filter-count">{count}</span> : null}
    </label>
  )
}

function BrandFilter({
  brands,
  selected,
  onToggle,
  compact = true,
}: {
  brands: FilterOptions["brands"]
  selected: string[]
  onToggle: (value: string) => void
  compact?: boolean
}) {
  const [term, setTerm] = useState("")
  const [showAll, setShowAll] = useState(false)
  const searchId = useId()
  const needle = term.trim().toLowerCase()
  const visible = needle
    ? brands.filter((brand) => brand.label.toLowerCase().includes(needle))
    : brands
  const shown = compact && !needle && !showAll ? visible.slice(0, 7) : visible

  return (
    <FilterGroup title="Brands" compact={compact}>
      <div className={cn("flex flex-col gap-3 sm:gap-5.5", compact && "sd-brand-options")}>
        <label htmlFor={searchId} className="sr-only">
          Search brands
        </label>
        <div className={compact ? "sd-brand-search" : undefined}>
          {compact ? <SearchIcon aria-hidden="true" /> : null}
          <input
            id={searchId}
            type="search"
            value={term}
            onChange={(event) => setTerm(event.target.value)}
            placeholder="Search Brands"
            autoComplete="off"
            className="h-8.5 w-75 max-w-full rounded-xs border-2 border-subtle-foreground bg-background ps-2 pe-2 text-16 placeholder:text-faint-foreground max-sm:h-10 max-sm:w-full max-sm:text-14"
          />
        </div>
        {visible.length ? (
          <ul className="flex h-101 [scrollbar-color:var(--border-strong)_transparent] flex-col gap-5.5 overflow-y-auto overscroll-contain max-sm:h-48 max-sm:gap-3">
            {shown.map((brand) => (
              <li key={brand.value}>
                <Checkbox
                  label={brand.label}
                  checked={selected.includes(brand.value)}
                  onChange={() => onToggle(brand.value)}
                  compact={compact}
                  className="gap-3"
                />
              </li>
            ))}
          </ul>
        ) : (
          <p
            role="status"
            className="flex h-101 text-16 text-subtle-foreground"
          >
            No brands match “{term.trim()}”.
          </p>
        )}
        {compact && !needle && brands.length > 7 ? <button type="button" onClick={() => setShowAll((value) => !value)} className="sd-filter-show-brands">{showAll ? "Show fewer brands −" : `View all ${brands.length} brands +`}</button> : null}
      </div>
    </FilterGroup>
  )
}

function PriceFilter({
  bounds,
  value,
  valueMin,
  onCommit,
  compact = true,
}: {
  bounds: FilterOptions["price"]
  value: number | null
  valueMin: number | null
  onCommit: (min: number | null, max: number | null) => void
  compact?: boolean
}) {
  const inputId = useId()
  const [draftMin, setDraftMin] = useState(valueMin ?? bounds.min)
  const [draftMax, setDraftMax] = useState(value ?? bounds.max)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  useEffect(() => () => clearTimeout(timer.current), [])

  function change(which: "min" | "max", next: number) {
    const min = which === "min" ? Math.min(next, draftMax - PRICE_STEP) : draftMin
    const max = which === "max" ? Math.max(next, draftMin + PRICE_STEP) : draftMax
    setDraftMin(min)
    setDraftMax(max)
    clearTimeout(timer.current)
    timer.current = setTimeout(
      () => onCommit(min <= bounds.min ? null : min, max >= bounds.max ? null : max),
      450
    )
  }

  const label =
    draftMax >= bounds.max ? "Any price" : `Up to ${formatPrice(draftMax * 100)}`
  const range = bounds.max - bounds.min
  const minPercent = ((draftMin - bounds.min) / range) * 100
  const maxPercent = ((draftMax - bounds.min) / range) * 100

  return (
    <FilterGroup title="Price Range" labelFor={inputId} last compact={compact}>
      <div className="flex flex-col gap-4 pt-5.5">
        {compact ? (
          <div className="sd-price-range">
            <div className="sd-price-range-track" style={{ "--range-min": `${minPercent}%`, "--range-max": `${maxPercent}%` } as CSSProperties} />
            <input id={`${inputId}-min`} type="range" min={bounds.min} max={bounds.max} step={PRICE_STEP} value={draftMin} aria-label="Minimum price" aria-valuetext={formatPrice(draftMin * 100)} onChange={(event) => change("min", Number(event.target.value))} className="sd-price-range-input sd-price-range-min" />
            <input id={inputId} type="range" min={bounds.min} max={bounds.max} step={PRICE_STEP} value={draftMax} aria-label="Maximum price" aria-valuetext={formatPrice(draftMax * 100)} onChange={(event) => change("max", Number(event.target.value))} className="sd-price-range-input sd-price-range-max" />
          </div>
        ) : (
          <input
            id={inputId}
            type="range"
            min={bounds.min}
            max={bounds.max}
            step={PRICE_STEP}
            value={draftMax}
            aria-valuetext={label}
            onChange={(event) => change("max", Number(event.target.value))}
            className="h-6.5 w-full cursor-pointer appearance-none rounded-full bg-track px-0.75 [&::-moz-range-thumb]:box-border [&::-moz-range-thumb]:size-5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border [&::-moz-range-thumb]:border-control-border [&::-moz-range-thumb]:bg-background [&::-webkit-slider-thumb]:box-border [&::-webkit-slider-thumb]:size-5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border [&::-webkit-slider-thumb]:border-control-border [&::-webkit-slider-thumb]:bg-background"
          />
        )}
        <p className="flex justify-between text-16 font-medium text-subtle-foreground">
          <span>{formatPrice((compact ? draftMin : bounds.min) * 100)}</span>
          <span>{formatPrice(draftMax * 100)}</span>
        </p>
      </div>
    </FilterGroup>
  )
}
