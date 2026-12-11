import "server-only"

import tokens from "@/docs/app/design-tokens.json"
import { siteConfig } from "@/lib/site"
import type { EmailMessage } from "@/server/adapters/email"
import type { OrderEmailSnapshot } from "@/server/orders/types"

const ink = tokens.colors.foreground.value
const lime = tokens.colors.brand.value
const muted = tokens.colors["subtle-foreground"].value
const border = tokens.colors.border.value

const escape = (value: string) => value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`)
const rupees = (minor: number) => `Rs. ${(minor / 100).toLocaleString("en-PK", { maximumFractionDigits: 0 })}`

function readSnapshot(value: unknown): OrderEmailSnapshot | null {
  if (typeof value !== "string") return null
  try {
    const details = JSON.parse(value) as OrderEmailSnapshot
    if (!details || !Array.isArray(details.lines) || !details.lines.length) return null
    if (![details.subtotal, details.discountTotal, details.shippingTotal].every((amount) => typeof amount === "number" && Number.isFinite(amount) && amount >= 0)) return null
    if (!details.shippingAddress || typeof details.shippingAddress.fullName !== "string" || typeof details.shippingAddress.line1 !== "string") return null
    if (!details.shippingMethod || typeof details.shippingMethod.label !== "string") return null
    if (details.lines.some((line) => typeof line.title !== "string" || !Number.isSafeInteger(line.quantity) || line.quantity < 1 || typeof line.unitPrice !== "number" || !Number.isFinite(line.unitPrice) || line.unitPrice < 0 || typeof line.size?.eu !== "string")) return null
    return details
  } catch {
    return null
  }
}

function imageSource(value: string, site: string): string | null {
  if (!value) return null
  try {
    const url = new URL(value, site)
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null
  } catch {
    return null
  }
}

function itemDescription(line: OrderEmailSnapshot["lines"][number]) {
  const kind = line.kind === "preloved" ? "Pre-Loved" : "Brand New"
  const condition = line.kind === "preloved" && line.condition
    ? ` · ${line.condition.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ")}`
    : ""
  return `${kind} · EU ${line.size.eu}${condition} · Qty ${line.quantity}`
}

