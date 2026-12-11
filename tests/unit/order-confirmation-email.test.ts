import { describe, expect, it } from "vitest"

import { serverEnv } from "@/lib/env.server"
import { renderEventEmail, renderOwnerOrderEmail } from "@/server/adapters/email/templates"
import { isPrivateDeliveryKey, sealDeliveryPayload } from "@/server/platform/private-payload"
import type { OutboxEvent } from "@/server/platform/types"

const details = {
  lines: [
    { title: "Brooks Glycerin 20", kind: "preloved", condition: "excellent", size: { eu: "42", uk: "8", us: "9" }, imageUrl: "/media/brooks.jpg", quantity: 1, unitPrice: 750000 },
    { title: "Adidas Duramo SL", kind: "new", condition: null, size: { eu: "43", uk: "9", us: "10" }, imageUrl: "/media/adidas.jpg", quantity: 1, unitPrice: 400000 },
  ],
  subtotal: 1150000,
  discountTotal: 100000,
  shippingTotal: 0,
  shippingAddress: { fullName: "Ayesha Khan", line1: "House 12, Street 4", city: "Islamabad", province: "Islamabad Capital Territory", country: "Pakistan" },
  billingAddress: { fullName: "Ayesha Khan", line1: "Office 8, Blue Area", city: "Islamabad", province: "Islamabad Capital Territory", country: "Pakistan" },
  shippingMethod: { label: "Standard delivery", minDays: 2, maxDays: 5 },
}

function event(paymentMethod: string, snapshot: unknown = details): OutboxEvent {
  return {
    id: "order-event", topic: "order.placed", status: "pending", attempts: 0,
    availableAt: "2026-12-12T00:00:00.000Z", createdAt: "2026-12-12T00:00:00.000Z", lastError: null,
    payload: sealDeliveryPayload({ number: "SD10009", email: "buyer@example.test", total: 1050000, paymentMethod, accessToken: "guest-access-proof", emailDetails: JSON.stringify(snapshot) }, serverEnv.SESSION_SECRET),
  }
}

describe("customer order confirmation email", () => {
  it("shows the purchased pairs, totals, delivery and guest order link for cash on delivery", () => {
    const email = renderEventEmail(event("cod"))
    expect(email?.subject).toBe("Order SD10009 confirmed")
    expect(email?.html).toContain("Brooks Glycerin 20")
    expect(email?.html).toContain("Adidas Duramo SL")
    expect(email?.html).toContain("EU 42")
    expect(email?.html).toContain("Excellent")
    expect(email?.html).toContain("House 12, Street 4")
    expect(email?.html).toContain("Billing address")
    expect(email?.html).toContain("Office 8, Blue Area")
    expect(email?.text).toContain("Billing address\nAyesha Khan\nOffice 8, Blue Area")
    expect(email?.html).toContain("Rs. 10,500")
    expect(email?.html).toContain("Rs. 7,500")
    expect(email?.text).toContain("Discount: −Rs. 1,000")
    expect(email?.text).toContain("Delivery: Free")
    expect(email?.text).toContain("Cash on delivery")
    expect(email?.text).toContain("guest-access-proof")
    expect(email?.html).toContain("Returns policy")
    expect(email?.html).not.toContain("GST")
  })

  it("does not imply a bank transfer order has been paid and keeps the owner link private", () => {
    const orderEvent = event("bank_transfer")
    expect(orderEvent.payload.emailDetails).toBeUndefined()
    expect(isPrivateDeliveryKey("emailDetailsSealed")).toBe(true)
    expect(JSON.stringify(orderEvent.payload)).not.toContain("House 12, Street 4")
    expect(JSON.stringify(orderEvent.payload)).not.toContain("Office 8, Blue Area")
    const email = renderEventEmail(orderEvent)
    const owner = renderOwnerOrderEmail(orderEvent)
    expect(email?.subject).toContain("awaiting payment")
    expect(email?.text).toContain("bank details on your order page")
    expect(owner?.text).not.toContain("guest-access-proof")
    expect(owner?.html).not.toContain("House 12, Street 4")
  })

  it("escapes customer supplied fields and falls back for older queued orders", () => {
    const unsafe = { ...details, lines: [{ ...details.lines[0], title: "<script>alert(1)</script>" }] }
    const email = renderEventEmail(event("cod", unsafe))
    expect(email?.html).toContain("&#60;script&#62;")
    expect(email?.html).not.toContain("<script>alert(1)</script>")
    const legacy = renderEventEmail({ ...event("cod"), payload: sealDeliveryPayload({ number: "SD10009", email: "buyer@example.test", total: 1050000, paymentMethod: "cod", accessToken: "old-proof" }, serverEnv.SESSION_SECRET) })
    expect(legacy?.subject).toBe("Order SD10009 confirmed")
    expect(legacy?.text).toContain("View your order")
  })
})
