import { parseProductQuery } from "@/features/catalog/schemas/query"
import { toCardProduct } from "@/features/catalog/types/card"
import { catalog } from "@/server/catalog"
import { route } from "@/server/http/route"
import { DomainError } from "@/server/shared/errors"
import { retailContext } from "@/server/storefront"

/** Public, retail-priced card batches for storefront scroll lists. */
export const GET = route(async (request) => {
  const params = new URL(request.url).searchParams
  const collection = params.get("collection") ?? undefined
  if (collection && !/^[a-z0-9-]{1,80}$/.test(collection)) throw new DomainError("validation", "Invalid collection.")
  const pageSize = Number(params.get("pageSize") ?? 9)
  if (pageSize !== 9 && pageSize !== 12) throw new DomainError("validation", "Invalid page size.")
  const result = await catalog().queryProducts({ ...parseProductQuery(params), collection, pageSize }, retailContext())
  return Response.json({
    items: result.items.map(toCardProduct),
    page: result.page,
    pageCount: result.pageCount,
    total: result.total,
  })
})
