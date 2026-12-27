import Image from "next/image"
import Link from "next/link"
import type { ReactNode } from "react"

import {
  ArrowRightIcon,
  InstagramIcon,
} from "@/components/icons"
import { Container } from "@/components/shared/container"
import { SectionTitle } from "@/components/shared/section-title"
import { buttonVariants } from "@/components/ui/button-variants"
import { ProductRow } from "@/features/catalog/components/product-row"
import { BrandMarquee } from "@/features/home/components/brand-marquee"
import { NewArrivalSwitch } from "@/features/home/components/new-arrival-switch"
import type { CardProduct } from "@/features/catalog/types/card"
import type { HomeContent } from "@/server/content/home-types"
import { usesDefaultCategoryPhoto } from "@/lib/category-photo"
import { cn } from "@/lib/utils"

export function Hero({ children, content }: { children: ReactNode; content: HomeContent }) {
  return (
    <section
      aria-labelledby="hero-title"
      className="sd-hero grid min-w-0 bg-foreground text-background lg:grid-cols-2"
    >
      <div className="home-hero-copy flex min-w-0 flex-col items-start justify-center px-4 py-5 sm:pt-9 sm:pb-10 md:px-10 lg:py-8 xl:px-16 3xl:pe-8 3xl:py-12">
        <h1
          id="hero-title"
          className="flex max-w-full flex-col text-[clamp(2.1rem,9vw,2.8rem)] leading-hero font-black wrap-anywhere uppercase sm:text-[clamp(2.5rem,11vw,3.25rem)] md:text-[clamp(3.25rem,6vw,4.75rem)] lg:text-[clamp(3rem,5vw,6rem)]"
        >
          {content.heading.some(Boolean) ? (
            content.heading.length === 4 ? (
              <>
                <span>{content.heading.slice(0, 2).join(" ")}{" "}</span>
                <span className="text-brand">{content.heading.slice(2).join(" ")}</span>
              </>
            ) : content.heading.map((line, index) => <span key={index} className={index % 2 ? "text-brand" : undefined}>{line}{index < content.heading.length - 1 ? " " : ""}</span>)
          ) : <span>Sole Drop</span>}
        </h1>
        <p className="max-w-156 pt-2.5 text-14 leading-snug font-medium wrap-anywhere text-muted-foreground sm:pt-3.5 sm:text-16 sm:leading-relaxed md:text-20 3xl:pt-5.25 3xl:text-22">
          {content.description}
        </p>
        <div className="flex max-w-full flex-wrap gap-2 pt-4 sm:gap-3 sm:pt-6 md:gap-5 md:pt-7 3xl:pt-9">
          {content.buttons.map((button, index) => <Link key={index}
            href={button.href}
            className={cn(
              buttonVariants({ tone: index ? "paper" : "brand-on-ink", size: "hero" }),
              index ? "tracking-wide-2" : "",
              "h-auto min-h-10 max-w-full px-4 py-2 text-14 whitespace-normal wrap-anywhere sm:min-h-12 sm:py-3 sm:text-16 md:h-auto md:min-h-14 3xl:h-auto 3xl:min-h-18"
            )}
          >
            {button.label}
          </Link>)}
        </div>
      </div>
      <div className="min-w-0 self-center">{children}</div>
    </section>
  )
}

