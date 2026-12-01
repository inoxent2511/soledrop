import { homeSaveInput } from "@/features/admin/content/home-schema"
import { adminRoute } from "@/server/admin/route"
import { staffContent } from "@/server/content"
import { catalog } from "@/server/catalog"
import { DomainError } from "@/server/shared/errors"
import { parseBody } from "@/server/http/route"

export const GET = adminRoute("content:read", async ({ staff }) => Response.json({ home: await staffContent().home(staff) }))
export const PUT = adminRoute("content:publish", async ({ request, staff, meta }) => {
  const input = await parseBody(request, homeSaveInput)
  const picks = await Promise.all(input.content.newArrivalPreloved.map(async (pick) => {
    const product = await catalog().getActiveProductById(pick.id, { storeId: staff.member.storeId, customerGroup: null })
    if (!product || product.id !== pick.id || product.kind !== "preloved" || product.status !== "active") {
      throw new DomainError("validation", "A selected Pre-Loved pair is no longer available. Remove it and try again.")
    }
    return { id: product.id, title: product.title }
  }))
  return Response.json(await staffContent().saveHome(staff, meta, { ...input.content, newArrivalPreloved: picks }, input.expectedUpdatedAt))
})
