import Image from "next/image"
import type { Collection } from "@/server/catalog/types"

type CollectionBannerProps = {
  title: string
  headline: [string, string]
  description: string
  image: Collection["image"]
}

/**
 * The black "EVERY STEP / MATTERS" banner (Frame 126, 1680×420, radius 40) that opens a listing.
 * The shoe image bleeds past the top and right edges and is clipped by the rounded box. The title
 * is only spoken ahead of the headline when the headline says something else.
 */
export function CollectionBanner({ title, headline, description, image }: CollectionBannerProps) {
  if (image?.mode === "full") {
    return <div className="sd-collection-banner overflow-hidden rounded-xl bg-foreground sm:rounded-3xl md:rounded-banner">
      <h1 className="sr-only">{title}</h1>
      <Image src={image.url} alt={image.alt} width={image.width} height={image.height} priority sizes="100vw" className="block h-auto w-full" />
    </div>
  }
  if (!image) return <h1 className="py-6 text-34 font-black uppercase md:py-8 md:text-60">{title}</h1>
  const titled = headline.join(" ").toLowerCase() !== title.toLowerCase()
  return (
    <div className="sd-collection-banner relative isolate flex overflow-hidden rounded-xl bg-foreground text-background sm:rounded-3xl md:rounded-banner 3xl:h-105">
      {image ? (
        <div className="absolute inset-y-0 end-0 -z-10 w-3/5 opacity-50 md:w-1/2 md:opacity-100 3xl:-top-23.5 3xl:bottom-auto 3xl:start-204.75 3xl:end-auto 3xl:h-146.75 3xl:w-220.25">
          <Image src={image.url} alt={image.alt} fill priority sizes="(min-width: 1920px) 881px, 50vw" className="object-cover" />
        </div>
      ) : null}
      <div className="flex flex-col gap-2 px-4 py-5 sm:gap-3 sm:px-5 sm:py-7 md:gap-6 md:px-9 md:py-10 3xl:ps-13.5 3xl:pe-0 3xl:pt-13.5 3xl:pb-0">
        <div className="flex flex-col gap-3 md:gap-4">
          <h1 className="flex flex-col text-32 leading-none font-black uppercase sm:text-40 md:text-60 xl:text-100 3xl:text-120">
            {titled ? <span className="sr-only">{title}: </span> : null}
            <span>{headline[0]}{" "}</span>
            <span className="text-brand">{headline[1]}</span>
          </h1>
        </div>
        <p className="text-14 font-medium md:text-18 3xl:text-24">{description}</p>
      </div>
    </div>
  )
}