export function ShopByCategory({ categories }: { categories: HomeContent["categories"] }) {
  return (
    <section
      aria-labelledby="categories-title"
      className="sd-categories py-7 sm:py-10 md:py-16 3xl:py-24"
    >
      <Container className="flex flex-col gap-4 sm:gap-6 md:gap-8">
        <div className="lg:px-6 2xl:px-8">
          <SectionTitle id="categories-title">Shop by category</SectionTitle>
        </div>
        <ul className="grid gap-3 sm:gap-4 lg:grid-cols-2 lg:gap-9 lg:px-6 2xl:px-8">
          {categories.map((category, index) => {
            const title = category.title[0].endsWith("-")
              ? `${category.title[0]}${category.title[1]}`
              : category.title.filter(Boolean).join(" ")
            const defaultPhoto = usesDefaultCategoryPhoto(category.image, index)
            const description = index === 0
              ? "Fresh pairs, ready for their first outing."
              : index === 1
                ? "Verified pairs with more life to give."
                : "Find your next pair."

            return (
              <li key={`${category.href}-${index}`} className="min-w-0">
                <Link
                  href={category.href}
                  className="group block overflow-hidden rounded-2xl border border-border bg-background shadow-[0_8px_28px_rgba(0,0,0,0.04)] transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_16px_36px_rgba(0,0,0,0.08)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transform-none"
                >
                  <div className="relative h-44 overflow-hidden sm:h-72 xl:h-88">
                    {defaultPhoto ? (
                      <div
                        role="img"
                        aria-label={index === 0 ? "White athletic shoe on a pale concrete display" : "Black running shoes on a warm stone floor"}
                        className="absolute inset-0 bg-no-repeat"
                        style={{
                          backgroundImage: "url('/images/site/category-style-2.png')",
                          backgroundSize: "200% auto",
                          backgroundPosition: index === 0 ? "left center" : "right center",
                        }}
                      />
                    ) : (
                      <Image
                        src={category.image.src}
                        alt={category.image.alt || title}
                        fill
                        sizes="(min-width: 1024px) 50vw, 100vw"
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex min-h-18 flex-wrap items-center justify-between gap-2 px-3 py-3 sm:min-h-24 sm:gap-3 sm:px-6 sm:py-5">
                    <div className="min-w-0">
                      <h3 className="text-lg leading-tight font-bold tracking-tight uppercase sm:text-2xl">{title}</h3>
                      <p className="mt-0.5 text-xs text-subtle-foreground sm:mt-1 sm:text-base">{description}</p>
                    </div>
                    <span className="inline-flex min-h-9 shrink-0 items-center justify-center gap-2 rounded-full bg-brand px-3 text-xs font-bold text-brand-foreground transition-colors group-hover:bg-brand/80 sm:min-h-10 sm:px-4 sm:text-sm">
                      Explore <span aria-hidden="true">↗</span>
                    </span>
                  </div>
                </Link>
              </li>
            )
          })}
        </ul>
      </Container>
    </section>
  )
}

/** A home product row; `viewAll` adds a link to the full listing beside the heading (D-074). */
export function ProductSection({
  id,
  title,
  products,
  display = false,
  viewAll,
}: {
  id: string
  title: string
  products: CardProduct[]
  display?: boolean
  viewAll?: { href: string; label: string }
}) {
  return (
    <section
      aria-labelledby={id}
      className="sd-product-section bg-surface py-7 sm:py-10 md:py-16 3xl:py-24"
    >
      <Container className="flex flex-col gap-4 sm:gap-6 md:gap-8 3xl:gap-12">
        <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
          <SectionTitle id={id} display={display}>
            {title}
          </SectionTitle>
          {viewAll ? (
            <Link
              href={viewAll.href}
              className="group inline-flex min-h-10 items-center gap-1.5 whitespace-nowrap text-14 font-bold uppercase underline-offset-4 hover:underline md:text-18"
            >
              View all<span className="sr-only"> {viewAll.label}</span>
              <ArrowRightIcon className="h-auto w-4 transition-transform group-hover:translate-x-1 md:w-5 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
            </Link>
          ) : null}
        </div>
        <ProductRow products={products} />
      </Container>
    </section>
  )
}

/** The New Arrival row with its Brand New / Pre-Loved switch and "View all" (D-075). */
export function NewArrivalSection({
  brandNew,
  preloved,
}: {
  brandNew: CardProduct[]
  preloved: CardProduct[]
}) {
  return (
    <section
      aria-labelledby="new-arrival-title"
      className="sd-product-section bg-surface py-7 sm:py-10 md:py-16 3xl:py-24"
    >
      <Container>
        <NewArrivalSwitch
          titleId="new-arrival-title"
          brandNew={<ProductRow products={brandNew} />}
          preloved={<ProductRow products={preloved} />}
        />
      </Container>
    </section>
  )
}

export function TopBrands({ brands }: { brands: string[] }) {
  return (
    <section aria-labelledby="brands-title" className="py-7 sm:py-10 md:py-14">
      <Container>
        <BrandMarquee title="TOP BRANDS" brands={brands} />
      </Container>
    </section>
  )
}

const reasons = [
  ["New & pre-loved", "Something for every budget and style."],
  [
    "Authentic pre-loved products",
    "Every product verified against our authenticity policy.",
  ],
  [
    "Condition transparency",
    "Clear photos and honest condition grading for pre-loved pairs.",
  ],
  ["Multiple sizes", "Wide size range — find your fit without the hassle."],
  ["Easy returns", "Straightforward return and exchange policy."],
] as const

function Sparkle() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className="mt-1.5 size-4 shrink-0 fill-brand"
    >
      <path d="M8 0c.5 4.2 3.3 7 7.5 8-4.2 1-7 3.8-7.5 8-.5-4.2-3.3-7-7.5-8C4.7 7 7.5 4.2 8 0Z" />
    </svg>
  )
}

