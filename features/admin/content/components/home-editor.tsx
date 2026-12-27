"use client"

import { useId, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import Image from "next/image"

import { ApiError, request } from "@/api/http"
import { adminButton } from "@/components/admin/button"
import { AdminCard } from "@/components/admin/card"
import { adminControl, AdminField, AdminTextarea, FormAlert } from "@/components/admin/form"
import type { CardProduct } from "@/features/catalog/types/card"
import { homeInput } from "@/features/admin/content/home-schema"
import { MediaPicker } from "@/features/admin/media/components/media-library"
import type { HomeContent, HomeImage, HomeRecord } from "@/server/content/home-types"
import { usesDefaultCategoryPhoto } from "@/lib/category-photo"
import { announcementMessages, defaultDeliveryAnnouncement } from "@/lib/announcement"

export function HomeEditor({ initial, canPublish, canUpload }: { initial: HomeRecord; canPublish: boolean; canUpload: boolean }) {
  const id = useId()
  const [form, setForm] = useState(initial.content)
  const [messages, setMessages] = useState(() => announcementMessages(initial.content.announcement))
  const [version, setVersion] = useState<string | null>(initial.updatedAt || null)
  const [picker, setPicker] = useState<"slides" | "instagram" | "category" | null>(null)
  const [replacement, setReplacement] = useState<{ kind: "slides" | "instagram" | "category"; index: number } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)
  const [productSearch, setProductSearch] = useState("")
  const [submittedSearch, setSubmittedSearch] = useState("")
  const picks = form.newArrivalPreloved ?? []
  const searchResults = useQuery({
    queryKey: ["home-preloved-picks", submittedSearch],
    queryFn: ({ signal }) => request<{ items: CardProduct[] }>("/api/storefront/products?kind=preloved&q=" + encodeURIComponent(submittedSearch) + "&pageSize=12", { signal }),
    enabled: submittedSearch.length >= 2 && picks.length < 5,
  })
  const update = (changes: Partial<HomeContent>) => { setSaved(false); setForm((value) => ({ ...value, ...changes })) }
  const images = (kind: "slides" | "instagram") => kind === "slides" ? form.slides : form.instagram.images
  const setImages = (kind: "slides" | "instagram", rows: HomeImage[]) => update(kind === "slides" ? { slides: rows } : { instagram: { ...form.instagram, images: rows } })

  async function save() {
    const parsed = homeInput.safeParse({ ...form, slides: form.slides.map(({ src, alt, width, height }) => ({ src, alt, width, height })) })
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Please check the form.")
    setBusy(true); setError(null); setSaved(false)
    try {
      const result = await request<HomeRecord>("/api/admin/content/home", { method: "PUT", body: { content: parsed.data, expectedUpdatedAt: version } })
      setForm(result.content); setMessages(announcementMessages(result.content.announcement)); setVersion(result.updatedAt); setSaved(true)
    } catch (failure) { setError(failure instanceof ApiError ? failure.message : "Could not save. Please try again.") }
    finally { setBusy(false) }
  }

  function movePick(index: number, direction: -1 | 1) {
    const next = [...picks]
    ;[next[index], next[index + direction]] = [next[index + direction], next[index]]
    update({ newArrivalPreloved: next })
  }

  function photoList(kind: "slides" | "instagram", title: string, max: number) {
    const rows = images(kind)
    return <AdminCard title={kind === "slides" ? "Homepage hero photos" : title} description={kind === "slides" ? "A 4:3 landscape image (such as 1440 × 1080 px) works well, but the upload size is not fixed. The artwork scales with the screen and the heading and buttons stay on the left. Keep small lettering readable on phones." : "Choose library photos or upload new ones. Remove every photo to hide this section."}>
      <div className="flex flex-col gap-4">
        {rows.map((image, index) => <div key={`${image.src}-${index}`} className="flex flex-wrap items-center gap-3 rounded-md border border-border p-3">
          {/* eslint-disable-next-line @next/next/no-img-element -- admin library preview */}
          <img src={image.src} alt="" width={120} height={90} className="h-24 w-32 rounded-md bg-surface object-contain" />
          <div className="min-w-0 flex-1"><AdminField formId={id} name={`${kind}-${index}`} label={`${title} photo ${index + 1} alt text`} value={image.alt} maxLength={300} onChange={(event) => setImages(kind, rows.map((row, at) => at === index ? { ...row, alt: event.target.value } : row))} /></div>
          <button type="button" className={adminButton({ tone: "secondary", size: "sm" })} onClick={() => { setReplacement({ kind, index }); setPicker(kind) }} aria-label={`Replace ${title.toLowerCase()} photo ${index + 1}`}>Replace</button>
          <button type="button" disabled={index === 0} className={adminButton({ tone: "secondary", size: "sm" })} onClick={() => { const next = [...rows]; [next[index - 1], next[index]] = [next[index], next[index - 1]]; setImages(kind, next) }} aria-label={`Move ${title.toLowerCase()} photo ${index + 1} up`}>Up</button>
          <button type="button" className={adminButton({ tone: "ghost", size: "sm" })} onClick={() => setImages(kind, rows.filter((_, at) => at !== index))} aria-label={`Remove ${title.toLowerCase()} photo ${index + 1}`}>Remove</button>
        </div>)}
        <button type="button" disabled={rows.length >= max} onClick={() => setPicker(kind)} className={adminButton({ tone: "secondary" })}>{kind === "slides" ? "Add hero photo" : `Add ${title.toLowerCase()} photos`}</button>
      </div>
    </AdminCard>
  }

  return <div className="flex flex-col gap-5">
    <fieldset disabled={!canPublish || busy} className="flex min-w-0 flex-col gap-5">
      <AdminCard title="Announcement strip" description="Edit up to four short messages moving across the top of the homepage. Message 4 starts with the free delivery offer. Leave a field empty to omit it.">
        <div className="flex flex-col gap-4">
          {[0, 1, 2].map((index) => <AdminField key={index} formId={id} name={`announcement-${index}`} label={`Message ${index + 1}`} value={messages[index] ?? ""} maxLength={90} onChange={(event) => {
            const next = [messages[0] ?? "", messages[1] ?? "", messages[2] ?? ""]
            next[index] = event.target.value
            setMessages(next)
            update({ announcement: next.map((message) => message.trim()).filter(Boolean).join("\n") })
          }} />)}
          <AdminField formId={id} name="delivery-announcement" label="Message 4" value={form.deliveryAnnouncement ?? defaultDeliveryAnnouncement} maxLength={90} onChange={(event) => update({ deliveryAnnouncement: event.target.value })} />
        </div>
      </AdminCard>
      <AdminCard title="Homepage hero text & buttons" description="The four heading parts display as two lines: parts 1 and 2 on the first line, parts 3 and 4 in green on the second. The text and buttons stay over the hero photos.">
        <div className="flex flex-col gap-4">
          <div className="grid gap-3 sm:grid-cols-2">{form.heading.map((line, index) => <AdminField key={index} formId={id} name={`heading-${index}`} label={`Line ${index < 2 ? 1 : 2}, part ${index % 2 + 1}`} value={line} maxLength={30} onChange={(event) => update({ heading: form.heading.map((text, at) => at === index ? event.target.value : text) as HomeContent["heading"] })} />)}</div>
          <AdminTextarea formId={id} name="description" label="Hero description" value={form.description} maxLength={600} onChange={(event) => update({ description: event.target.value })} />
          {form.buttons.map((button, index) => <div key={index} className="grid gap-3 sm:grid-cols-2">
            <AdminField formId={id} name={`button-${index}`} label={`Button ${index + 1} label`} value={button.label} maxLength={40} onChange={(event) => update({ buttons: form.buttons.map((row, at) => at === index ? { ...row, label: event.target.value } : row) })} />
            <AdminField formId={id} name={`button-link-${index}`} label={`Button ${index + 1} link`} value={button.href} onChange={(event) => update({ buttons: form.buttons.map((row, at) => at === index ? { ...row, href: event.target.value } : row) })} />
            <button type="button" className={adminButton({ tone: "ghost", size: "sm" })} onClick={() => update({ buttons: form.buttons.filter((_, at) => at !== index) })}>Remove button {index + 1}</button>
          </div>)}
          {form.buttons.length < 2 ? <button type="button" className={adminButton({ tone: "secondary" })} onClick={() => update({ buttons: [...form.buttons, { label: "Shop", href: "/new-arrivals" }] })}>Add button</button> : null}
        </div>
      </AdminCard>
      {photoList("slides", "Hero", 10)}
      <AdminCard title="Pre-Loved picks in New Arrival" description="Choose up to five Pre-Loved pairs for the homepage New Arrival row. Arrange them in the order you want. Leave the list empty to show the newest available pairs automatically. The New Arrivals page keeps its normal newest order.">
        <div className="flex flex-col gap-4">
          {picks.length ? <ol className="flex flex-col gap-2">{picks.map((pick, index) => <li key={pick.id} className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-background p-2 text-14">
            <span className="min-w-0 flex-1 truncate font-semibold">{index + 1}. {pick.title}</span>
            <button type="button" disabled={index === 0} onClick={() => movePick(index, -1)} className={adminButton({ tone: "secondary", size: "sm" })} aria-label={"Move " + pick.title + " up"}>Up</button>
            <button type="button" disabled={index === picks.length - 1} onClick={() => movePick(index, 1)} className={adminButton({ tone: "secondary", size: "sm" })} aria-label={"Move " + pick.title + " down"}>Down</button>
            <button type="button" onClick={() => update({ newArrivalPreloved: picks.filter((row) => row.id !== pick.id) })} className={adminButton({ tone: "ghost", size: "sm" })} aria-label={"Remove " + pick.title}>Remove</button>
          </li>)}</ol> : <p className="text-14 text-subtle-foreground">Automatic: the five newest Pre-Loved pairs.</p>}
          {picks.length ? <button type="button" onClick={() => update({ newArrivalPreloved: [] })} className={adminButton({ tone: "secondary", size: "sm" })}>Use newest pairs automatically</button> : null}
          {picks.length < 5 ? <div className="flex flex-col gap-2">
            <label htmlFor={id + "-preloved-search"} className="text-14 font-semibold">Find a Pre-Loved pair</label>
            <div className="flex gap-2"><input id={id + "-preloved-search"} type="search" value={productSearch} onChange={(event) => { setProductSearch(event.target.value); setSubmittedSearch("") }} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); setSubmittedSearch(productSearch.trim()) } }} placeholder="Search by shoe name or brand" className={adminControl + " min-w-0 flex-1"} /><button type="button" disabled={productSearch.trim().length < 2} onClick={() => setSubmittedSearch(productSearch.trim())} className={adminButton({ tone: "secondary", size: "sm" })}>Search</button></div>
            {searchResults.isFetching ? <p className="text-14 text-subtle-foreground">Searching...</p> : null}
            {searchResults.isError ? <p role="alert" className="text-14 text-destructive">Could not search products. Try again.</p> : null}
            {submittedSearch.length >= 2 && searchResults.data?.items.length === 0 ? <p className="text-14 text-subtle-foreground">No matching pairs.</p> : null}
            {searchResults.data?.items.length ? <ul className="max-h-80 divide-y divide-border overflow-y-auto rounded-md border border-border">{searchResults.data.items.filter((product) => !picks.some((pick) => pick.id === product.id)).map((product) => <li key={product.id} className="flex items-center gap-3 p-2">
              {product.image ? <Image src={product.image.url} alt="" width={48} height={48} unoptimized className="size-12 rounded-md bg-surface object-cover" /> : <span className="size-12 rounded-md bg-surface" />}
              <span className="min-w-0 flex-1 truncate text-14">{product.title}</span>
              {product.inStock ? <button type="button" onClick={() => { update({ newArrivalPreloved: [...picks, { id: product.id, title: product.title }] }); setProductSearch(""); setSubmittedSearch("") }} className={adminButton({ tone: "secondary", size: "sm" })}>Add</button> : <span className="text-12 text-subtle-foreground">Sold out</span>}
            </li>)}</ul> : null}
          </div> : <p className="text-14 text-subtle-foreground">Five pairs selected. Remove one to choose another.</p>}
        </div>
      </AdminCard>
      <AdminCard title="Category photos" description="Upload a photo without text or buttons. The site places the category title and Explore button below it. Use a landscape image with the shoes clear near the centre.">
        <div className="flex flex-col gap-4">
          {form.categories.map((category, index) => <div key={index} className="flex flex-col gap-3 rounded-md border border-border p-3">
            {usesDefaultCategoryPhoto(category.image, index) ? (
              <div className="h-24 w-32 rounded-md bg-cover bg-no-repeat" role="img" aria-label="Current category photo preview" style={{ backgroundImage: "url('/images/site/category-style-2.png')", backgroundSize: "200% auto", backgroundPosition: index === 0 ? "left center" : "right center" }} />
            ) : (
              /* eslint-disable-next-line @next/next/no-img-element -- admin library preview */
              <img src={category.image.src} alt="" width={120} height={90} className="h-24 w-32 rounded-md bg-surface object-cover" />
            )}
            {usesDefaultCategoryPhoto(category.image, index) ? <p className="text-14 text-subtle-foreground">The new default photo is shown on the site. Replace it with your own text-free photo when ready.</p> : null}
            <div className="grid gap-3 sm:grid-cols-2">
              <AdminField formId={id} name={`category-title-first-${index}`} label={`Category ${index + 1} title, first line`} value={category.title[0]} maxLength={40} onChange={(event) => update({ categories: form.categories.map((row, at) => at === index ? { ...row, title: [event.target.value, row.title[1]] } : row) })} />
              <AdminField formId={id} name={`category-title-second-${index}`} label={`Category ${index + 1} title, second line`} value={category.title[1]} maxLength={40} onChange={(event) => update({ categories: form.categories.map((row, at) => at === index ? { ...row, title: [row.title[0], event.target.value] } : row) })} />
            </div>
            <AdminField formId={id} name={`category-link-${index}`} label={`Category ${index + 1} link`} value={category.href} onChange={(event) => update({ categories: form.categories.map((row, at) => at === index ? { ...row, href: event.target.value } : row) })} />
            <AdminField formId={id} name={`category-alt-${index}`} label={`Category ${index + 1} photo description (screen readers)`} value={category.image.alt} onChange={(event) => update({ categories: form.categories.map((row, at) => at === index ? { ...row, image: { ...row.image, alt: event.target.value } } : row) })} />
            <button type="button" onClick={() => { setReplacement({ kind: "category", index }); setPicker("category") }} className={adminButton({ tone: "secondary" })}>Replace category {index + 1} photo</button>
            <button type="button" onClick={() => update({ categories: form.categories.filter((_, at) => at !== index) })} className={adminButton({ tone: "ghost" })}>Remove category {index + 1}</button>
          </div>)}
          <button type="button" disabled={form.categories.length >= 8} onClick={() => setPicker("category")} className={adminButton({ tone: "secondary" })}>Add category photo</button>
        </div>
      </AdminCard>
      <AdminCard title="Instagram profile"><div className="flex flex-col gap-4">
        <AdminField formId={id} name="instagram-handle" label="Instagram handle" value={form.instagram.handle} onChange={(event) => update({ instagram: { ...form.instagram, handle: event.target.value } })} />
        <AdminField formId={id} name="instagram-link" label="Instagram profile link" value={form.instagram.href} onChange={(event) => update({ instagram: { ...form.instagram, href: event.target.value } })} />
      </div></AdminCard>
      {photoList("instagram", "Instagram", 12)}
    </fieldset>
    <FormAlert>{error}</FormAlert>
    {saved ? <p role="status" className="text-16 text-success-foreground">Homepage saved and published.</p> : null}
    {canPublish ? <button type="button" disabled={busy} onClick={() => void save()} className={adminButton({ tone: "primary" })}>{busy ? "Saving…" : "Save & publish homepage"}</button> : <p className="text-16 text-subtle-foreground">Publishing permission is required to change the homepage.</p>}
    <MediaPicker open={picker !== null} onOpenChange={(open) => { if (!open) { setPicker(null); setReplacement(null) } }} chosen={[]} canUpload={canUpload && canPublish} onPick={(item) => {
      if (!canPublish || busy) return
      setSaved(false)
      setForm((current) => {
        const photo = { src: item.url, alt: item.alt, width: item.width, height: item.height }
        if (replacement) {
          if (replacement.kind === "category") return { ...current, categories: current.categories.map((row, at) => at === replacement.index ? { ...row, image: photo } : row) }
          if (replacement.kind === "slides") return { ...current, slides: current.slides.map((row, at) => at === replacement.index ? photo : row) }
          return { ...current, instagram: { ...current.instagram, images: current.instagram.images.map((row, at) => at === replacement.index ? { src: item.url, alt: item.alt } : row) } }
        }
        if (picker === "slides" && current.slides.length < 10 && !current.slides.some((row) => row.src === item.url)) return { ...current, slides: [...current.slides, photo] }
        if (picker === "instagram" && current.instagram.images.length < 12 && !current.instagram.images.some((row) => row.src === item.url)) return { ...current, instagram: { ...current.instagram, images: [...current.instagram.images, { src: item.url, alt: item.alt }] } }
        if (picker === "category" && current.categories.length < 8) return { ...current, categories: [...current.categories, { title: ["Shop", "Now"], href: "/new-arrivals", image: photo }] }
        return current
      })
      if (replacement) { setPicker(null); setReplacement(null) }
    }} />
  </div>
}
