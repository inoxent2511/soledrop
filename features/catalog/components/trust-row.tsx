import { Camera, LockKeyhole, Truck } from "lucide-react"

import { DeliveryIcon, ReturnIcon, SecureIcon } from "@/components/icons"
import { formatPrice } from "@/lib/format"
import { cn } from "@/lib/utils"

/**
 * Product-page reassurance. Brand New has a compact three-part bar; Pre-Loved keeps
 * the existing benefits. Its delivery threshold comes from the live shipping rates.
 */
export function TrustRow({
  freeDeliveryOver,
  kind,
}: {
  freeDeliveryOver: number | null
  kind: "new" | "preloved"
}) {
  if (kind === "new") {
    const items = [
      { Icon: LockKeyhole, title: "Secure checkout", text: "Order with confidence" },
      { Icon: Camera, title: "Product photos", text: "See the available views" },
      { Icon: Truck, title: "Cash on delivery", text: "Available across Pakistan" },
    ]

    return (
      <ul className="sd-brand-new-trust mx-0.5 grid grid-cols-3 rounded-2xl bg-surface px-2 py-5 sm:px-4">
        {items.map(({ Icon, title, text }) => (
          <li key={title} className="flex min-w-0 flex-col items-center gap-2 border-e border-border px-2 text-center last:border-e-0 sm:flex-row sm:gap-3 sm:px-4 sm:text-start">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white sm:size-11">
              <Icon aria-hidden="true" className="size-4.5 sm:size-5" strokeWidth={1.9} />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold leading-tight sm:text-sm">{title}</p>
              <p className="mt-0.5 text-xs leading-tight text-subtle-foreground sm:text-xs">{text}</p>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  const items = [
    {
      Icon: SecureIcon,
      title: "Secure checkout",
      text: "Protected Payments",
      iconClass: "h-12 md:h-15",
      textGap: "md:pt-2.5",
    },
    freeDeliveryOver
      ? {
          Icon: DeliveryIcon,
          title: "Free delivery",
          text: `Orders above ${formatPrice(freeDeliveryOver, "PKR", { symbol: true })}`,
          iconClass: "h-12 md:h-15",
          textGap: "md:pt-2.5",
        }
      : {
          Icon: DeliveryIcon,
          title: "Nationwide delivery",
          text: "Tracked courier",
          iconClass: "h-12 md:h-15",
          textGap: "md:pt-2.5",
        },
    {
      Icon: ReturnIcon,
      title: "Easy returns",
      text: "7-day policy",
      iconClass: "h-13 md:h-16.25",
      textGap: "md:pt-2.75",
      subGap: "md:pt-2.75",
      end: "md:pb-0.25",
    },
  ]

  return (
    <ul className="grid grid-cols-3 items-start gap-2 md:flex md:items-end md:justify-between md:gap-4">
      {items.map(({ Icon, title, text, iconClass, textGap, subGap, end }) => (
        <li
          key={title}
          className={cn("flex flex-col items-center text-center", end)}
        >
          <Icon className={cn("w-auto", iconClass)} />
          <p
            className={cn(
              "pt-2 text-14 font-bold uppercase md:text-22",
              textGap
            )}
          >
            {title}
          </p>
          <p
            className={cn(
              "pt-1 text-14 font-medium text-faint-foreground md:text-22",
              subGap ?? "md:pt-2"
            )}
          >
            {text}
          </p>
        </li>
      ))}
    </ul>
  )
}