export function WhySoleDrop() {
  return (
    <section aria-labelledby="why-title" className="py-7 sm:py-10 md:py-14">
      <Container className="grid gap-5 sm:gap-8 lg:grid-cols-2 lg:items-center 3xl:grid-cols-why 3xl:gap-0">
        <div className="flex flex-col gap-2 sm:gap-4 3xl:ps-1">
          <p className="text-14 font-extrabold tracking-wide-2 text-faint-foreground uppercase">
            The Sole Drop difference
          </p>
          <h2
            id="why-title"
            className="flex flex-col text-34 leading-none font-black tracking-tight-3 uppercase sm:text-44 md:text-60"
          >
            <span>Why</span>
            <span>Sole</span>
            <span className="w-fit bg-brand text-brand-foreground shadow-highlight-bleed">
              Drop?
            </span>
          </h2>
          <p className="max-w-130 pt-2 text-14 leading-relaxed text-subtle-foreground sm:pt-3 sm:text-16 md:text-20">
            We built SOLE DROP for people who believe the right pair can change
            the way you move, feel and express yourself.
          </p>
        </div>
        <ul className="flex flex-col">
          {reasons.map(([title, text]) => (
            <li
              key={title}
              className="flex gap-3 border-b border-surface-sunken py-3 last:border-b-0 sm:gap-4 sm:py-5 md:gap-6 md:py-6 3xl:first:pt-10 3xl:last:pb-6"
            >
              <Sparkle />
              <div className="flex flex-col gap-1 sm:gap-2">
                <h3 className="text-16 font-bold tracking-wide-2 uppercase md:text-18">
                  {title}
                </h3>
                <p className="text-14 text-faint-foreground md:text-17">
                  {text}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

export function InstagramStrip({ instagram }: { instagram: HomeContent["instagram"] }) {
  return (
    <section
      aria-labelledby="instagram-title"
      className="bg-surface py-7 sm:py-10 md:py-16"
    >
      <Container className="flex flex-col items-center gap-5 sm:gap-7 md:gap-10">
        <div className="flex w-full min-w-0 flex-col items-center gap-2.25 text-center">
          <h2
            id="instagram-title"
            className="text-22 font-black uppercase sm:text-26 md:text-36"
          >
            Follow SOLEDROP
          </h2>
          <p className="max-w-full text-14 font-bold wrap-anywhere text-faint-foreground sm:text-18 md:text-20">
            {instagram.handle}
          </p>
        </div>
        <ul className="grid w-full max-w-376 grid-cols-2 gap-2 sm:gap-3 md:grid-cols-4 md:gap-8 md:pb-0.25">
          {instagram.images.map(({ src, alt }, index) => (
            <li key={`${src}-${index}`}>
              {/* Each post opens the Instagram profile; hover or focus dims the photo and shows the Instagram mark (D-051). */}
              <a
                href={instagram.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative block aspect-340/440 overflow-hidden rounded-3xl bg-foreground"
              >
                <Image
                  src={src}
                  alt={alt}
                  fill
                  sizes="(min-width: 1920px) 340px, (min-width: 768px) 22vw, 45vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <span className="absolute inset-0 flex items-center justify-center bg-foreground/50 text-background opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100">
                  <InstagramIcon className="size-10 md:size-12" />
                </span>
                <span className="sr-only">
                  Instagram post {index + 1} by{" "}
                  {instagram.handle} (opens in a new tab)
                </span>
              </a>
            </li>
          ))}
        </ul>
        <a
          href={instagram.href}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(
            buttonVariants({ tone: "ink-light", size: "lg" }),
            "w-full max-w-110 rounded-none font-bold"
          )}
        >
          Follow us on Instagram
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </Container>
    </section>
  )
}
