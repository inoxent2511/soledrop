"use client"

import { Select, SelectContent, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select"
import { SORT_OPTIONS } from "@/features/catalog/lib/sort-options"

export type ListingSortProps = { value: string; onValueChange: (value: string | null) => void }

const sortLabels = Object.fromEntries(SORT_OPTIONS.map((option) => [option.value, option.label]))

/** The existing sort dropdown, loaded when the document is ready or the shopper reaches it. */
export function ListingSort({ value, onValueChange }: ListingSortProps) {
  return <Select items={sortLabels} value={value} onValueChange={onValueChange}>
    <SelectTrigger aria-label="Sort by" className="h-11 ps-3 pe-3 sm:h-13 sm:ps-4 sm:pe-4 md:h-15 md:ps-4 md:pe-4">
      <span className="flex min-w-0 items-center gap-3">
        <SelectLabel className="sr-only shrink-0 text-14 font-medium text-subtle-foreground sm:not-sr-only md:text-15">Sort by:</SelectLabel>
        <SelectValue className="text-14 sm:text-17 md:text-18" />
      </span>
    </SelectTrigger>
    <SelectContent>{SORT_OPTIONS.map((option) => <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>)}</SelectContent>
  </Select>
}
