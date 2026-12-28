import { Camera, LockKeyhole, Truck } from "lucide-react"

/** Compact product-page reassurance for both new and pre-loved pairs. */
export function TrustRow({ kind }: { kind: "new" | "preloved" }) {
  const items = [
    { Icon: LockKeyhole, title: "Secure checkout", text: "Order with confidence" },
    { Icon: Camera, title: "Actual product photos", text: kind === "preloved" ? "View this exact pair" : "See the available views" },
    { Icon: Truck, title: "Cash on delivery", text: "Available across Pakistan" },
  ]

  return (
    <ul className="sd-product-trust mx-0.5 grid grid-cols-3 rounded-2xl bg-surface px-2 py-5 sm:px-4">
      {items.map(({ Icon, title, text }) => (
        <li key={title} className="flex min-w-0 flex-col items-center gap-2 border-e border-border px-2 text-center last:border-e-0 sm:flex-row sm:gap-3 sm:px-4 sm:text-start">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-white sm:size-11">
            <Icon aria-hidden="true" className="size-4.5 sm:size-5" strokeWidth={1.9} />
          </span>
          <div className="min-w-0">
            <p className="text-xs font-bold leading-tight sm:text-sm">{title}</p>
            <p className="mt-0.5 text-xs leading-tight text-subtle-foreground">{text}</p>
          </div>
        </li>
      ))}
    </ul>
  )
}