export function renderDetailedOrderEmail(data: Record<string, string | number | null | undefined>, site: string): EmailMessage | null {
  const details = readSnapshot(data.emailDetails)
  if (!details) return null
  if (typeof data.accessToken !== "string" || !data.accessToken) return null

  const number = String(data.number)
  const total = Number(data.total)
  if (!Number.isFinite(total) || total < 0) return null
  const isCod = data.paymentMethod === "cod"
  const isBank = data.paymentMethod === "bank_transfer"
  const subject = isCod ? `Order ${number} confirmed` : isBank ? `Order ${number} received — awaiting payment` : `Order ${number} received`
  const heading = isCod ? "Your order is confirmed" : "We received your order"
  const payment = isCod ? "Cash on delivery" : isBank ? "Bank transfer — awaiting payment" : "Online payment"
  const nextStep = isCod
    ? "We'll email you when your order ships. You'll pay the courier when it arrives."
    : isBank
      ? "Please use the bank details on your order page. We'll process your order once payment is confirmed."
      : "You can check your payment and delivery status on your order page."
  const firstName = details.shippingAddress.fullName.trim().split(/\s+/)[0] || "there"
  const orderUrl = `${site}/orders/${encodeURIComponent(number)}?token=${encodeURIComponent(String(data.accessToken))}`
  const address = [details.shippingAddress.fullName, details.shippingAddress.line1, details.shippingAddress.line2,
    details.shippingAddress.city, details.shippingAddress.province, details.shippingAddress.postalCode,
    details.shippingAddress.country].filter((part): part is string => typeof part === "string" && part.trim().length > 0)
  const billingAddress = details.billingAddress ?? details.shippingAddress
  const billing = [billingAddress.fullName, billingAddress.line1, billingAddress.line2,
    billingAddress.city, billingAddress.province, billingAddress.postalCode,
    billingAddress.country].filter((part): part is string => typeof part === "string" && part.trim().length > 0)
  const deliveryDays = details.shippingMethod.minDays > 0 && details.shippingMethod.maxDays >= details.shippingMethod.minDays
    ? ` · Estimated ${details.shippingMethod.minDays}–${details.shippingMethod.maxDays} working days`
    : ""

  const itemRows = details.lines.map((line) => {
    const image = imageSource(line.imageUrl, site)
    return `<tr><td style="padding:14px 0;border-bottom:1px solid ${border};vertical-align:top;width:76px">${image ? `<img src="${escape(image)}" alt="${escape(line.title)}" width="64" height="64" style="display:block;width:64px;height:64px;border:1px solid ${border};border-radius:8px">` : ""}</td><td style="padding:14px 8px;border-bottom:1px solid ${border};vertical-align:top"><strong style="font:600 15px/1.35 Arial,sans-serif;color:${ink}">${escape(line.title)}</strong><br><span style="font:13px/1.5 Arial,sans-serif;color:${muted}">${escape(itemDescription(line))}</span></td><td align="right" style="padding:14px 0;border-bottom:1px solid ${border};vertical-align:top;white-space:nowrap;font:600 14px/1.4 Arial,sans-serif;color:${ink}">${rupees(line.unitPrice * line.quantity)}</td></tr>`
  }).join("")
  const totalRow = (label: string, value: string, strong = false) => `<tr><td style="padding:7px 0;font:${strong ? "700 17px" : "14px"}/1.4 Arial,sans-serif;color:${strong ? ink : muted}">${escape(label)}</td><td align="right" style="padding:7px 0;font:${strong ? "700 17px" : "600 14px"}/1.4 Arial,sans-serif;color:${ink}">${escape(value)}</td></tr>`
  const totals = [totalRow("Subtotal", rupees(details.subtotal)),
    ...(details.discountTotal > 0 ? [totalRow("Discount", `−${rupees(details.discountTotal)}`)] : []),
    totalRow("Delivery", details.shippingTotal === 0 ? "Free" : rupees(details.shippingTotal)),
    totalRow("Total", rupees(total), true)].join("")

  const html = `<!doctype html><html lang="en"><head><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escape(subject)}</title></head><body style="margin:0;padding:0;background:#f6f6f6;color:${ink};font-family:Arial,sans-serif"><div style="display:none;max-height:0;overflow:hidden">${escape(heading)} · ${escape(number)} · ${escape(rupees(total))}</div><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f6f6"><tr><td align="center" style="padding:20px 12px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#fff;border:1px solid ${border};border-radius:12px"><tr><td style="padding:20px 24px;background:#000;border-radius:11px 11px 0 0"><span style="font:italic 800 25px Arial,sans-serif;color:#fff">Sole<span style="color:${lime}">drop</span></span></td></tr><tr><td style="padding:26px 24px 22px"><span style="font:700 12px Arial,sans-serif;letter-spacing:.08em;color:${muted}">ORDER ${escape(number)}</span><h1 style="font:700 26px/1.2 Arial,sans-serif;margin:12px 0;color:${ink}">${escape(heading)}, ${escape(firstName)}.</h1><p style="font:15px/1.5 Arial,sans-serif;margin:0 0 18px;color:${muted}">${escape(nextStep)}</p><a href="${escape(orderUrl)}" style="display:inline-block;background:${lime};color:#000;font:700 14px Arial,sans-serif;padding:13px 20px;border-radius:8px;text-decoration:none">Track your order</a></td></tr><tr><td style="padding:0 24px 22px"><h2 style="font:700 18px Arial,sans-serif;margin:0 0 4px">Your items</h2><table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemRows}</table><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:12px">${totals}</table></td></tr><tr><td style="padding:20px 24px;border-top:1px solid ${border}"><h2 style="font:700 18px Arial,sans-serif;margin:0 0 12px">Delivery & payment</h2><p style="font:14px/1.5 Arial,sans-serif;margin:0 0 10px"><strong>Delivery to</strong><br>${address.map(escape).join("<br>")}</p><p style="font:14px/1.5 Arial,sans-serif;margin:0 0 10px"><strong>Billing address</strong><br>${billing.map(escape).join("<br>")}</p><p style="font:14px/1.5 Arial,sans-serif;margin:0 0 10px"><strong>Delivery method</strong><br>${escape(details.shippingMethod.label + deliveryDays)}</p><p style="font:14px/1.5 Arial,sans-serif;margin:0"><strong>Payment</strong><br>${escape(payment)}</p></td></tr><tr><td style="padding:18px 24px;background:#f6f6f6;border-radius:0 0 11px 11px;font:13px/1.5 Arial,sans-serif;color:${muted}">Need help? <a href="mailto:${escape(siteConfig.contact.email)}" style="color:${ink}">${escape(siteConfig.contact.email)}</a> · <a href="${escape(site)}/returns" style="color:${ink}">Returns policy</a><br>${escape(siteConfig.name)} · ${escape(siteConfig.contact.address)}</td></tr></table></td></tr></table></body></html>`
  const text = [
    `${heading}, ${firstName}.`, `Order ${number}`, nextStep, "", "Your items",
    ...details.lines.map((line) => `${line.title} — ${itemDescription(line)} — ${rupees(line.unitPrice * line.quantity)}`),
    "", `Subtotal: ${rupees(details.subtotal)}`,
    ...(details.discountTotal > 0 ? [`Discount: −${rupees(details.discountTotal)}`] : []),
    `Delivery: ${details.shippingTotal === 0 ? "Free" : rupees(details.shippingTotal)}`,
    `Total: ${rupees(total)}`, "", "Delivery to", ...address, "", "Billing address", ...billing,
    "", `Delivery method: ${details.shippingMethod.label}${deliveryDays}`,
    `Payment: ${payment}`, "", `Track your order: ${orderUrl}`,
    `Need help? ${siteConfig.contact.email}`, `Returns policy: ${site}/returns`,
  ].join("\n")
  return { to: String(data.email), subject, text, html }
}
